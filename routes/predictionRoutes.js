const express = require("express");
const PredictionController = require("../controllers/predictionController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

/**
 * Diabetes Prediction API Routes
 * Base path: /api
 */

// Prediction endpoint - POST /api/predict
router.post(
  "/create",
  // Input validation middleware (optional)
  (req, res, next) => {
    const maxFields = 50; // Prevent huge payloads
    if (Object.keys(req.body).length > maxFields) {
      return res.status(413).json({
        error: "Payload too large",
        max_fields: maxFields,
        received: Object.keys(req.body).length,
      });
    }
    next();
  },
  authMiddleware,
  PredictionController.predictDiabetes.bind(PredictionController)
);

// Health check for prediction service - GET /api/predict/health
router.get(
  "/health",
  PredictionController.healthCheck.bind(PredictionController)
);

// Example: Get prediction guidelines - GET /api/predict/guidelines
router.get("/guidelines", (req, res) => {
  res.json({
    success: true,
    required_fields: [
      { name: "age", type: "number", required: true },
      { name: "bmi", type: "number", required: true },
      { name: "systolic_bp", type: "number", required: true },
      { name: "diastolic_bp", type: "number", required: true },
      { name: "cholesterol_total", type: "number", required: true },
      { name: "hdl_cholesterol", type: "number", required: true },
      {
        name: "gender",
        type: "string",
        required: true,
        example: "Male/Female",
      },
      { name: "ethnicity", type: "string", required: false },
      {
        name: "family_history_diabetes",
        type: "number",
        required: false,
        example: "0 or 1",
      },
      {
        name: "hypertension_history",
        type: "number",
        required: false,
        example: "0 or 1",
      },
    ],
    risk_levels: {
      Low: "Less than 20% probability",
      "Low-Moderate": "20-40% probability",
      Moderate: "40-70% probability",
      High: "More than 70% probability",
    },
    example_request: {
      age: 50,
      bmi: 28.5,
      gender: "Male",
      systolic_bp: 135,
      diastolic_bp: 88,
    },
  });
});

module.exports = router;
