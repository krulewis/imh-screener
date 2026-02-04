"""
Inelastic Markets Hypothesis - Stock-Level Multiplier Estimation
================================================================

Based on:
- Gabaix & Koijen (2021) "In Search of the Origins of Financial Fluctuations: 
  The Inelastic Markets Hypothesis" NBER Working Paper 28967
- Empirical micro-elasticity literature (Chang et al. 2014, Pavlova & Sikorskaya 2020)

Key Theoretical Framework:
-------------------------
From the paper:
- Macro multiplier M ≈ 5 (aggregate market level)
- Micro multiplier M ≈ 1 (individual stock level, from existing literature)
- Price elasticity ζ = 1/M

The relationship: p = f/ζ  where p is price change, f is flow as fraction of market cap

Stock-level elasticity formula from Proposition 2:
    ζ_i = 1 - θ_i + κ_i * δ
    
Where:
- θ_i = equity share of fund i (weighted by equity holdings)
- κ_i = sensitivity to expected return changes  
- δ = dividend-price ratio (~3.5%)

For individual stocks, we proxy inelasticity using:
1. Institutional ownership concentration (mandated holdings)
2. Passive ownership share (rigid mandates, κ ≈ 0)
3. Index membership (forced buying/selling)
4. Free float constraints (supply inelasticity)
5. Buyback activity (permanent demand inflows)
"""

import numpy as np
from dataclasses import dataclass
from typing import Optional, Dict, List, Tuple
import warnings


@dataclass
class StockData:
    """Container for stock-level data needed for multiplier estimation."""
    ticker: str
    institutional_ownership: float  # % of float owned by institutions (0-100)
    passive_ownership: float        # % of institutional that is passive (0-100)
    index_count: int                # Number of major indices the stock is in
    free_float: float              # % of shares available for trading (0-100)
    buyback_yield: float           # Annual buyback as % of market cap
    recent_index_addition: bool    # Added to major index in past 5 years
    avg_daily_volume_pct: float    # Average daily volume as % of market cap
    share_count_change: float      # 3-year change in shares outstanding (%)
    market_cap_billions: float     # Market cap in billions USD
    dividend_yield: float = 0.02   # Dividend yield (default 2%)
    

