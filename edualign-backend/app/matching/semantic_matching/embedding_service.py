import logging
logger = logging.getLogger(__name__)

class EmbeddingService:
    def __init__(self):
        self._model = None

    def _load(self):
        if not self._model:
            try:
                from sentence_transformers import SentenceTransformer
                self._model = SentenceTransformer("all-MiniLM-L6-v2")
            except Exception as e:
                logger.warning(f"Model load failed: {e}")
        return self._model

    def embed(self, text: str) -> list:
        m = self._load()
        return m.encode(text).tolist() if m else [0.0] * 384

    def embed_teacher(self, teacher) -> list:
        text = f"{' '.join(teacher.subjects or [])} {' '.join(teacher.skills or [])} {teacher.location or ''}"
        return self.embed(text)

embedding_service = EmbeddingService()
