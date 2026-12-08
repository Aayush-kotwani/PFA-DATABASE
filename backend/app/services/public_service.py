"""Business logic services for dog QR code generation and public info lookup."""

from io import BytesIO
from typing import Any

from flask import current_app
import qrcode
from sqlalchemy.orm import joinedload

from app.models.case import Case
from app.models.dog import Dog
from app.models.dog_photo import DogPhoto
from app.models.vaccination import Vaccination
from app.services.storage import get_storage
from app.utils.errors import APIError


def generate_dog_qr_png(dog_id: int) -> tuple[bytes, str]:
    """Generate a QR code PNG encoding the public or staff dog URL."""
    dog = Dog.query.filter(Dog.id == dog_id, Dog.is_deleted.is_(False)).first()
    if not dog:
        raise APIError(404, "NOT_FOUND", "Dog not found")

    base_url = current_app.config["PUBLIC_BASE_URL"].rstrip("/")
    if current_app.config.get("ENABLE_PUBLIC_ENDPOINT", False):
        qr_url = f"{base_url}/d/{dog.public_token}"
    else:
        qr_url = f"{base_url}/dogs/{dog.id}"
    qr_img = qrcode.make(qr_url)

    buf = BytesIO()
    qr_img.save(buf, format="PNG")
    return buf.getvalue(), dog.dog_code


def get_public_dog_info(public_token: str) -> dict[str, Any]:
    """Return full collar-QR dog dossier for a non-deleted dog when enabled."""
    if not current_app.config.get("ENABLE_PUBLIC_ENDPOINT", False):
        raise APIError(404, "NOT_FOUND", "Public endpoint is disabled")

    dog = (
        Dog.query.options(joinedload(Dog.area))
        .filter(Dog.public_token == public_token, Dog.is_deleted.is_(False))
        .first()
    )
    if not dog:
        raise APIError(404, "NOT_FOUND", "Dog not found")

    primary_photo = DogPhoto.query.filter(
        DogPhoto.dog_id == dog.id,
        DogPhoto.is_deleted.is_(False),
        DogPhoto.is_primary.is_(True),
    ).first()
    primary_photo_url = (
        get_storage().get_url(primary_photo.storage_key) if primary_photo else None
    )

    case_rows = (
        Case.query.filter(Case.dog_id == dog.id, Case.is_deleted.is_(False))
        .order_by(Case.pickup_date.desc(), Case.id.desc())
        .all()
    )
    sterilized = any(c.surgery_date is not None for c in case_rows)
    cases = [
        {
            "pickup_date": c.pickup_date,
            "surgery_date": c.surgery_date,
            "drop_date": c.drop_date,
            "procedure": c.procedure,
            "surgery_outcome": c.surgery_outcome,
            "case_issue": c.case_issue,
        }
        for c in case_rows
    ]

    vax_rows = (
        Vaccination.query.filter(
            Vaccination.dog_id == dog.id,
            Vaccination.is_deleted.is_(False),
        )
        .order_by(Vaccination.date_given.desc(), Vaccination.id.desc())
        .all()
    )
    latest_vaccination = (
        {
            "vaccine_name": vax_rows[0].vaccine_name,
            "date_given": vax_rows[0].date_given,
        }
        if vax_rows
        else None
    )
    vaccinations = [
        {
            "vaccine_name": v.vaccine_name,
            "date_given": v.date_given,
            "next_due_date": v.next_due_date,
        }
        for v in vax_rows
    ]

    maps_url = (
        f"https://www.google.com/maps?q={dog.latitude},{dog.longitude}"
        if dog.latitude is not None and dog.longitude is not None
        else None
    )

    return {
        "dog_code": dog.dog_code,
        "dog_name": dog.dog_name,
        "status": dog.status,
        "area_name": dog.area.name,
        "area_color_name": dog.area.color_name,
        "area_color_hex": dog.area.color_hex,
        "primary_photo_url": primary_photo_url,
        "sterilized": sterilized,
        "sex": dog.sex,
        "age_group": dog.age_group,
        "approx_age": dog.approx_age,
        "weight_kg": dog.weight_kg,
        "body_condition": dog.body_condition,
        "ear_notch_done": bool(dog.ear_notch_done),
        "is_pregnant": dog.is_pregnant,
        "coat_description": dog.coat_description,
        "temperament": dog.temperament,
        "capture_address": dog.capture_address,
        "landmark": dog.landmark,
        "latitude": dog.latitude,
        "longitude": dog.longitude,
        "maps_url": maps_url,
        "guardian_name": dog.guardian_name,
        "guardian_phone": dog.guardian_phone,
        "medical_conditions": dog.medical_conditions,
        "medical_history": dog.medical_history,
        "latest_vaccination": latest_vaccination,
        "vaccinations": vaccinations,
        "cases": cases,
        "ngo_contact": current_app.config["NGO_CONTACT_TEXT"],
    }
