import logging
logger = logging.getLogger(__name__)

class AISummaryService:
    def summarize_conversation(self, messages: list) -> str:
        if not messages: return "No messages to summarize."
        texts = [m.get("text","") for m in messages[-10:]]
        combined = " ".join(texts)
        words = combined.split()[:30]
        return "Summary: " + " ".join(words) + ("..." if len(combined.split()) > 30 else "")
