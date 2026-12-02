"""Idempotent dev-only fake data seeder for pfa-dog-sterilization-db."""

from datetime import date, timedelta
from io import BytesIO
import os
import secrets
import sys
from pathlib import Path
import uuid

from PIL import Image
from werkzeug.security import generate_password_hash

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app  # noqa: E402
from app.extensions import db  # noqa: E402
from app.models import Area, Case, Dog, DogPhoto, User, Vaccination  # noqa: E402
from app.services.audit_service import log_audit  # noqa: E402
from app.services.storage import get_storage  # noqa: E402


def _assert_dev_database() -> None:
    """Block execution in production or against any non-dev database."""
    if os.getenv("FLASK_ENV", "development").strip().lower() == "production":
        raise RuntimeError("Refusing to run seed_dev_data.py in production.")
    db_url = os.getenv("DATABASE_URL", "").lower()
    if "pfa-dog-sterilization-db" not in db_url:
        raise RuntimeError("Refusing to run: DATABASE_URL must target pfa-dog-sterilization-db.")


def _ensure_users() -> tuple[User, list[User]]:
    """Ensure 1 admin and at least 2 volunteers exist without printing passwords."""
    admin_email = os.getenv("ADMIN_EMAIL", "admin@ngo.org").strip().lower()
    vol1_email = os.getenv("VOLUNTEER_EMAIL", "volunteer@ngo.org").strip().lower()
    specs = [
        ("NGO Admin", admin_email, os.getenv("ADMIN_PASSWORD") or secrets.token_urlsafe(16), "admin"),
        ("Field Volunteer 1", vol1_email, os.getenv("VOLUNTEER_PASSWORD") or secrets.token_urlsafe(16), "volunteer"),
        ("Field Volunteer 2", "volunteer2@ngo.org", secrets.token_urlsafe(16), "volunteer"),
    ]
    users: list[User] = []
    for name, email, pw, role in specs:
        u = User.query.filter_by(email=email).first()
        if not u:
            u = User(name=name, email=email, password_hash=generate_password_hash(pw), role=role, is_active=True)
            db.session.add(u)
            db.session.flush()
        users.append(u)
    return users[0], users[1:]


def _ensure_areas() -> list[Area]:
    """Ensure 5 distinct operational areas exist."""
    area_specs = [
        ("Central Zone - Ward 1", "CTR", "Ward 1", "Teal", "#0D9488", "Near Municipal Clock Tower"),
        ("North Market - Ward 2", "NMT", "Ward 2", "Amber", "#D97706", "Vegetable Wholesale Yard"),
        ("Station Road - Ward 3", "STR", "Ward 3", "Indigo", "#4F46E5", "Platform 1 Auto Stand"),
        ("East Park - Ward 4", "EPR", "Ward 4", "Emerald", "#059669", "Botanical Gate"),
        ("West Ghat - Ward 5", "WGH", "Ward 5", "Rose", "#E11D48", "Riverfront Steps"),
    ]
    areas: list[Area] = []
    for name, code, ward, cname, chex, landmark in area_specs:
        area = Area.query.filter_by(short_code=code).first()
        if not area:
            area = Area(name=name, short_code=code, ward_no=ward, color_name=cname, color_hex=chex, landmark=landmark, is_active=True)
            db.session.add(area)
            db.session.flush()
        areas.append(area)
    return areas


def _make_webp(color: tuple[int, int, int]) -> bytes:
    """Create a tiny valid in-memory WebP image."""
    img = Image.new("RGB", (160, 120), color=color)
    buf = BytesIO()
    img.save(buf, format="WEBP", quality=80)
    return buf.getvalue()


