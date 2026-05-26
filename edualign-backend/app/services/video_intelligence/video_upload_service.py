from app.storage.s3_storage_service import S3StorageService
import logging
logger = logging.getLogger(__name__)

class VideoUploadService:
    def __init__(self, storage: S3StorageService):
        self.storage = storage

    async def upload(self, file_bytes: bytes, teacher_id: str, filename: str) -> str:
        key = f"videos/{teacher_id}/{filename}"
        return await self.storage.upload(file_bytes, key, content_type="video/mp4")
