# IMH Screener

Inelastic Markets Hypothesis Portfolio Screening Tool based on Gabaix & Koijen (2021).

## Features
- Portfolio Management with 40-stock equal-weight allocation
- - IMH Analysis with stock-level multiplier estimation
  - - Rebalance Calculator with live price tracking
    - - Circuit Breaker System for P/E-based risk management
     
      - ## Quick Start
     
      - ### Backend
      - ```
        cd backend
        pip install -r requirements.txt
        uvicorn main:app --reload
        ```

        ### Frontend
        ```
        cd frontend
        npm install
        npm run dev
        ```

        ## Reference
        Gabaix & Koijen (2021) - NBER Working Paper 28967