def seed_dev_data() -> None:
    """Populate realistic TEST- dev data across all tables idempotently."""
    _assert_dev_database()
    app = create_app()
    with app.app_context():
        if Dog.query.filter(Dog.is_deleted.is_(False), Dog.landmark.ilike("TEST-%")).first():
            print("TEST- dev data already present in pfa-dog-sterilization-db; skipping.")
            return

        admin, volunteers = _ensure_users()
        areas = _ensure_areas()
        today = date.today()
        actor = volunteers[0]

        dog_defs = [
            ("female", "adult", "normal", False, True, "registered", "TEST-Ramesh Patel", "TEST-Clock Tower"),
            ("male", "young", "underweight", False, False, "registered", "TEST-Meera Joshi", "TEST-Sabzi Mandi"),
            ("female", "adult", "normal", True, False, "picked_up", "TEST-Kiran Rao", "TEST-Auto Stand"),
            ("male", "senior", "overweight", False, True, "picked_up", "TEST-Suresh Nair", "TEST-East Gate"),
            ("female", "young", "normal", False, False, "in_surgery", "TEST-Anita Verma", "TEST-River Steps"),
            ("male", "adult", "normal", False, True, "in_surgery", "TEST-Vikram Shah", "TEST-Bus Depot"),
            ("female", "adult", "underweight", False, True, "recovering", "TEST-Priya Kulkarni", "TEST-School Lane"),
            ("male", "young", "normal", False, True, "recovering", "TEST-Deepak Singh", "TEST-Temple Square"),
            ("female", "adult", "normal", False, True, "released", "TEST-Sunita Sharma", "TEST-Market Cross"),
            ("male", "adult", "normal", False, True, "released", "TEST-Arjun Mehta", "TEST-Park Corner"),
            ("female", "senior", "underweight", False, False, "deceased", "TEST-Neha Kapoor", "TEST-Old Bridge"),
            ("male", "puppy", "normal", False, False, "lost", "TEST-Rahul Desai", "TEST-Station Back"),
        ]

        dogs: list[Dog] = []
        for idx, (sex, age_grp, body, preg, notch, status, gname, landmark) in enumerate(dog_defs):
            area = areas[idx % len(areas)]
            area.last_dog_number += 1
            dog = Dog(
                dog_code=f"{area.short_code}-{area.last_dog_number:04d}",
                public_token=secrets.token_urlsafe(32),
                area_id=area.id,
                sex=sex,
                approx_age="2 years" if age_grp != "puppy" else "4 months",
                age_group=age_grp,
                coat_description="Brown & white" if idx % 2 == 0 else "Black & tan",
                weight_kg=round(11.5 + idx * 0.8, 1),
                body_condition=body,
                is_pregnant=preg,
                temperament="Calm" if idx % 2 == 0 else "Shy",
                guardian_name=gname,
                guardian_phone=f"+91-98000-{10000 + idx:05d}",
                capture_address=f"{10 + idx} Ward Road",
                landmark=landmark,
                latitude=19.0760 + idx * 0.002,
                longitude=72.8777 + idx * 0.002,
                ear_notch_done=notch,
                status=status,
                medical_conditions="None" if idx % 3 else "Mild skin rash",
                created_by=actor.id,
                updated_by=actor.id,
            )
            db.session.add(dog)
            db.session.flush()
            log_audit("create", "dogs", dog.id, actor.id, {"dog_code": dog.dog_code, "seed": "dev"})
            dogs.append(dog)

        # 10 Cases across the first 10 dogs
        for idx in range(10):
            d = dogs[idx]
            has_surg = idx >= 2
            is_done = idx >= 8
            case = Case(
                dog_id=d.id,
                pickup_date=today - timedelta(days=12 - idx),
                pickup_location=d.landmark,
                picked_by="Field Team A" if idx % 2 == 0 else "Field Team B",
                surgery_date=(today - timedelta(days=9 - idx)) if has_surg else None,
                procedure="Spay/Neuter (ABC)" if has_surg else None,
                surgeon_name="Dr. Kavita Iyer" if has_surg else None,
                surgery_outcome=("complication" if idx == 6 else "success") if has_surg else None,
                complication_type="minor_swelling" if idx == 6 else None,
                recovery_days=3 if is_done else None,
                prescription_details="Meloxicam 3 days, Amoxicillin 5 days" if has_surg else None,
                drop_date=(today - timedelta(days=6 - (idx - 8))) if is_done else None,
                released_same_spot=True if is_done else False,
                post_op_notes="TEST-seeded case" if has_surg else None,
                pre_op_notes="TEST-seeded intake",
                created_by=actor.id,
                updated_by=actor.id,
            )
            db.session.add(case)
            db.session.flush()
            log_audit("create", "cases", case.id, actor.id, {"dog_id": d.id, "seed": "dev"})

        # 12 Vaccinations: mix of overdue, upcoming (1-30d), and future (>30d)
        due_offsets = [-20, -10, -3, 2, 7, 14, 21, 28, 60, 120, 240, 365]
        for idx, offset in enumerate(due_offsets):
            d = dogs[idx % len(dogs)]
            given = today - timedelta(days=365 - offset) if offset < 30 else today - timedelta(days=5)
            vax = Vaccination(
                dog_id=d.id,
                vaccine_name="Anti-Rabies" if idx % 2 == 0 else "DHPPi",
                date_given=given,
                batch_no=f"TEST-B{100 + idx}",
                next_due_date=today + timedelta(days=offset),
                given_by="Dr. Kavita Iyer",
                notes="TEST-seeded vaccination",
                created_by=actor.id,
            )
            db.session.add(vax)
            db.session.flush()
            log_audit("create", "vaccinations", vax.id, actor.id, {"dog_id": d.id, "seed": "dev"})

        # 4 Sample WebP Dog Photos via configured storage backend
        storage = get_storage()
        colors = [(45, 130, 140), (210, 140, 50), (80, 95, 200), (60, 160, 100)]
        for idx, rgb in enumerate(colors):
            target_dog = dogs[idx if idx < 3 else 0]
            key = f"{uuid.uuid4().hex}.webp"
            storage.save(key, _make_webp(rgb))
            photo = DogPhoto(
                dog_id=target_dog.id,
                storage_key=key,
                photo_type="intake" if idx < 3 else "post_surgery",
                is_primary=(idx < 3),
                uploaded_by=actor.id,
            )
            db.session.add(photo)
            db.session.flush()
            log_audit("create", "dog_photos", photo.id, admin.id, {"dog_id": target_dog.id, "seed": "dev"})

        db.session.commit()
        print("Seeded 12 TEST- dogs, 10 cases, 12 vaccinations, and 4 WebP photos into pfa-dog-sterilization-db.")


if __name__ == "__main__":
    seed_dev_data()
