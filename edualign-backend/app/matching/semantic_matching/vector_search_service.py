import uuid, logging
logger = logging.getLogger(__name__)

class VectorSearchService:
    def __init__(self, qdrant_client, collection: str = "teachers"):
        self.client = qdrant_client
        self.collection = collection

    async def upsert_teacher(self, teacher_id: str, embedding: list, payload: dict):
        from qdrant_client.models import PointStruct
        point = PointStruct(id=str(uuid.uuid5(uuid.NAMESPACE_DNS, teacher_id)), vector=embedding, payload=payload)
        await self.client.upsert(collection_name=self.collection, points=[point])

    async def search(self, query_vector: list, limit: int = 10, filters: dict = None) -> list:
        try:
            results = await self.client.search(collection_name=self.collection,
                                                query_vector=query_vector, limit=limit)
            return [{"teacher_id": r.payload.get("teacher_id"), "score": r.score, "payload": r.payload} for r in results]
        except Exception as e:
            logger.warning(f"Vector search failed: {e}")
            return []
