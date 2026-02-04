# IMH Screener

**Inelastic Markets Hypothesis Portfolio Screening Tool**

A full-stack application implementing the Inelastic Markets Hypothesis (Gabaix & Koijen, 2021) for stock screening and portfolio analysis.

## 🎯 Features

- **Portfolio Management**: Equal-weight 40-stock portfolio with US and International holdings
- **IMH Analysis**: Stock-level multiplier estimation based on inelasticity factors
- **Rebalance Calculator**: Live drift tracking with Finnhub price integration
- **Circuit Breaker System**: P/E-based risk management with automated action triggers
- **Tier 1/Tier 2 Screening**: Rules-based stock selection using institutional ownership, passive flows, and buyback metrics

## 📊 Theory

Based on the paper "In Search of the Origins of Financial Fluctuations: The Inelastic Markets Hypothesis" (Gabaix & Koijen, NBER 2021), this tool estimates how flows into stocks create amplified price movements.

Key concepts:
- **Multiplier (M)**: A 1% flow causes M% price change (macro M ≈ 5)
- **Elasticity (ζ)**: Inverse of multiplier; lower = more inelastic
- **Inelasticity Score**: Composite metric based on passive ownership, index membership, buybacks, and float constraints

## 🚀 Quick Start

### Backend (Python/FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend (React/Vite)

```bash
cd frontend
npm install
npm run dev
```

## 📁 Project Structure

```
imh-screener/
├── backend/
│   ├── main.py              # FastAPI endpoints
│   ├── imh_multiplier.py    # Core IMH calculations
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main React application
│   │   └── main.jsx         # Entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/calibration` | GET | Get paper calibration parameters |
| `/api/analyze/single` | POST | Analyze single stock |
| `/api/analyze/portfolio` | POST | Portfolio-level analysis |
| `/api/analyze/flow-impact` | POST | Simulate flow price impact |
| `/api/compare` | POST | Compare multiple stocks |

## 📈 Screening Criteria

### Tier 1 (Pass/Fail)
- Institutional ownership > 70%
- Average daily volume > $100M
- Share count change ≤ +2% (3yr)
- Excludes: Energy, Materials sectors; Chinese ADRs

### Tier 2 (0-9 Score)
- +3: Multi-index inclusion (S&P 500 + NASDAQ 100)
- +2: Passive ownership > 50%
- +2: Buyback yield ≥ 2%
- +1: Free float < 80%
- +1: Recent index addition

## 🔑 Data Sources

- **Live Prices**: Finnhub API (free tier available)
- **Stock Data**: Pre-loaded universe of 40+ stocks

## 📚 References

1. Gabaix, X., & Koijen, R. S. (2021). In Search of the Origins of Financial Fluctuations: The Inelastic Markets Hypothesis. *NBER Working Paper 28967*.

2. Chang, Y. C., Hong, H., & Liskovich, I. (2014). Regression discontinuity and the price effects of stock market indexing. *Review of Financial Studies*.

## 📄 License

MIT License - See LICENSE file for details.
