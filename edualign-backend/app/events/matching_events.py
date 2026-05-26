import logging
logger = logging.getLogger(__name__)

class MatchingEvents:
    @staticmethod
    async def on_search(query: str, results_count: int, user_id: str):
        logger.info(f"EVENT matching.search query={query!r} results={results_count}")

    @staticmethod
    async def on_teacher_indexed(teacher_id: str):
        logger.info(f"EVENT matching.teacher_indexed teacher_id={teacher_id}")
