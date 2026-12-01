
from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, DateTime, JSON
from app.database import Base


class SimulationRun(Base):
    __tablename__ = "simulation_runs"

    id = Column(Integer, primary_key=True, index=True)

    scenario_name = Column(
        String(100),
        nullable=False,
        index=True
    )

    model_name = Column(
        String(150),
        nullable=False
    )

    configuration = Column(
        JSON,
        nullable=False
    )

    summary = Column(
        JSON,
        nullable=False
    )

    yearly_results = Column(
        JSON,
        nullable=False
    )

    research_note = Column(
        String,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
