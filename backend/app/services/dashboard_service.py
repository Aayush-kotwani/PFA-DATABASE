"""Business logic service for Dashboard operational statistics."""

import calendar
from datetime import date, timedelta
from typing import Any

from sqlalchemy import and_, func

from app.extensions import db
from app.models.area import Area
from app.models.case import Case
from app.models.dog import Dog
from app.models.vaccination import Vaccination
from app.schemas.dog import DOG_STATUSES


def _shift_month(year: int, month: int, offset: int) -> tuple[int, int]:
    """Shift (year, month) by offset months, handling year boundaries."""
    total_months = year * 12 + (month - 1) + offset
    return total_months // 12, total_months % 12 + 1


def _get_monthly_sterilizations(today: date, months: int = 6) -> list[dict[str, Any]]:
    """Return distinct sterilized dog counts for the last N calendar months (oldest first)."""
    month_keys = [_shift_month(today.year, today.month, i) for i in range(-(months - 1), 1)]
    start_year, start_month = month_keys[0]
    end_year, end_month = month_keys[-1]
    start_date = date(start_year, start_month, 1)
    end_date = date(end_year, end_month, calendar.monthrange(end_year, end_month)[1])

    rows = (
        db.session.query(Case.dog_id, Case.surgery_date)
        .join(Dog, Case.dog_id == Dog.id)
        .filter(
            Case.is_deleted.is_(False),
            Dog.is_deleted.is_(False),
            Case.surgery_date.isnot(None),
            Case.surgery_date >= start_date,
            Case.surgery_date <= end_date,
        )
        .all()
    )

    dogs_by_month: dict[tuple[int, int], set[int]] = {ym: set() for ym in month_keys}
    for dog_id, surgery_date in rows:
        ym = (surgery_date.year, surgery_date.month)
        if ym in dogs_by_month:
            dogs_by_month[ym].add(dog_id)

    return [
        {
            "month": f"{y:04d}-{m:02d}",
            "label": date(y, m, 1).strftime("%b"),
            "count": len(dogs_by_month[(y, m)]),
        }
        for y, m in month_keys
    ]


def _get_recovery_attention(today: date, limit: int = 20) -> list[dict[str, Any]]:
    """Return recovering dogs whose latest non-deleted case is > 3 days post-surgery without release."""
    recovering_dogs = (
        db.session.query(Dog.id, Dog.dog_code, Area.id, Area.name, Area.color_hex)
        .join(Area, Dog.area_id == Area.id)
        .filter(Dog.is_deleted.is_(False), Dog.status == "recovering")
        .all()
    )
    if not recovering_dogs:
        return []

    dog_ids = [row[0] for row in recovering_dogs]
    case_rows = (
        Case.query.filter(Case.is_deleted.is_(False), Case.dog_id.in_(dog_ids))
        .order_by(Case.pickup_date.desc(), Case.id.desc())
        .all()
    )

    latest_case_by_dog: dict[int, Case] = {}
    for case in case_rows:
        if case.dog_id not in latest_case_by_dog:
            latest_case_by_dog[case.dog_id] = case

    items: list[dict[str, Any]] = []
    for dog_id, dog_code, area_id, area_name, area_color_hex in recovering_dogs:
        latest = latest_case_by_dog.get(dog_id)
        if not latest or latest.surgery_date is None or latest.drop_date is not None:
            continue
        days_in_recovery = (today - latest.surgery_date).days
        if days_in_recovery > 3:
            items.append(
                {
                    "dog_id": dog_id,
                    "dog_code": dog_code,
                    "area_id": area_id,
                    "area_name": area_name,
                    "area_color_hex": area_color_hex,
                    "surgery_date": latest.surgery_date,
                    "days_in_recovery": days_in_recovery,
                }
            )

    items.sort(key=lambda item: (-item["days_in_recovery"], item["dog_id"]))
    return items[:limit]


def get_dashboard_stats() -> dict[str, Any]:
    """Compute live operational statistics excluding soft-deleted records."""
    today = date.today()
    upcoming_cutoff = today + timedelta(days=30)

    total_dogs = Dog.query.filter(Dog.is_deleted.is_(False)).count()

    # Initialize all known statuses to 0 so frontend charts always receive every key
    by_status: dict[str, int] = {status: 0 for status in DOG_STATUSES}
    status_rows = (
        db.session.query(Dog.status, func.count(Dog.id))
        .filter(Dog.is_deleted.is_(False))
        .group_by(Dog.status)
        .all()
    )
    for status_name, count in status_rows:
        by_status[status_name] = count

    area_rows = (
        db.session.query(
            Area.id,
            Area.name,
            Area.short_code,
            Area.color_hex,
            func.count(Dog.id),
        )
        .outerjoin(Dog, and_(Dog.area_id == Area.id, Dog.is_deleted.is_(False)))
        .group_by(Area.id)
        .order_by(Area.id.asc())
        .all()
    )
    by_area = [
        {
            "area_id": row[0],
            "area_name": row[1],
            "short_code": row[2],
            "color_hex": row[3],
            "count": row[4],
        }
        for row in area_rows
    ]

    monthly_sterilizations = _get_monthly_sterilizations(today, months=6)
    sterilized_this_month = monthly_sterilizations[-1]["count"]
    sterilized_last_month = monthly_sterilizations[-2]["count"]

    overdue_count = (
        db.session.query(func.count(Vaccination.id))
        .join(Dog, Vaccination.dog_id == Dog.id)
        .filter(
            Vaccination.is_deleted.is_(False),
            Dog.is_deleted.is_(False),
            Vaccination.next_due_date.isnot(None),
            Vaccination.next_due_date < today,
        )
        .scalar()
        or 0
    )

    upcoming_count = (
        db.session.query(func.count(Vaccination.id))
        .join(Dog, Vaccination.dog_id == Dog.id)
        .filter(
            Vaccination.is_deleted.is_(False),
            Dog.is_deleted.is_(False),
            Vaccination.next_due_date.isnot(None),
            Vaccination.next_due_date >= today,
            Vaccination.next_due_date <= upcoming_cutoff,
        )
        .scalar()
        or 0
    )

    return {
        "total_dogs": total_dogs,
        "by_status": by_status,
        "by_area": by_area,
        "sterilized_this_month": sterilized_this_month,
        "sterilized_last_month": sterilized_last_month,
        "monthly_sterilizations": monthly_sterilizations,
        "recovery_attention": _get_recovery_attention(today, limit=20),
        "vaccinations_due": {
            "overdue": overdue_count,
            "upcoming_30_days": upcoming_count,
        },
    }
