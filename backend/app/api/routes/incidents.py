from fastapi import APIRouter

router = APIRouter(
    prefix="/incidents",
    tags=["Incidents"]
)


@router.get("/")
def get_incidents():

    return {
        "message": "Incidents endpoint"
    }