import pytest
from io import BytesIO

@pytest.mark.asyncio
async def test_upload_invalid_extension(client):
    """Executable files must be rejected with 415."""
    fake_id = "00000000-0000-0000-0000-000000000001"
    r = await client.post(
        f"/api/teacher/resume/upload/{fake_id}",
        files={"file": ("malicious.exe", BytesIO(b"MZ\x90\x00"), "application/octet-stream")},
    )
    assert r.status_code == 415

@pytest.mark.asyncio
async def test_upload_too_large(client):
    """Files over 5 MB must be rejected with 413."""
    fake_id = "00000000-0000-0000-0000-000000000001"
    big = BytesIO(b"A" * (5 * 1024 * 1024 + 1))
    r = await client.post(
        f"/api/teacher/resume/upload/{fake_id}",
        files={"file": ("resume.txt", big, "text/plain")},
    )
    assert r.status_code == 413
