"""Automated tests for Step BT2 Dashboard statistics additions."""

from datetime import date, timedelta
import os

from app.extensions import db
from app.models.area import Area
from app.models.case import Case
from app.models.dog import Dog
from app.models.user import User
from app.services import dashboard_service


def _login(client, email_env: str, pass_env: str, default_email: str, default_pass: str) -> str:
    """Authenticate and return a JWT access token."""
    email = os.getenv(email_env, default_email)
    password = os.getenv(pass_env, default_pass)
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200, f"Login failed: {res.json}"
    return res.get_json()["access_token"]


def _admin_headers(client) -> dict[str, str]:
    token = _login(client, "ADMIN_EMAIL", "ADMIN_PASSWORD", "admin@ngo.org", "AdminPass123!")
    return {"Authorization": f"Bearer {token}"}


def _volunteer_headers(client) -> dict[str, str]:
    token = _login(
        client,
        "VOLUNTEER_EMAIL",
        "VOLUNTEER_PASSWORD",
        "volunteer@ngo.org",
        "VolunteerPass123!",
    )
    return {"Authorization": f"Bearer {token}"}


def _create_dog_and_case(
    area_id: int,
    user_id: int,
    dog_code: str,
    status: str,
    surgery_date: date | None,
    drop_date: date | None = None,
    dog_deleted: bool = False,
    case_deleted: bool = False,
) -> tuple[Dog, Case]:
    """Create a Dog and Case directly in the isolated test DB."""
    dog = Dog(
        dog_code=dog_code,
        public_token=f"tok-{dog_code}",
        area_id=area_id,
        sex="female",
        age_group="adult",
        body_condition="normal",
        status=status,
        guardian_name="Private Guardian",
        guardian_phone="+91-99999-00000",
        capture_address="Private Capture Street",
        latitude=19.01,
        longitude=72.81,
        is_deleted=dog_deleted,
        created_by=user_id,
    )
    db.session.add(dog)
    db.session.flush()

    case = Case(
        dog_id=dog.id,
        pickup_date=surgery_date or date.today(),
        surgery_date=surgery_date,
        drop_date=drop_date,
        is_deleted=case_deleted,
        created_by=user_id,
    )
    db.session.add(case)
    db.session.commit()
    return dog, case


def test_dashboard_stats_auth_and_roles(client):
    """Unauthenticated gets 401; both Admin and Volunteer get 200."""
    unauth = client.get("/api/dashboard/stats")
    assert unauth.status_code == 401

    vol_res = client.get("/api/dashboard/stats", headers=_volunteer_headers(client))
    assert vol_res.status_code == 200

    adm_res = client.get("/api/dashboard/stats", headers=_admin_headers(client))
    assert adm_res.status_code == 200
    payload = adm_res.get_json()
    for key in (
        "total_dogs",
        "by_status",
        "by_area",
        "sterilized_this_month",
        "sterilized_last_month",
        "monthly_sterilizations",
        "recovery_attention",
        "vaccinations_due",
    ):
        assert key in payload


