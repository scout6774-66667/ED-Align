import logging
import sys
from app.config import settings

def setup_logging():
    level = logging.DEBUG if settings.DEBUG else logging.INFO
    fmt = "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s"
    logging.basicConfig(level=level, format=fmt, handlers=[logging.StreamHandler(sys.stdout)])
    logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)
    logging.getLogger("motor").setLevel(logging.WARNING)
