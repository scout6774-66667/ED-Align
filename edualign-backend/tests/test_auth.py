import pytest

@pytest.mark.asyncio
async def test_health(client):
    r = await client.get("/health")
    assert r.status_code == 200
    assert r.json()["data"]["status"] == "healthy"

@pytest.mark.asyncio
async def test_register_and_login(client):
    payload = {"email": "test@edualign.ai", "password": "TestPass123", "role": "admin", "name": "Test User"}
    r = await client.post("/api/auth/register", json=payload)
    assert r.status_code == 200
    data = r.json()["data"]
    assert "access_token" in data
    assert data["role"] == "admin"

    r2 = await client.post("/api/auth/login", json={"email": payload["email"], "password": payload["password"]})
    assert r2.status_code == 200
    assert "access_token" in r2.json()["data"]

@pytest.mark.asyncio
async def test_register_duplicate_email(client):
    payload = {"email": "dup@edualign.ai", "password": "TestPass123", "role": "teacher", "name": "Dup User"}
    await client.post("/api/auth/register", json=payload)
    r = await client.post("/api/auth/register", json=payload)
    assert r.status_code == 400

@pytest.mark.asyncio
async def test_login_wrong_password(client):
    await client.post("/api/auth/register", json={"email": "p@edualign.ai", "password": "Correct123", "role": "admin", "name": "P"})
    r = await client.post("/api/auth/login", json={"email": "p@edualign.ai", "password": "Wrong123"})
    assert r.status_code == 401
