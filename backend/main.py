"""
IMH Screener API - FastAPI Backend
Exposes the Inelastic Markets Hypothesis multiplier calculations as REST endpoints.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json

from imh_multiplier import (
    StockData,
    IMHMultiplierEstimator,
    PortfolioMultiplierAnalyzer,
    generate_screener_data,
    calibrate_from_paper,
    theoretical_elasticity
)

app = FastAPI(
    title="IMH Screener API",
    description="Inelastic Markets Hypothesis Stock Screener - Based on Gabaix & Koijen (2021)",
    version="1.0.0"
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# Pydantic Models
# ─────────────────────────────────────────────
class StockInput(BaseModel):
    ticker: str
    institutional_ownership: float
    passive_ownership: float
    index_count: int
    free_float: float
    buyback_yield: float
    recent_index_addition: bool
    avg_daily_volume_pct: float
    share_count_change: float
    market_cap_billions: float
    dividend_yield: float = 0.02

class FlowImpactRequest(BaseModel):
    stock: StockInput
    flow_pct: float
    persistence: float = 1.0

class PortfolioRequest(BaseModel):
    stocks: List[StockInput]
    weights: Optional[List[float]] = None

class MarketFlowRequest(BaseModel):
    stocks: List[StockInput]
    weights: Optional[List[float]] = None
    market_flow_pct: float = 1.0
    correlation: float = 0.8

class WeightConfig(BaseModel):
    passive_weight: float = 0.30
    index_weight: float = 0.25
    float_weight: float = 0.15
    buyback_weight: float = 0.20
    liquidity_weight: float = 0.10

# ─────────────────────────────────────────────
# Helper Functions
# ─────────────────────────────────────────────
def to_stock_data(s: StockInput) -> StockData:
    return StockData(
        ticker=s.ticker,
        institutional_ownership=s.institutional_ownership,
        passive_ownership=s.passive_ownership,
        index_count=s.index_count,
        free_float=s.free_float,
        buyback_yield=s.buyback_yield,
        recent_index_addition=s.recent_index_addition,
        avg_daily_volume_pct=s.avg_daily_volume_pct,
        share_count_change=s.share_count_change,
        market_cap_billions=s.market_cap_billions,
        dividend_yield=s.dividend_yield
    )

# ─────────────────────────────────────────────
# API Endpoints
# ─────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "name": "IMH Screener API",
        "version": "1.0.0",
        "description": "Inelastic Markets Hypothesis Stock Screener",
        "paper": "Gabaix & Koijen (2021) - In Search of the Origins of Financial Fluctuations"
    }

@app.get("/api/calibration")
async def get_calibration():
    """Get calibration parameters from the original paper."""
    return calibrate_from_paper()

@app.post("/api/analyze/single")
async def analyze_single_stock(stock: StockInput, config: Optional[WeightConfig] = None):
    """
    Analyze a single stock and return its inelasticity metrics.
    """
    estimator = IMHMultiplierEstimator(
        **(config.model_dump() if config else {})
    )
    stock_data = to_stock_data(stock)

    score, components = estimator.compute_inelasticity_score(stock_data)
    multiplier = estimator.estimate_multiplier(stock_data)
    elasticity = estimator.estimate_elasticity(stock_data)

    # Map to Tier 2 scoring (0-9 scale)
    tier2_score = int(score * 9)

    return {
        "ticker": stock.ticker,
        "inelasticity_score": round(score, 4),
        "tier2_score": tier2_score,
        "multiplier": round(multiplier, 3),
        "elasticity": round(elasticity, 3),
        "components": {k: round(v, 4) for k, v in components.items()},
        "interpretation": {
            "score_percentile": f"{score*100:.1f}th percentile",
            "price_sensitivity": "High" if multiplier > 2 else "Medium" if multiplier > 1.2 else "Low",
            "flow_impact_rating": "A" if tier2_score >= 7 else "B" if tier2_score >= 5 else "C" if tier2_score >= 3 else "D"
        }
    }

@app.post("/api/analyze/flow-impact")
async def analyze_flow_impact(request: FlowImpactRequest):
    """
    Estimate the price impact of a flow into a stock.
    """
    estimator = IMHMultiplierEstimator()
    stock_data = to_stock_data(request.stock)

    impact = estimator.estimate_flow_impact(
        stock_data,
        request.flow_pct,
        request.persistence
    )

    return {
        "ticker": request.stock.ticker,
        "flow_analysis": impact
    }

@app.post("/api/analyze/portfolio")
async def analyze_portfolio(request: PortfolioRequest):
    """
    Analyze portfolio-level inelasticity characteristics.
    """
    analyzer = PortfolioMultiplierAnalyzer()
    stocks = [to_stock_data(s) for s in request.stocks]

    metrics = analyzer.analyze_portfolio(stocks, request.weights)

    return {
        "portfolio_metrics": metrics,
        "individual_stocks": [
            {
                "ticker": s.ticker,
                "multiplier": round(analyzer.estimator.estimate_multiplier(to_stock_data(s)), 3)
            }
            for s in request.stocks
        ]
    }

@app.post("/api/analyze/market-flow")
async def analyze_market_flow(request: MarketFlowRequest):
    """
    Simulate portfolio response to a market-wide flow.
    """
    analyzer = PortfolioMultiplierAnalyzer()
    stocks = [to_stock_data(s) for s in request.stocks]

    results = analyzer.simulate_market_flow(
        stocks,
        request.weights,
        request.market_flow_pct,
        request.correlation
    )

    return results

@app.post("/api/screener/generate")
async def generate_screener(stocks: List[StockInput]):
    """
    Generate screener-formatted data for the React UI.
    """
    stock_data_list = [to_stock_data(s) for s in stocks]
    return generate_screener_data(stock_data_list)

@app.post("/api/compare")
async def compare_stocks(stocks: List[StockInput]):
    """
    Compare multiple stocks and rank by inelasticity.
    """
    estimator = IMHMultiplierEstimator()
    stock_data_list = [to_stock_data(s) for s in stocks]

    comparison = estimator.compare_stocks(stock_data_list)
    return {
        "ranked_stocks": comparison,
        "summary": {
            "most_inelastic": comparison[0]["ticker"] if comparison else None,
            "least_inelastic": comparison[-1]["ticker"] if comparison else None,
            "avg_multiplier": sum(s["multiplier"] for s in comparison) / len(comparison) if comparison else 0
        }
    }

@app.get("/api/theoretical/elasticity")
async def calculate_theoretical_elasticity(
    theta: float = 0.875,
    kappa: float = 1.0,
    delta: float = 0.034
):
    """
    Calculate theoretical elasticity using equation (9) from the paper.
    ζ = 1 - θ + κδ
    """
    elasticity = theoretical_elasticity(theta, kappa, delta)
    multiplier = 1 / elasticity

    return {
        "parameters": {
            "theta": theta,
            "kappa": kappa,
            "delta": delta
        },
        "elasticity": round(elasticity, 4),
        "multiplier": round(multiplier, 4),
        "interpretation": f"A 1% flow causes a {multiplier:.2f}% price change"
    }

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "imh-screener-api"}
