import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.llm import parse_items
from app.main import app

HEADERS = {"X-Internal-Token": "test-token"}


@pytest.fixture
def client():
    app.dependency_overrides[get_settings] = lambda: Settings(
        internal_token="test-token", ai_mock=True, max_upload_bytes=1024
    )
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_token_is_required(client):
    response = client.post("/match/recipes", json={"fridge": [], "recipes": []})
    assert response.status_code == 401


def test_vision_mock(client):
    response = client.post(
        "/vision/fridge", headers=HEADERS, files={"file": ("f.jpg", b"abc", "image/jpeg")}
    )
    assert response.status_code == 200
    assert response.json()["items"][0]["name"] == "oeuf"


def test_vision_rejects_wrong_type_and_big_files(client):
    wrong = client.post(
        "/vision/fridge", headers=HEADERS, files={"file": ("f.txt", b"abc", "text/plain")}
    )
    big = client.post(
        "/vision/fridge", headers=HEADERS, files={"file": ("f.jpg", b"a" * 2000, "image/jpeg")}
    )
    assert wrong.status_code == 415
    assert big.status_code == 413


def test_speech_mock(client):
    response = client.post(
        "/speech/ingredients", headers=HEADERS, files={"file": ("a.m4a", b"abc", "audio/m4a")}
    )
    assert response.status_code == 200
    assert "poulet" in response.json()["transcript"]


def test_match_endpoint(client):
    payload = {
        "fridge": [{"ingredient_id": 1, "grams": 100}],
        "recipes": [
            {
                "id": 5,
                "prep_minutes": 15,
                "kcal_per_serving": 500,
                "ingredients": [{"ingredient_id": 1, "name": "riz", "grams": 100}],
            }
        ],
    }
    response = client.post("/match/recipes", headers=HEADERS, json=payload)
    assert response.status_code == 200
    assert response.json()["results"][0]["recipe_id"] == 5


def test_parse_items_handles_wrapped_json():
    items = parse_items('Voici : {"items":[{"name":"lait","quantity_grams":null}]} fin')
    assert items[0].name == "lait"
    assert items[0].quantity_grams is None


def test_parse_items_rejects_garbage():
    with pytest.raises(HTTPException):
        parse_items("aucun json")
