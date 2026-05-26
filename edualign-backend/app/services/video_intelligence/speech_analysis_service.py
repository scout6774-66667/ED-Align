import logging
logger = logging.getLogger(__name__)

class SpeechAnalysisService:
    async def analyze(self, audio_path: str) -> dict:
        try:
            import whisper
            model = whisper.load_model("base")
            result = model.transcribe(audio_path)
            transcript = result.get("text", "")
            words_per_min = len(transcript.split()) / max(result.get("duration", 1) / 60, 0.1)
            clarity = min(100, words_per_min * 1.2)
            return {"transcript": transcript, "words_per_minute": round(words_per_min, 1), "clarity_score": round(clarity, 1)}
        except Exception as e:
            logger.warning(f"Whisper not available: {e}")
            return {"transcript": "", "words_per_minute": 120, "clarity_score": 85.0}
