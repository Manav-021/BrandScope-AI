# BrandScope AI — CatBoost CTR v5 integration

LINK:www.brandscopeai.co.in




This project preserves the existing Next.js UI, Express authentication/API,
MongoDB data/history, brand consistency analyzer, insights, and PDF features.
Only the CTR execution path was replaced.

## Integration status

- The old JavaScript CTR heuristic was removed. There is no old-model fallback.
- `POST /api/ctr/recommend` remains authenticated and keeps the existing request,
  response, and MongoDB history workflow.
- The Express route now calls the internal FastAPI service in `ctr-service/`.
- The supplied CatBoost v5 code and bundle are included.
- The frontend now identifies the active CTR engine as CatBoost v5.
- Docker configuration is included for the frontend, API, CTR service, and MongoDB.

### Model artifact status

The original `CTR_v5.zip` omitted the CatBoost file referenced by its bundle. The
separately supplied `ctr_v5_serving.cbm` is now included at
`ctr-service/models/ctr_v5_serving.cbm` and was verified with real inference.

The supplied files were internally inconsistent in two additional ways that were
corrected during integration: the API imported a nonexistent `ctr_module_v5`
filename, and the bundle expects a `day_of_week` feature that was not populated by
the supplied serving code. There is no old CTR fallback.

## Architecture

- Frontend: Next.js 14 on port 3000
- Main API: Express on port 5001
- CTR model API: FastAPI on port 8000
- Database: MongoDB

Browser -> Express `/api/ctr/recommend` -> FastAPI `/recommend` -> CatBoost v5.
Express retains authentication and saves successful CTR analyses to MongoDB.

## Local setup

Requirements: Node.js 18+, Python 3.11, and MongoDB.

1. Copy `.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`,
   `FRONTEND_URL`, `CTR_MODEL_URL`, and optionally `CTR_MODEL_API_KEY`.
2. Create `.env.local` in the project root with
   `NEXT_PUBLIC_API_URL=http://localhost:5001/api`.
3. Install frontend dependencies with `npm ci` in the project root.
4. Install API dependencies with `npm ci` in `server/`.
5. Create a Python virtual environment in `ctr-service/` and install
   `requirements.txt`.
6. Start MongoDB, then run:
   - CTR service: `uvicorn api:app --host 0.0.0.0 --port 8000`
   - API: `npm start` from `server/`
   - Frontend: `npm run build && npm start` from the project root

## Docker deployment

Create a root `.env` with at least a strong `JWT_SECRET`. Set
`NEXT_PUBLIC_API_URL` to the browser-reachable backend URL when deploying off
localhost. Then run `docker compose up --build`.

The optional `CTR_MODEL_API_KEY` value must be identical for the backend and CTR
service; Docker Compose supplies it to both. No real credentials are included.

## API compatibility

Existing frontend payload:

```json
{
  "customer_segment": "travel",
  "campaign_goal": "market_expansion",
  "daily_budget_inr": 20000
}
```

Successful responses still contain `success`, `input`, `platforms`, and
`best_overall`. They additionally contain `model_version: "CatBoost v5"`.

## Changed files

- Replaced `server/services/ctrRecommender.js` with the FastAPI model call in
  `server/routes/ctr.js`.
- Added `ctr-service/` with the supplied v5 model code/bundle, corrected API,
  dependency list, and container definition.
- Updated CTR UI model labels in `app/ctr-analysis/page.jsx`.
- Added Docker deployment files, ignore rules, and CTR environment variables.

## Final test status

The Next.js production build, JavaScript/Python syntax checks, dependency installs,
real CatBoost v5 inference, FastAPI HTTP/auth/validation checks, Express-to-FastAPI
integration, secret scan, and preservation checks passed. See `TEST_RESULTS.md`.

Docker Compose YAML was validated, but containers were not built because Docker was
unavailable in the test environment. Full browser/database testing remains pending.



