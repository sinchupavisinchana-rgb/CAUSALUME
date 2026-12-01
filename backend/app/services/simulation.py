
import numpy as np


def run_monte_carlo_simulation(data):
    """
    Generate multiple possible future trajectories using
    a geometric Brownian motion model.

    Growth rate and volatility are supplied as percentages.
    """

    rng = np.random.default_rng(data.random_seed)

    baseline = float(data.baseline_value)
    growth = data.annual_growth_rate / 100.0
    volatility = data.volatility / 100.0

    years = data.years
    simulations = data.simulations

    random_shocks = rng.standard_normal(
        size=(simulations, years)
    )

    annual_returns = np.exp(
        (growth - 0.5 * volatility ** 2)
        + volatility * random_shocks
    )

    paths = np.empty(
        (simulations, years + 1),
        dtype=float
    )

    paths[:, 0] = baseline

    paths[:, 1:] = baseline * np.cumprod(
        annual_returns,
        axis=1
    )

    yearly_results = []

    for year in range(years + 1):
        values = paths[:, year]

        yearly_results.append({
            "year": year,
            "mean": round(float(np.mean(values)), 2),
            "pessimistic": round(
                float(np.percentile(values, 10)), 2
            ),
            "median": round(
                float(np.percentile(values, 50)), 2
            ),
            "optimistic": round(
                float(np.percentile(values, 90)), 2
            )
        })

    final_values = paths[:, -1]

    final_mean = float(np.mean(final_values))
    final_median = float(np.median(final_values))

    probability_above_target = None

    if data.target_threshold is not None:
        probability_above_target = round(
            float(
                np.mean(final_values >= data.target_threshold)
                * 100
            ),
            2
        )

    return {
        "scenario_name": data.scenario_name,
        "model": "Geometric Brownian Motion Monte Carlo",
        "status": "completed",
        "configuration": {
            "baseline_value": baseline,
            "annual_growth_rate_percent": data.annual_growth_rate,
            "volatility_percent": data.volatility,
            "years": years,
            "simulations": simulations,
            "random_seed": data.random_seed
        },
        "summary": {
            "final_mean": round(final_mean, 2),
            "final_median": round(final_median, 2),
            "pessimistic_p10": round(
                float(np.percentile(final_values, 10)), 2
            ),
            "optimistic_p90": round(
                float(np.percentile(final_values, 90)), 2
            ),
            "standard_deviation": round(
                float(np.std(final_values)), 2
            ),
            "probability_above_target_percent":
                probability_above_target
        },
        "yearly_results": yearly_results,
        "research_note": (
            "Results are stochastic model simulations, "
            "not guaranteed predictions or established "
            "causal effects."
        )
    }
