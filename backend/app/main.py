
import json
import os
import random
import uuid
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


PACKS_DIR = Path(__file__).resolve().parent.parent / "data" / "packs"

app = FastAPI(title="Imposter Game API")

ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_pack(theme_id: str) -> dict:
    """Read one pack file, or stop with a 404 if it is not there."""
    path = PACKS_DIR / f"{theme_id}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"No word pack called '{theme_id}'")
    return json.loads(path.read_text(encoding="utf-8"))


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "imposter-game"}


@app.get("/api/themes")
def themes():
    """Every pack, with how many words it has at each difficulty."""
    out = []
    for path in sorted(PACKS_DIR.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        out.append(
            {
                "id": data["id"],
                "name": data["name"],
                "emoji": data["emoji"],
                "counts": {level: len(words) for level, words in data["words"].items()},
            }
        )
    return {"themes": out}


@app.get("/api/packs/{theme_id}")
def pack(theme_id: str, difficulty: str = "easy"):
    """One pack, one difficulty."""
    data = load_pack(theme_id)
    words = data["words"].get(difficulty)
    if not words:
        raise HTTPException(
            status_code=404,
            detail=f"'{theme_id}' has no '{difficulty}' words",
        )
    return {"id": data["id"], "name": data["name"], "difficulty": difficulty, "words": words}


class RoundRequest(BaseModel):
    """The shape of the JSON the frontend posts to /api/round."""

    theme_id: str
    difficulty: Literal["easy", "medium", "hard"] = "easy"
    player_ids: list[str]
    imposter_count: int = 1
    hints_enabled: bool = True


@app.post("/api/round")
def create_round(request: RoundRequest):
    """Pick a word, pick the imposters, and respect the group's settings."""
    if len(request.player_ids) < 3:
        raise HTTPException(status_code=400, detail="You need at least 3 players")

    data = load_pack(request.theme_id)
    words = data["words"].get(request.difficulty) or []
    if not words:
        raise HTTPException(
            status_code=404,
            detail=f"'{request.theme_id}' has no '{request.difficulty}' words",
        )

    # At least 2 players must stay on the crew, or there is no game.
    max_imposters = max(1, len(request.player_ids) - 2)
    imposter_count = min(max(1, request.imposter_count), max_imposters)

    chosen = random.choice(words)
    imposter_ids = random.sample(request.player_ids, imposter_count)

    return {
        "round_id": str(uuid.uuid4()),
        "theme_id": data["id"],
        "theme_name": data["name"],
        "difficulty": request.difficulty,
        "word": chosen["word"],
        "hint": chosen["hint"],
        "imposter_ids": imposter_ids,
        "hints_enabled": request.hints_enabled,
    }