def test_monthly_sterilizations_and_last_month_with_year_rollover(app, client, monkeypatch):
    """Verify 6-month series order, distinct counts, soft-delete exclusion, and Jan->Dec rollover."""
    fixed_today = date(2026, 1, 15)

    class FixedDate(date):
        @classmethod
        def today(cls) -> date:
            return fixed_today

    monkeypatch.setattr(dashboard_service, "date", FixedDate)

    with app.app_context():
        area = Area.query.filter_by(short_code="CTR").first()
        user = User.query.filter_by(role="admin").first()

        # Dec 2025 (last month): 2 distinct non-deleted dogs (one has 2 cases), plus 1 soft-deleted dog & 1 soft-deleted case
        d1, _ = _create_dog_and_case(area.id, user.id, "CTR-101", "released", date(2025, 12, 5), date(2025, 12, 8))
        db.session.add(
            Case(
                dog_id=d1.id,
                pickup_date=date(2025, 12, 10),
                surgery_date=date(2025, 12, 12),
                created_by=user.id,
            )
        )
        db.session.commit()

        _create_dog_and_case(area.id, user.id, "CTR-102", "released", date(2025, 12, 20), date(2025, 12, 23))
        _create_dog_and_case(area.id, user.id, "CTR-103", "released", date(2025, 12, 22), dog_deleted=True)
        _create_dog_and_case(area.id, user.id, "CTR-104", "released", date(2025, 12, 24), case_deleted=True)

        # Jan 2026 (this month): 1 dog
        _create_dog_and_case(area.id, user.id, "CTR-105", "recovering", date(2026, 1, 10))
        # Sep 2025 (inside 6-month window): 1 dog
        _create_dog_and_case(area.id, user.id, "CTR-106", "released", date(2025, 9, 14), date(2025, 9, 17))
        # Jul 2025 (outside 6-month window Aug 2025..Jan 2026): should be ignored
        _create_dog_and_case(area.id, user.id, "CTR-107", "released", date(2025, 7, 10), date(2025, 7, 13))

    res = client.get("/api/dashboard/stats", headers=_volunteer_headers(client))
    assert res.status_code == 200
    data = res.get_json()

    assert data["sterilized_last_month"] == 2
    assert data["sterilized_this_month"] == 1

    series = data["monthly_sterilizations"]
    assert len(series) == 6
    assert [item["month"] for item in series] == [
        "2025-08",
        "2025-09",
        "2025-10",
        "2025-11",
        "2025-12",
        "2026-01",
    ]
    assert [item["label"] for item in series] == ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"]
    assert [item["count"] for item in series] == [0, 1, 0, 0, 2, 1]


def test_recovery_attention_filtering_ordering_and_privacy(app, client):
    """Verify recovery_attention > 3 days filter, exclusions, ordering, and zero PII."""
    today = date.today()

    with app.app_context():
        area = Area.query.filter_by(short_code="CTR").first()
        user = User.query.filter_by(role="volunteer").first()

        # Included: recovering, 6 days ago and 4 days ago, no drop_date
        _create_dog_and_case(area.id, user.id, "CTR-201", "recovering", today - timedelta(days=6))
        _create_dog_and_case(area.id, user.id, "CTR-202", "recovering", today - timedelta(days=4))

        # Excluded: exactly 3 days ago (not strictly > 3)
        _create_dog_and_case(area.id, user.id, "CTR-203", "recovering", today - timedelta(days=3))
        # Excluded: has drop_date
        _create_dog_and_case(
            area.id, user.id, "CTR-204", "recovering", today - timedelta(days=7), drop_date=today - timedelta(days=1)
        )
        # Excluded: status is released / deceased
        _create_dog_and_case(area.id, user.id, "CTR-205", "released", today - timedelta(days=8))
        _create_dog_and_case(area.id, user.id, "CTR-206", "deceased", today - timedelta(days=8))
        # Excluded: soft-deleted dog or case
        _create_dog_and_case(area.id, user.id, "CTR-207", "recovering", today - timedelta(days=9), dog_deleted=True)
        _create_dog_and_case(area.id, user.id, "CTR-208", "recovering", today - timedelta(days=9), case_deleted=True)

    res = client.get("/api/dashboard/stats", headers=_volunteer_headers(client))
    assert res.status_code == 200
    attention = res.get_json()["recovery_attention"]

    assert [item["dog_code"] for item in attention] == ["CTR-201", "CTR-202"]
    assert [item["days_in_recovery"] for item in attention] == [6, 4]

    expected_keys = {
        "dog_id",
        "dog_code",
        "area_id",
        "area_name",
        "area_color_hex",
        "surgery_date",
        "days_in_recovery",
    }
    for item in attention:
        assert set(item.keys()) == expected_keys
        for pii_key in ("guardian_name", "guardian_phone", "capture_address", "latitude", "longitude"):
            assert pii_key not in item