class IMHMultiplierEstimator:
    """
    Estimates stock-level price impact multiplier based on the Inelastic Markets Hypothesis.
    
    The estimator combines theoretical foundations from Gabaix & Koijen (2021) with
    empirical proxies for institutional rigidity and supply constraints.
    
    Key calibration parameters from the paper:
    - Macro elasticity ζ ≈ 0.2 (implying M ≈ 5)
    - Equity-weighted equity share θ ≈ 87.5%
    - Sensitivity to risk premium κ ≈ 1
    - Dividend-price ratio δ ≈ 3.4%
    """
    
    # Calibration constants from the paper
    MACRO_ELASTICITY = 0.2          # ζ from Table 2
    MACRO_MULTIPLIER = 5.0          # M = 1/ζ
    AVG_EQUITY_SHARE = 0.875        # θ from calibration
    KAPPA = 1.0                     # κ from calibration  
    DELTA = 0.034                   # Average D/P ratio
    
    # Micro elasticity baseline from literature (Table 1)
    MICRO_ELASTICITY_BASE = 1.0     # From Chang et al., Pavlova & Sikorskaya
    
    def __init__(
        self,
        passive_weight: float = 0.30,
        index_weight: float = 0.25,
        float_weight: float = 0.15,
        buyback_weight: float = 0.20,
        liquidity_weight: float = 0.10,
    ):
        """
        Initialize with component weights for the inelasticity score.
        
        Weights should sum to 1.0 and reflect relative importance of each
        inelasticity proxy based on empirical evidence.
        """
        weights = [passive_weight, index_weight, float_weight, 
                   buyback_weight, liquidity_weight]
        if not np.isclose(sum(weights), 1.0):
            warnings.warn(f"Weights sum to {sum(weights)}, normalizing to 1.0")
            total = sum(weights)
            passive_weight /= total
            index_weight /= total
            float_weight /= total
            buyback_weight /= total
            liquidity_weight /= total
            
        self.w_passive = passive_weight
        self.w_index = index_weight
        self.w_float = float_weight
        self.w_buyback = buyback_weight
        self.w_liquidity = liquidity_weight
        
    def _compute_passive_score(self, stock: StockData) -> float:
        """
        Score based on passive ownership share.
        
        Higher passive ownership → more rigid mandates → lower elasticity.
        
        From the paper: "Many funds appear to have fairly tight mandates"
        and target date funds have κ = 0 (Section 2.2).
        
        Passive funds MUST hold stocks at index weights, creating inelastic demand.
        """
        # Effective passive % = institutional × passive share
        effective_passive = (stock.institutional_ownership / 100) * (stock.passive_ownership / 100)
        
        # Score from 0-1, with inflection point at 30% effective passive
        # Above 40% effective passive → near maximum score
        return min(1.0, effective_passive / 0.40)
    
    def _compute_index_score(self, stock: StockData) -> float:
        """
        Score based on index membership.
        
        Multi-index inclusion creates compound inelasticity:
        - Each index has mandated funds that must hold the stock
        - Cross-index stocks face flows from multiple directions
        
        From Table 1: "Index inclusion" methodology shows multiplier of 0.7-2.5
        """
        # Base score for index membership
        if stock.index_count == 0:
            base_score = 0.0
        elif stock.index_count == 1:
            base_score = 0.4
        elif stock.index_count == 2:
            base_score = 0.7
        else:
            base_score = 0.9  # 3+ major indices
            
        # Bonus for recent addition (captures "forced buying" period)
        if stock.recent_index_addition:
            base_score = min(1.0, base_score + 0.15)
            
        return base_score
    
    def _compute_float_score(self, stock: StockData) -> float:
        """
        Score based on free float constraints.
        
        Lower free float → supply inelasticity → higher price impact.
        
        This captures the supply side of the elasticity equation.
        Stocks with insider/strategic holdings have constrained tradeable supply.
        """
        # Invert free float: lower float = higher score
        # Score increases as float decreases below 90%
        constrained_pct = (100 - stock.free_float) / 100
        
        # Non-linear scaling: bigger impact at higher constraint levels
        return min(1.0, constrained_pct * 2)
    
    def _compute_buyback_score(self, stock: StockData) -> float:
        """
        Score based on share buyback activity.
        
        From the paper (Section 6.2 and Proposition 7):
        "Buybacks can increase the aggregate market value"
        
        Buybacks act as permanent inflows, leveraging the multiplier effect.
        A 1% buyback yield compounds the inelasticity effect.
        
        The paper estimates buybacks have ~2x multiplier effect due to:
        - Higher MPC out of dividends vs capital gains (μ_D > μ_G)
        - Permanent reduction in share supply
        """
        # Adjust for dilution: net buybacks matter
        net_buyback = stock.buyback_yield - max(0, stock.share_count_change)
        
        # Score from 0-1, calibrated so 3%+ net buyback = max score
        return max(0, min(1.0, net_buyback / 3.0))
    
    def _compute_liquidity_score(self, stock: StockData) -> float:
        """
        Score based on trading liquidity (inverse relationship).
        
        From Section 2.3: "Flows between sectors are small"
        Lower liquidity → harder to arbitrage → higher price impact.
        
        However, very illiquid stocks have different dynamics,
        so we want moderate-to-high liquidity with some constraints.
        """
        # Daily turnover as % of market cap
        # Lower turnover among liquid stocks = more inelastic
        
        # For mega-caps, typical daily volume is 0.3-1% of market cap
        # Lower is more inelastic (harder to move large positions)
        
        if stock.avg_daily_volume_pct < 0.1:
            # Too illiquid - different dynamics
            return 0.5
        elif stock.avg_daily_volume_pct < 0.3:
            # Sweet spot: liquid enough but not too active
            return 0.8
        elif stock.avg_daily_volume_pct < 0.5:
            return 0.6
        elif stock.avg_daily_volume_pct < 1.0:
            return 0.4
        else:
            # Very high turnover - more elastic
            return 0.2
    
    def compute_inelasticity_score(self, stock: StockData) -> Tuple[float, Dict[str, float]]:
        """
        Compute composite inelasticity score (0-1 scale).
        
        Returns:
            Tuple of (composite_score, component_scores_dict)
        """
        components = {
            'passive': self._compute_passive_score(stock) * self.w_passive,
            'index': self._compute_index_score(stock) * self.w_index,
            'float': self._compute_float_score(stock) * self.w_float,
            'buyback': self._compute_buyback_score(stock) * self.w_buyback,
            'liquidity': self._compute_liquidity_score(stock) * self.w_liquidity,
        }
        
        composite = sum(components.values())
        return composite, components
    
    def estimate_elasticity(self, stock: StockData) -> float:
        """
        Estimate stock-level demand elasticity ζ.
        
        Theory from equation (4):
            ζ_i = 1 - θ_i + κ_i * δ
        
        We can't observe θ_i and κ_i directly for individual stocks,
        so we interpolate between:
        - Micro baseline (ζ ≈ 1) for typical stocks
        - Lower elasticity for high-inelasticity stocks
        
        The inelasticity score modulates how far below the baseline we go.
        """
        score, _ = self.compute_inelasticity_score(stock)
        
        # Interpolate between micro baseline and lower elasticity
        # High inelasticity score → lower elasticity (higher multiplier)
        
        # Bounds: ζ ∈ [0.4, 1.5]
        # - 0.4 is aggressive (M = 2.5) for most inelastic stocks
        # - 1.5 is for highly elastic stocks (M = 0.67)
        
        # At score = 0: ζ = 1.5 (elastic)
        # At score = 1: ζ = 0.4 (inelastic)
        
        elasticity = 1.5 - (1.1 * score)
        
        return max(0.4, min(1.5, elasticity))
    
    def estimate_multiplier(self, stock: StockData) -> float:
        """
        Estimate stock-level price impact multiplier M.
        
        M = 1/ζ
        
        This represents: if a flow equal to X% of market cap enters the stock,
        the price is expected to change by M * X%.
        
        From Table 1, micro multipliers in literature range from 0.7 to 2.5.
        Our estimates will fall in a similar range.
        """
        elasticity = self.estimate_elasticity(stock)
        return 1.0 / elasticity
    
    def estimate_flow_impact(
        self, 
        stock: StockData, 
        flow_pct: float,
        persistence: float = 1.0
    ) -> Dict[str, float]:
        """
        Estimate price impact of a flow.
        
        Args:
            stock: Stock data
            flow_pct: Flow as % of market cap (positive = inflow)
            persistence: Mean-reversion parameter (1.0 = permanent, 0 = fully temporary)
            
        Returns:
            Dict with price impact estimates
            
        Theory from equation (24):
            p = f / (ζ + κ * φ_f)
            
        Where φ_f is the mean-reversion rate of flows.
        """
        elasticity = self.estimate_elasticity(stock)
        multiplier = 1.0 / elasticity
        
        # Adjust for flow persistence (equation 24)
        # If flows mean-revert, effective elasticity is higher
        effective_elasticity = elasticity + self.KAPPA * (1 - persistence) * 0.04
        effective_multiplier = 1.0 / effective_elasticity
        
        # Price impact
        immediate_impact = flow_pct * effective_multiplier
        
        # Expected return impact (equation 22)
        # Higher prices → lower expected returns
        delta = stock.dividend_yield + self.DELTA  # Use stock-specific if available
        return_impact = -delta * immediate_impact
        
        return {
            'elasticity': elasticity,
            'multiplier': multiplier,
            'flow_pct': flow_pct,
            'price_impact_pct': immediate_impact,
            'expected_return_change_pct': return_impact,
            'dollar_impact_per_billion_flow': immediate_impact * stock.market_cap_billions * 10,  # $ millions
        }
    
    def compare_stocks(self, stocks: List[StockData]) -> List[Dict]:
        """
        Compare inelasticity characteristics across multiple stocks.
        
        Returns sorted list from most to least inelastic.
        """
        results = []
        for stock in stocks:
            score, components = self.compute_inelasticity_score(stock)
            multiplier = self.estimate_multiplier(stock)
            
            results.append({
                'ticker': stock.ticker,
                'inelasticity_score': score,
                'multiplier': multiplier,
                'elasticity': 1/multiplier,
                'components': components,
                'market_cap_B': stock.market_cap_billions,
            })
        
        # Sort by inelasticity score descending
        results.sort(key=lambda x: x['inelasticity_score'], reverse=True)
        return results


