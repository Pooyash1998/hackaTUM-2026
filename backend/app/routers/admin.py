from fastapi import APIRouter

from app.seed import reset_and_seed

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/reset")
def reset():
    """Wipe and reseed the demo data."""
    return {"ok": True, "counts": reset_and_seed()}
