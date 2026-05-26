import os, aiofiles, logging
from app.config import settings
logger = logging.getLogger(__name__)

os.makedirs(settings.LOCAL_UPLOAD_DIR, exist_ok=True)

def _s3_client():
    """Lazy boto3 client. Only called when STORAGE_TYPE=s3 and boto3 is installed."""
    if not settings.AWS_ACCESS_KEY or not settings.AWS_SECRET_KEY:
        raise RuntimeError(
            "S3 storage requires AWS_ACCESS_KEY and AWS_SECRET_KEY in your .env file. "
            "Set STORAGE_TYPE=local for local development."
        )
    try:
        import boto3
    except ImportError:
        raise RuntimeError("boto3 not installed. Run: pip install boto3")
    return boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY,
        aws_secret_access_key=settings.AWS_SECRET_KEY,
        region_name=settings.AWS_REGION,
    )

class StorageService:
    """
    Local filesystem storage by default (zero config).
    Set STORAGE_TYPE=s3 in .env to switch to S3 (requires boto3 + AWS creds in .env).
    """

    async def upload(self, file_bytes: bytes, key: str,
                     content_type: str = "application/octet-stream") -> str:
        if settings.STORAGE_TYPE == "s3":
            client = _s3_client()
            client.put_object(Bucket=settings.AWS_BUCKET, Key=key,
                              Body=file_bytes, ContentType=content_type)
            return f"https://{settings.AWS_BUCKET}.s3.{settings.AWS_REGION}.amazonaws.com/{key}"
        # local path
        safe_key = key.replace("/", "_")
        local_path = os.path.join(settings.LOCAL_UPLOAD_DIR, safe_key)
        async with aiofiles.open(local_path, "wb") as f:
            await f.write(file_bytes)
        logger.info(f"Saved locally: {local_path}")
        return f"/uploads/{safe_key}"

    async def get_url(self, key: str, expiry: int = 3600) -> str:
        if settings.STORAGE_TYPE == "local":
            return f"/uploads/{key.replace('/', '_')}"
        client = _s3_client()
        return client.generate_presigned_url(
            "get_object",
            Params={"Bucket": settings.AWS_BUCKET, "Key": key},
            ExpiresIn=expiry,
        )

    async def delete(self, key: str):
        if settings.STORAGE_TYPE == "local":
            try:
                os.remove(os.path.join(settings.LOCAL_UPLOAD_DIR, key.replace("/", "_")))
            except FileNotFoundError:
                pass
            return
        _s3_client().delete_object(Bucket=settings.AWS_BUCKET, Key=key)

storage_service = StorageService()
