import logging
logger = logging.getLogger(__name__)

class EmbeddingGenerationService:
    def __init__(self):
        self._model = None

    def _load_model(self):
        if not self._model:
            try:
                from sentence_transformers import SentenceTransformer
                self._model = SentenceTransformer("all-MiniLM-L6-v2")
            except Exception as e:
                logger.warning(f"SentenceTransformer not available: {e}")
        return self._model

    def generate(self, text: str) -> list:
        model = self._load_model()
        if model:
            return model.encode(text).tolist()
        # fallback: zero vector
        return [0.0] * 384

    def generate_from_skills(self, skills: list) -> list:
        return self.generate(" ".join(skills))

embedding_service = EmbeddingGenerationService()