def theoretical_elasticity(
    theta: float,
    kappa: float,
    delta: float = 0.034
) -> float:
    """
    Compute theoretical elasticity from equation (9).
    
    ζ = 1 - θ + κδ
    
    Args:
        theta: Equity share of the representative mixed fund (0-1)
        kappa: Sensitivity to expected return changes
        delta: Dividend-price ratio
        
    Returns:
        Demand elasticity ζ
    """
    return 1 - theta + kappa * delta


def calibrate_from_paper() -> Dict[str, float]:
    """
    Return calibrated parameters from Table 5 and Table 6 of the paper.
    """
    return {
        # Table 5 parameters
        'growth_rate_g': 0.02,
        'std_dividend_growth': 0.05,
        'equity_share_theta': 0.875,
        'sensitivity_kappa': 1.0,
        'mean_reversion_phi': 0.04,
        'std_flow_innovation': 0.028,
        'risk_aversion_gamma': 2.0,
        
        # Table 6 derived quantities
        'macro_elasticity': 0.16,
        'macro_elasticity_with_reversion': 0.20,
        'effective_discount_rate_rho': 0.16,
        'risk_free_rate': 0.01,
        'avg_equity_premium': 0.044,
        'avg_dividend_price_ratio': 0.034,
        'std_returns': 0.15,
        'flow_share_of_variance': 0.89,
        'fundamental_share_of_variance': 0.11,
        'price_to_flow_slope': 5.0,
        'premium_to_flow_slope': -0.37,
    }


