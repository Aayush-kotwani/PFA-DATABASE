"""Schemas for public unauthenticated dog summary & collar QR endpoint."""

from apiflask import Schema
from apiflask.fields import Boolean, Date, Float, List, Nested, String


class PublicVaccinationSchema(Schema):
    """Vaccination summary exposed on the public QR page."""

    vaccine_name = String(required=True, metadata={"example": "Anti-Rabies"})
    date_given = Date(required=True, metadata={"example": "2026-11-20"})
    next_due_date = Date(allow_none=True)


class PublicLatestVaccinationSchema(Schema):
    """Latest vaccination summary kept for backward compatibility."""

    vaccine_name = String(required=True, metadata={"example": "Anti-Rabies"})
    date_given = Date(required=True, metadata={"example": "2026-11-20"})


class PublicCaseSchema(Schema):
    """Sterilization / medical case summary exposed on the public QR page."""

    pickup_date = Date(required=True)
    surgery_date = Date(allow_none=True)
    drop_date = Date(allow_none=True)
    procedure = String(allow_none=True)
    surgery_outcome = String(allow_none=True)
    case_issue = String(allow_none=True)


class PublicDogOutSchema(Schema):
    """Full collar-QR dog dossier returned when ENABLE_PUBLIC_ENDPOINT is enabled."""

    dog_code = String(required=True, metadata={"example": "CTR-0001"})
    dog_name = String(allow_none=True, metadata={"example": "Sheru"})
    status = String(required=True, metadata={"example": "released"})
    area_name = String(required=True, metadata={"example": "Central Zone - Ward 1"})
    area_color_name = String(required=True, metadata={"example": "Teal"})
    area_color_hex = String(required=True, metadata={"example": "#0D9488"})
    primary_photo_url = String(allow_none=True)
    sterilized = Boolean(required=True, metadata={"example": True})

    # Physical traits
    sex = String(required=True)
    age_group = String(allow_none=True)
    approx_age = String(allow_none=True)
    weight_kg = Float(allow_none=True)
    body_condition = String(allow_none=True)
    ear_notch_done = Boolean(required=True)
    is_pregnant = Boolean(allow_none=True)
    coat_description = String(allow_none=True)
    temperament = String(allow_none=True)

    # Location
    capture_address = String(allow_none=True)
    landmark = String(allow_none=True)
    latitude = Float(allow_none=True)
    longitude = Float(allow_none=True)
    maps_url = String(allow_none=True)

    # Guardian & medical
    guardian_name = String(allow_none=True)
    guardian_phone = String(allow_none=True)
    medical_conditions = String(allow_none=True)
    medical_history = String(allow_none=True)

    # History & NGO contact
    latest_vaccination = Nested(PublicLatestVaccinationSchema, allow_none=True)
    vaccinations = List(Nested(PublicVaccinationSchema), required=True)
    cases = List(Nested(PublicCaseSchema), required=True)
    ngo_contact = String(
        required=True,
        metadata={"example": "Animal Welfare NGO Helpline: +91-00000-00000"},
    )
