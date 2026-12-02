"""Public dog endpoint & staff-only QR mode tests."""

from datetime import date

import qrcode

from app.services import public_service


def test_public_endpoint_disabled_and_enabled_modes(
    app, client, admin_headers, volunteer_headers, sample_area, monkeypatch
):
    """Verify ENABLE_PUBLIC_ENDPOINT=false (staff QR + 404) and true (8-field allow-list + /d/<token>)."""
    captured_urls: list[str] = []
    real_make = qrcode.make

    def _spy_make(data, **kwargs):
        captured_urls.append(str(data))
        return real_make(data, **kwargs)

    monkeypatch.setattr(public_service.qrcode, "make", _spy_make)

    dog_res = client.post(
        "/api/dogs",
        json={
            "area_id": sample_area.id,
            "sex": "male",
            "guardian_name": "Private Guardian",
            "guardian_phone": "+91-99887-76655",
            "capture_address": "Private Address 101",
            "landmark": "Private Landmark",
            "latitude": 19.123456,
            "longitude": 72.654321,
            "medical_conditions": "Private Medical Condition",
            "medical_history": "Private Medical History",
        },
        headers=volunteer_headers,
    )
    assert dog_res.status_code == 201
    dog = dog_res.get_json()
    dog_id = dog["id"]
    token = dog["public_token"]

    # Add a surgery case and vaccination
    today = date.today().isoformat()
    assert (
        client.post(
            f"/api/dogs/{dog_id}/cases",
            json={"pickup_date": today, "surgery_date": today},
            headers=volunteer_headers,
        ).status_code
        == 201
    )
    assert (
        client.post(
            f"/api/dogs/{dog_id}/vaccinations",
            json={"vaccine_name": "Anti-Rabies", "date_given": today},
            headers=volunteer_headers,
        ).status_code
        == 201
    )

    # 1. Default / staff-only mode: ENABLE_PUBLIC_ENDPOINT=False
    app.config["ENABLE_PUBLIC_ENDPOINT"] = False
    disabled_res = client.get(f"/api/public/dogs/{token}")
    assert disabled_res.status_code == 404
    assert disabled_res.get_json()["error"]["code"] == "NOT_FOUND"

    qr_staff_res = client.get(f"/api/dogs/{dog_id}/qr.png", headers=volunteer_headers)
    assert qr_staff_res.status_code == 200
    assert captured_urls[-1].endswith(f"/dogs/{dog_id}")

    # 2. Public mode: ENABLE_PUBLIC_ENDPOINT=True
    app.config["ENABLE_PUBLIC_ENDPOINT"] = True
    qr_pub_res = client.get(f"/api/dogs/{dog_id}/qr.png", headers=volunteer_headers)
    assert qr_pub_res.status_code == 200
    assert captured_urls[-1].endswith(f"/d/{token}")

    pub_res = client.get(f"/api/public/dogs/{token}")
    assert pub_res.status_code == 200
    data = pub_res.get_json()

    allowed_keys = {
        "dog_code",
        "area_name",
        "area_color_name",
        "area_color_hex",
        "primary_photo_url",
        "sterilized",
        "latest_vaccination",
        "ngo_contact",
    }
    assert set(data.keys()) == allowed_keys
    assert data["sterilized"] is True
    assert data["latest_vaccination"] == {"vaccine_name": "Anti-Rabies", "date_given": today}

    for forbidden in (
        "guardian_name",
        "guardian_phone",
        "capture_address",
        "landmark",
        "latitude",
        "longitude",
        "maps_url",
        "medical_conditions",
        "medical_history",
    ):
        assert forbidden not in data

    # Soft-delete the dog -> public endpoint must return 404
    assert client.delete(f"/api/dogs/{dog_id}", headers=admin_headers).status_code == 200
    assert client.get(f"/api/public/dogs/{token}").status_code == 404
