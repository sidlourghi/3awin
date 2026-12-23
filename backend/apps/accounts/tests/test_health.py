def test_health_and_ready(client, db):
    assert client.get("/healthz").json() == {"status": "ok"}
    assert client.get("/readyz").json() == {"status": "ready"}


def test_api_404_is_json(client, db):
    r = client.get("/api/v1/nope/")
    assert r.status_code == 404 and r.json() == {"detail": "Not found."}
