from typing import Annotated

from fastapi import Depends, HTTPException
from sqlmodel import Session as DB

from app.db import get_session

Db = Annotated[DB, Depends(get_session)]


def get_or_404(db: DB, model, obj_id: int, label: str | None = None):
    obj = db.get(model, obj_id)
    if obj is None:
        raise HTTPException(404, f"{label or model.__name__} {obj_id} not found")
    return obj
