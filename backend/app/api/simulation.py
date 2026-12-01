
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.simulation import SimulationRun
from app.schemas.simulation import SimulationRequest
from app.services.simulation import run_monte_carlo_simulation

router = APIRouter(
    prefix="/api/v1/simulations",
    tags=["Future Simulations"]
)


@router.post("/run")
def run_simulation(
    request: SimulationRequest,
    db: Session = Depends(get_db)
):
    try:
        result = run_monte_carlo_simulation(request)

        saved_run = SimulationRun(
            scenario_name=result["scenario_name"],
            model_name=result["model"],
            configuration=result["configuration"],
            summary=result["summary"],
            yearly_results=result["yearly_results"],
            research_note=result["research_note"]
        )

        db.add(saved_run)
        db.commit()
        db.refresh(saved_run)

        result["simulation_id"] = saved_run.id
        result["created_at"] = saved_run.created_at.isoformat()

        return result

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Simulation failed: {str(error)}"
        )


@router.get("/history")
def get_simulation_history(
    db: Session = Depends(get_db)
):
    records = (
        db.query(SimulationRun)
        .order_by(SimulationRun.created_at.desc())
        .all()
    )

    return {
        "total": len(records),
        "simulations": [
            {
                "simulation_id": record.id,
                "scenario_name": record.scenario_name,
                "model": record.model_name,
                "summary": record.summary,
                "created_at": record.created_at.isoformat()
            }
            for record in records
        ]
    }


@router.get("/{simulation_id}")
def get_simulation(
    simulation_id: int,
    db: Session = Depends(get_db)
):
    record = (
        db.query(SimulationRun)
        .filter(SimulationRun.id == simulation_id)
        .first()
    )

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Simulation not found"
        )

    return {
        "simulation_id": record.id,
        "scenario_name": record.scenario_name,
        "model": record.model_name,
        "configuration": record.configuration,
        "summary": record.summary,
        "yearly_results": record.yearly_results,
        "research_note": record.research_note,
        "created_at": record.created_at.isoformat()
    }