class PortfolioMultiplierAnalyzer:
    """
    Analyze inelasticity characteristics at the portfolio level.
    
    This integrates with the IMH Screener tool to provide:
    1. Portfolio-weighted multiplier estimates
    2. Concentration risk analysis
    3. Flow impact simulations
    """
    
    def __init__(self, estimator: Optional[IMHMultiplierEstimator] = None):
        self.estimator = estimator or IMHMultiplierEstimator()
        
    def analyze_portfolio(
        self, 
        stocks: List[StockData],
        weights: Optional[List[float]] = None
    ) -> Dict:
        """
        Analyze portfolio-level inelasticity characteristics.
        
        Args:
            stocks: List of portfolio stocks
            weights: Optional weights (defaults to equal weight)
            
        Returns:
            Portfolio-level metrics
        """
        n = len(stocks)
        if weights is None:
            weights = [1.0 / n] * n
            
        # Validate weights
        weights = np.array(weights)
        weights = weights / weights.sum()  # Normalize
        
        # Compute stock-level metrics
        scores = []
        multipliers = []
        elasticities = []
        market_caps = []
        
        for stock in stocks:
            score, _ = self.estimator.compute_inelasticity_score(stock)
            mult = self.estimator.estimate_multiplier(stock)
            scores.append(score)
            multipliers.append(mult)
            elasticities.append(1/mult)
            market_caps.append(stock.market_cap_billions)
        
        scores = np.array(scores)
        multipliers = np.array(multipliers)
        elasticities = np.array(elasticities)
        market_caps = np.array(market_caps)
        
        # Portfolio-weighted metrics
        weighted_score = np.dot(weights, scores)
        weighted_multiplier = np.dot(weights, multipliers)
        weighted_elasticity = np.dot(weights, elasticities)
        
        # Concentration analysis
        hhi = np.sum(weights ** 2)  # Herfindahl-Hirschman Index
        effective_n = 1 / hhi  # Effective number of stocks
        
        # Market cap weighted multiplier (closer to macro behavior)
        cap_weights = market_caps / market_caps.sum()
        cap_weighted_multiplier = np.dot(cap_weights, multipliers)
        
        return {
            'n_stocks': n,
            'avg_inelasticity_score': weighted_score,
            'avg_multiplier': weighted_multiplier,
            'avg_elasticity': weighted_elasticity,
            'cap_weighted_multiplier': cap_weighted_multiplier,
            'hhi': hhi,
            'effective_n': effective_n,
            'score_std': np.std(scores),
            'multiplier_range': (multipliers.min(), multipliers.max()),
            'total_market_cap_B': market_caps.sum(),
        }
    
    def simulate_market_flow(
        self,
        stocks: List[StockData],
        weights: Optional[List[float]] = None,
        market_flow_pct: float = 1.0,
        correlation: float = 0.8
    ) -> Dict:
        """
        Simulate portfolio response to a market-wide flow.
        
        From the paper: at the macro level, M ≈ 5. But portfolio-level response
        depends on how correlated stock-level flows are and the individual
        stock multipliers.
        
        Args:
            stocks: Portfolio stocks
            weights: Portfolio weights
            market_flow_pct: Market-wide flow as % of market cap
            correlation: Correlation of individual stock flows with market flow
            
        Returns:
            Simulation results
        """
        n = len(stocks)
        if weights is None:
            weights = np.array([1.0 / n] * n)
        weights = np.array(weights) / np.array(weights).sum()
        
        # Each stock receives a flow correlated with market flow
        # Individual flow = correlation * market_flow + idiosyncratic
        
        stock_impacts = []
        for i, stock in enumerate(stocks):
            mult = self.estimator.estimate_multiplier(stock)
            
            # Stock-level flow (assuming same as market * correlation)
            stock_flow = market_flow_pct * correlation
            
            # Stock-level price impact
            price_impact = stock_flow * mult
            stock_impacts.append({
                'ticker': stock.ticker,
                'weight': weights[i],
                'multiplier': mult,
                'flow_pct': stock_flow,
                'price_impact_pct': price_impact,
            })
        
        # Portfolio-level impact
        portfolio_impact = sum(
            s['weight'] * s['price_impact_pct'] for s in stock_impacts
        )
        
        # Compare to macro prediction
        macro_prediction = market_flow_pct * 5.0  # M ≈ 5 at macro level
        
        return {
            'market_flow_pct': market_flow_pct,
            'correlation': correlation,
            'portfolio_impact_pct': portfolio_impact,
            'macro_prediction_pct': macro_prediction,
            'capture_ratio': portfolio_impact / macro_prediction if macro_prediction > 0 else 0,
            'stock_impacts': stock_impacts,
        }


