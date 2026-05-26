import logging
logger = logging.getLogger(__name__)

class SentimentModel:
    def predict(self, text: str) -> dict:
        text_lower = text.lower()
        positive_words = ["excellent","great","good","wonderful","best","amazing","helpful","clear","patient"]
        negative_words = ["bad","poor","worst","terrible","confusing","boring","slow","unhelpful"]
        pos = sum(1 for w in positive_words if w in text_lower)
        neg = sum(1 for w in negative_words if w in text_lower)
        if pos > neg:
            return {"label": "positive", "confidence": min(0.6 + pos * 0.08, 0.99)}
        elif neg > pos:
            return {"label": "negative", "confidence": min(0.6 + neg * 0.08, 0.99)}
        return {"label": "neutral", "confidence": 0.65}

sentiment_model = SentimentModel()
