# Diabetes Backend

Backend API for doctor authentication, patient management, prediction history, and ML-based diabetes risk prediction.

## Tech Stack

- Node.js + Express
- MySQL + Sequelize ORM
- JWT authentication
- Python inference script (`predict.py`) with LightGBM artifacts (`lgb_model.pkl`, `preprocessor.pkl`)

## Project Structure

```text
.
├── config/
├── controllers/
├── middlewares/
├── models/
├── routes/
├── services/
├── predict.py
├── lgb_model.pkl
├── preprocessor.pkl
├── server.js
└── API_ENDPOINTS_DOCUMENTATION.md
```

## Prerequisites

- Node.js (v18+ recommended)
- Python (3.9+ recommended)
- MySQL server

## Setup

1. Install Node dependencies:

```bash
npm install
```

2. Install Python dependencies used by `predict.py`:

```bash
pip install joblib pandas numpy lightgbm scikit-learn
```

3. Create a `.env` file in the project root:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=diabetes_db
DB_DIALECT=mysql

JWT_SECRET=your_jwt_secret
```

> On startup, the app checks whether `DB_NAME` exists and creates it if needed.

## Run the Server

```bash
node server.js
```

Server starts at:

```text
http://localhost:{PORT}
```

## Base API Routes

- `/api/doctor`
- `/api/prediction`
- `/api/patient`
- `/api/history`

## Common Auth Pattern

Protected routes require:

```http
Authorization: Bearer <JWT_TOKEN>
```

## Main Endpoints (Quick Reference)

### Doctor (`/api/doctor`)

- `POST /signup`
- `POST /login`
- `GET /profile` (protected)
- `GET /dashboard-stats` (protected)
- `PUT /update` (protected)
- `PUT /update-password` (protected)

### Prediction (`/api/prediction`)

- `POST /create` (protected)
- `GET /health`
- `GET /guidelines`

### Patient (`/api/patient`)

- `POST /add`
- `PUT /update/:id`
- `DELETE /delete/:id`
- `GET /all`
- `GET /:id`

### History (`/api/history`) (all protected)

- `POST /add`
- `PUT /update/:id`
- `DELETE /delete/:id`
- `GET /latest`
- `GET /all`
- `GET /:id`

## Documentation

Detailed API docs are available in:

- `API_ENDPOINTS_DOCUMENTATION.md`
- `PATIENT_API_DOCUMENTATION.md`
- `HISTORY_API_DOCUMENTATION.md`

## Notes

- Prediction requests are processed by spawning Python from Node (`services/predictionService.js`).
- Ensure Python is available in your system PATH as `python`.
- Model files (`lgb_model.pkl`, `preprocessor.pkl`) must remain in the project root.
