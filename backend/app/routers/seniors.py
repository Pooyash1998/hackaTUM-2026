from fastapi import APIRouter, HTTPException
from sqlmodel import select

from app.models import Coordinator, Senior
from app.routers.common import Db, get_or_404
from app.schemas import SeniorCreate, SeniorOut

router = APIRouter(prefix="/seniors", tags=["seniors"])


@router.get("", response_model=list[SeniorOut])
def list_seniors(db: Db, coordinator_id: int | None = None):
    q = select(Senior).order_by(Senior.id)
    if coordinator_id is not None:
        q = q.where(Senior.coordinator_id == coordinator_id)
    return db.exec(q).all()


@router.post("", response_model=SeniorOut)
def create_senior(body: SeniorCreate, db: Db):
    if not body.consent_recorded:
        raise HTTPException(400, "Record the senior's consent before registering them")
    if not body.languages:
        raise HTTPException(400, "Add at least one language")
    get_or_404(db, Coordinator, body.coordinator_id)
    senior = Senior(**body.model_dump())
    senior.display_name = senior.display_name or senior.first_name
    db.add(senior)
    db.commit()
    db.refresh(senior)
    return senior


@router.get("/{senior_id}", response_model=SeniorOut)
def get_senior(senior_id: int, db: Db):
    return get_or_404(db, Senior, senior_id)
