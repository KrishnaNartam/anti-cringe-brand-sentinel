from fastapi.testclient import TestClient

from app import main


client = TestClient(main.app)


def test_audit_accepts_long_text_in_text_mode(monkeypatch) -> None:
    monkeypatch.setattr(main.ai_client, "provider", "mock")

    response = client.post(
        "/audit",
        data={
            "caption": "A" * 4_601,
            "analysis_mode": "TEXT",
            "user_id": "test_user",
            "workspace_id": "test_workspace",
        },
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["analysis_mode"] == "TEXT"
    assert 0 < len(payload["rewrite"]["caption"]) <= 25_000


def test_audit_rejects_more_than_four_images() -> None:
    files = [
        ("images", (f"image-{index}.png", b"not-read", "image/png"))
        for index in range(5)
    ]

    response = client.post(
        "/audit",
        data={"analysis_mode": "IMAGE"},
        files=files,
    )

    assert response.status_code == 422
    assert response.json() == {"detail": "Maximum 4 images allowed."}