def generate_screener_data(stocks: List[StockData]) -> List[Dict]:
    """
    Generate data formatted for the IMH Screener React component.
    
    This bridges the Python analysis with the React UI.
    """
    estimator = IMHMultiplierEstimator()
    
    screener_data = []
    for stock in stocks:
        score, components = estimator.compute_inelasticity_score(stock)
        multiplier = estimator.estimate_multiplier(stock)
        
        # Map to screener's Tier 2 scoring system (0-9 scale)
        tier2_score = int(score * 9)
        
        screener_data.append({
            'ticker': stock.ticker,
            'instOwn': stock.institutional_ownership,
            'passiveOwn': stock.passive_ownership,
            'indexCount': stock.index_count,
            'freeFloat': stock.free_float,
            'buybackYield': stock.buyback_yield,
            'indexAdded': stock.recent_index_addition,
            'shareCountTrend': stock.share_count_change,
            'marketCapB': stock.market_cap_billions,
            # Computed fields
            'inelasticityScore': round(score, 3),
            'tier2Score': tier2_score,
            'multiplier': round(multiplier, 2),
            'elasticity': round(1/multiplier, 2),
            'components': {k: round(v, 3) for k, v in components.items()},
        })
    
    return screener_data


# Example usage and demonstration
if __name__ == "__main__":
    # Create sample stocks based on the screener data
    sample_stocks = [
        StockData(
            ticker="NVDA",
            institutional_ownership=72.1,
            passive_ownership=80.0,  # High passive (index funds)
            index_count=2,  # SP500, NDX100
            free_float=83,
            buyback_yield=1.2,
            recent_index_addition=False,
            avg_daily_volume_pct=0.8,
            share_count_change=-8.2,  # Strong buybacks
            market_cap_billions=3400,
        ),
        StockData(
            ticker="AAPL",
            institutional_ownership=78.5,
            passive_ownership=78.0,
            index_count=2,
            free_float=99,
            buyback_yield=3.1,
            recent_index_addition=False,
            avg_daily_volume_pct=0.4,
            share_count_change=-3.8,
            market_cap_billions=3500,
        ),
        StockData(
            ticker="TSLA",
            institutional_ownership=52.3,
            passive_ownership=80.0,
            index_count=2,
            free_float=79,
            buyback_yield=0.0,
            recent_index_addition=True,  # Added to SP500 in 2020
            avg_daily_volume_pct=1.5,  # High turnover
            share_count_change=1.5,  # Slight dilution
            market_cap_billions=800,
        ),
        StockData(
            ticker="BRK.B",
            institutional_ownership=45.0,  # Lower institutional
            passive_ownership=90.0,
            index_count=1,  # SP500 only
            free_float=75,
            buyback_yield=2.0,
            recent_index_addition=False,
            avg_daily_volume_pct=0.2,
            share_count_change=-4.5,
            market_cap_billions=900,
        ),
    ]
    
    # Initialize estimator
    estimator = IMHMultiplierEstimator()
    
    print("=" * 70)
    print("IMH Stock-Level Multiplier Estimates")
    print("=" * 70)
    print()
    
    # Compare all stocks
    comparison = estimator.compare_stocks(sample_stocks)
    
    print(f"{'Ticker':<8} {'Score':<8} {'Mult':<8} {'Elast':<8} {'MktCap($B)':<12}")
    print("-" * 44)
    for r in comparison:
        print(f"{r['ticker']:<8} {r['inelasticity_score']:.3f}    {r['multiplier']:.2f}     "
              f"{r['elasticity']:.2f}     {r['market_cap_B']:.0f}")
    
    print()
    print("-" * 70)
    print("Detailed Analysis: NVDA")
    print("-" * 70)
    
    nvda = sample_stocks[0]
    score, components = estimator.compute_inelasticity_score(nvda)
    
    print(f"\nInelasticity Score: {score:.3f}")
    print("\nComponent Breakdown:")
    for name, value in components.items():
        print(f"  {name:12}: {value:.3f}")
    
    # Flow impact analysis
    print("\n" + "-" * 70)
    print("Flow Impact Analysis: $10B Inflow to NVDA")
    print("-" * 70)
    
    flow_pct = 10 / nvda.market_cap_billions * 100  # $10B as % of market cap
    impact = estimator.estimate_flow_impact(nvda, flow_pct)
    
    print(f"\nFlow: ${10}B (= {flow_pct:.3f}% of market cap)")
    print(f"Estimated Multiplier: {impact['multiplier']:.2f}")
    print(f"Expected Price Impact: {impact['price_impact_pct']:.3f}%")
    print(f"Expected Return Change: {impact['expected_return_change_pct']:.4f}%")
    
    print("\n" + "=" * 70)
    print("Calibration Parameters from Gabaix & Koijen (2021)")
    print("=" * 70)
    
    params = calibrate_from_paper()
    for k, v in params.items():
        print(f"  {k:35}: {v}")
    
    # Portfolio-level analysis
    print("\n" + "=" * 70)
    print("Portfolio-Level Analysis (Equal Weighted)")
    print("=" * 70)
    
    analyzer = PortfolioMultiplierAnalyzer(estimator)
    portfolio_metrics = analyzer.analyze_portfolio(sample_stocks)
    
    print(f"\nNumber of stocks: {portfolio_metrics['n_stocks']}")
    print(f"Average Inelasticity Score: {portfolio_metrics['avg_inelasticity_score']:.3f}")
    print(f"Average Multiplier: {portfolio_metrics['avg_multiplier']:.2f}")
    print(f"Cap-Weighted Multiplier: {portfolio_metrics['cap_weighted_multiplier']:.2f}")
    print(f"Multiplier Range: {portfolio_metrics['multiplier_range'][0]:.2f} - {portfolio_metrics['multiplier_range'][1]:.2f}")
    print(f"Effective Diversification: {portfolio_metrics['effective_n']:.1f} stocks")
    
    # Market flow simulation
    print("\n" + "-" * 70)
    print("Market Flow Simulation: 1% Market-Wide Inflow")
    print("-" * 70)
    
    sim_results = analyzer.simulate_market_flow(sample_stocks, market_flow_pct=1.0)
    
    print(f"\nMarket Flow: {sim_results['market_flow_pct']}%")
    print(f"Portfolio Impact: {sim_results['portfolio_impact_pct']:.2f}%")
    print(f"Macro Prediction (M=5): {sim_results['macro_prediction_pct']:.2f}%")
    print(f"Capture Ratio: {sim_results['capture_ratio']:.1%}")
    
    print("\nStock-Level Impacts:")
    for s in sim_results['stock_impacts']:
        print(f"  {s['ticker']}: {s['price_impact_pct']:.2f}% (M={s['multiplier']:.2f})")
    
    # Generate screener-compatible data
    print("\n" + "=" * 70)
    print("Screener Export Data (for React UI)")
    print("=" * 70)
    
    screener_export = generate_screener_data(sample_stocks)
    for item in screener_export:
        print(f"\n{item['ticker']}:")
        print(f"  Tier 2 Score: {item['tier2Score']}/9")
        print(f"  Multiplier: {item['multiplier']}")
        print(f"  Components: {item['components']}")
