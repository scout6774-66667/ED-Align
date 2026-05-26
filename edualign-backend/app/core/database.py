from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import settings
import logging, os

logger = logging.getLogger(__name__)

# ── SQLAlchemy (SQLite local / PostgreSQL prod) ──────────────────
engine_kwargs = {"echo": settings.DEBUG}
if settings.DB_TYPE == "sqlite":
    engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    engine_kwargs.update({"pool_pre_ping": True, "pool_size": 10, "max_overflow": 20})

engine = create_async_engine(settings.DATABASE_URL, **engine_kwargs)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

# ── MongoDB — optional, in-memory dict fallback ──────────────────
_mongo_db = None

class _InMemoryCollection:
    """Minimal MongoDB-like stub when Mongo is not running."""
    def __init__(self):
        self._docs: list = []

    async def insert_one(self, doc: dict):
        from datetime import datetime
        import uuid
        doc.setdefault("_id", str(uuid.uuid4()))
        self._docs.append(doc)
        class R:
            inserted_id = doc["_id"]
        return R()

    async def find_one(self, query: dict, projection: dict = None) -> dict | None:
        for doc in self._docs:
            if all(doc.get(k) == v for k, v in query.items()):
                return doc
        return None

    async def update_one(self, query: dict, update: dict, upsert: bool = False):
        for doc in self._docs:
            if all(doc.get(k) == v for k, v in query.items()):
                doc.update(update.get("$set", {}))
                return
        if upsert:
            new = {**query, **update.get("$set", {})}
            self._docs.append(new)

    def find(self, query: dict = None):
        results = [d for d in self._docs if all(d.get(k)==v for k,v in (query or {}).items())]
        class _Cursor:
            def __init__(self, docs): self._docs = docs
            def sort(self, *a): return self
            def limit(self, n): self._docs = self._docs[:n]; return self
            def __aiter__(self): self._i = 0; return self
            async def __anext__(self):
                if self._i >= len(self._docs): raise StopAsyncIteration
                v = self._docs[self._i]; self._i += 1; return v
        return _Cursor(results)

class _InMemoryDB:
    def __init__(self):
        self._cols: dict = {}
    def __getitem__(self, name: str) -> _InMemoryCollection:
        if name not in self._cols:
            self._cols[name] = _InMemoryCollection()
        return self._cols[name]
    def __getattr__(self, name: str) -> _InMemoryCollection:
        return self[name]

async def connect_mongo():
    global _mongo_db
    if not settings.MONGO_ENABLED:
        _mongo_db = _InMemoryDB()
        logger.info("MongoDB disabled — using in-memory store")
        return
    try:
        from motor.motor_asyncio import AsyncIOMotorClient
        client = AsyncIOMotorClient(settings.MONGO_URL, serverSelectionTimeoutMS=2000)
        await client.admin.command("ping")
        _mongo_db = client[settings.MONGO_DB]
        logger.info("MongoDB connected")
    except Exception as e:
        logger.warning(f"MongoDB unavailable ({e}) — using in-memory store")
        _mongo_db = _InMemoryDB()

async def close_mongo():
    pass

def get_mongo():
    return _mongo_db

# ── Redis — optional, in-memory dict fallback ────────────────────
_redis_client = None

class _InMemoryRedis:
    """Minimal Redis stub when Redis is not running."""
    def __init__(self):
        self._store: dict = {}
        self._ttl: dict = {}

    async def get(self, key: str):
        return self._store.get(key)

    async def set(self, key: str, value, ex: int = None):
        self._store[key] = value

    async def setex(self, key: str, ttl: int, value):
        self._store[key] = value

    async def delete(self, key: str):
        self._store.pop(key, None)

    async def exists(self, key: str) -> int:
        return 1 if key in self._store else 0

    async def incr(self, key: str) -> int:
        self._store[key] = int(self._store.get(key, 0)) + 1
        return self._store[key]

    async def expire(self, key: str, ttl: int):
        pass

    async def lpush(self, key: str, *values):
        self._store.setdefault(key, [])
        for v in values:
            self._store[key].insert(0, v)

    async def rpop(self, key: str):
        lst = self._store.get(key, [])
        return lst.pop() if lst else None

    async def close(self):
        pass

async def connect_redis():
    global _redis_client
    if not settings.REDIS_ENABLED:
        _redis_client = _InMemoryRedis()
        logger.info("Redis disabled — using in-memory store")
        return
    try:
        import redis.asyncio as aioredis
        client = aioredis.from_url(settings.REDIS_URL, decode_responses=True, socket_connect_timeout=2)
        await client.ping()
        _redis_client = client
        logger.info("Redis connected")
    except Exception as e:
        logger.warning(f"Redis unavailable ({e}) — using in-memory store")
        _redis_client = _InMemoryRedis()

async def close_redis():
    if _redis_client:
        await _redis_client.close()

def get_redis():
    return _redis_client

# ── Vector DB stub (no Qdrant needed locally) ────────────────────
class _InMemoryVectorDB:
    def __init__(self):
        self._points: list = []

    async def upsert(self, collection_name: str, points: list):
        for p in points:
            self._points = [x for x in self._points if x.get("id") != p.id]
            self._points.append({"id": p.id, "vector": p.vector, "payload": p.payload})

    async def search(self, collection_name: str, query_vector: list, limit: int = 10, query_filter=None) -> list:
        import math
        def cosine(a, b):
            dot = sum(x*y for x,y in zip(a,b))
            na = math.sqrt(sum(x**2 for x in a)) or 1
            nb = math.sqrt(sum(x**2 for x in b)) or 1
            return dot / (na * nb)
        scored = [(p, cosine(query_vector, p["vector"])) for p in self._points if p.get("vector")]
        scored.sort(key=lambda x: x[1], reverse=True)
        class Hit:
            def __init__(self, p, s): self.payload = p["payload"]; self.score = s
        return [Hit(p, s) for p, s in scored[:limit]]

    async def create_collection(self, **kwargs):
        pass

_qdrant = _InMemoryVectorDB()

async def connect_qdrant():
    logger.info("Vector DB — using in-memory cosine search")

def get_qdrant():
    return _qdrant
