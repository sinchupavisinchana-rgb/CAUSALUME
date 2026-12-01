
from pydantic import BaseModel, Field


class SimulationRequest(BaseModel):
    scenario_name: str = Field(
        default="Future Demand Scenario",
        min_length=3,
        max_length=100
    )

    baseline_value: float = Field(
        default=1000,
        gt=0,
        le=1_000_000_000
    )

    annual_growth_rate: float = Field(
        default=5.0,
        ge=-50,
        le=100
    )

    volatility: float = Field(
        default=10.0,
        ge=0,
        le=100
    )

    years: int = Field(
        default=10,
        ge=1,
        le=30
    )

    simulations: int = Field(
        default=5000,
        ge=100,
        le=50000
    )

    target_threshold: float | None = Field(
        default=None,
        gt=0
    )

    random_seed: int = Field(
        default=42,
        ge=0,
        le=2_147_483_647
    )
