const PredictionService = require("../services/predictionService");
const HistoryService = require("../services/historyService");

/**
 * Controller for diabetes prediction endpoints
 */
class PredictionController {
  /**
   * POST /api/predict - Makes diabetes prediction for a patient
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async predictDiabetes(req, res) {
    try {
      const patientData = req.body;
      const userId = req.headers["x-user-id"] || "anonymous";
      const doctorId = req.user?.id; // Extract doctor_id from JWT token

      // Log request metadata
      console.log(`📊 Prediction request from user: ${userId}`);
      console.log(`👤 Patient age: ${patientData.age || "N/A"}`);
      console.log(`📏 Patient BMI: ${patientData.bmi || "N/A"}`);

      // Validate required data
      if (!PredictionService.validatePatientData(patientData)) {
        return res.status(400).json({
          success: false,
          error: "Missing required patient data",
          required_fields: [
            "age",
            "bmi",
            "systolic_bp",
            "diastolic_bp",
            "cholesterol_total",
            "hdl_cholesterol",
            "gender",
          ],
          received: Object.keys(patientData),
        });
      }

      // Make prediction
      const prediction = await PredictionService.predictDiabetes(patientData);

      console.log(patientData);
      console.log("Doctor :" + req.user);

      // Save prediction to history table
      try {
        // Validate patient_id is provided
        if (!patientData.patient_id) {
          console.warn("⚠️ Patient ID not provided, skipping history save");
        } else {
          await HistoryService.addHistory({
            patient_id: patientData.patient_id,
            doctor_id: doctorId || null,
            probability: prediction.diabetes_probability,
            risk_level: prediction.risk_level,
            hdl_cholesterol: patientData.hdl_cholesterol,
            ldl_cholesterol: patientData.ldl_cholesterol,
            cholesterol: patientData.cholesterol_total,
            bmi: patientData.bmi,
            age: patientData.age,
            diastolic_bp: patientData.diastolic_bp,
            diet_score: patientData.diet_score,
            smoking_status: patientData.smoking_status,
            heart_rate: patientData.heart_rate,
            sleep_hours: patientData.sleep_hours_per_day,
            screen_time: patientData.screen_time_hours_per_day,
            doctor_note: patientData.doctor_note || null,
          });
          console.log("✅ Prediction saved to history successfully");
        }
      } catch (historyError) {
        console.error("❌ Failed to save history:", historyError.message);
        // Continue with prediction response even if history save fails
      }

      // Success response
      res.status(200).json({
        success: true,
        data: prediction,
        message: "Diabetes risk prediction completed successfully",
        metadata: {
          user_id: userId,
          cholesterol: patientData.cholesterol_total,
          bmi: patientData.bmi,
          diastolic_bp: patientData.diastolic_bp,
          diet_score: patientData.diet_score,
          age: patientData.age,
          heart_rate: patientData.heart_rate,
          sleep_hours: patientData.sleep_hours_per_day,
          screen_time: patientData.screen_time_hours_per_day,
          processed_at: new Date().toISOString(),
          input_features: Object.keys(patientData).length,
        },
      });
    } catch (error) {
      console.error("❌ Prediction controller error:", error.message);

      // Handle different error types
      if (error.message.includes("No patient data")) {
        return res.status(400).json({
          success: false,
          error: "Invalid input",
          message: error.message,
          solution: "Please provide complete patient data",
        });
      }

      if (error.message.includes("Python execution failed")) {
        return res.status(500).json({
          success: false,
          error: "Model service unavailable",
          message: "Prediction model is temporarily unavailable",
          retry: true,
          retry_after: 5000,
        });
      }

      // Generic error
      res.status(500).json({
        success: false,
        error: "Prediction failed",
        message: error.message || "An unexpected error occurred",
      });
    }
  }

  /**
   * GET /api/predict/health - Health check for prediction service
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async healthCheck(req, res) {
    try {
      // Test Python service availability
      const testData = {
        age: 30,
        bmi: 25,
        systolic_bp: 120,
        diastolic_bp: 80,
        cholesterol_total: 180,
        hdl_cholesterol: 50,
        gender: "Male",
        ethnicity: "Caucasian",
        education_level: "Bachelor",
        income_level: "Medium",
        smoking_status: "Never",
        employment_status: "Employed",
        family_history_diabetes: 0,
        hypertension_history: 0,
        cardiovascular_history: 0,
        alcohol_consumption_per_week: 2,
        physical_activity_minutes_per_week: 150,
        diet_score: 7,
        sleep_hours_per_day: 7,
        screen_time_hours_per_day: 2,
        waist_to_hip_ratio: 0.85,
        heart_rate: 70,
        ldl_cholesterol: 110,
        triglycerides: 120,
      };

      const testPrediction = await PredictionService.predictDiabetes(testData);

      res.status(200).json({
        success: true,
        status: "healthy",
        service: "prediction-service",
        model: "LightGBM",
        test_prediction: {
          probability: testPrediction.diabetes_probability,
          risk_level: testPrediction.risk_level,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Health check failed:", error.message);
      res.status(503).json({
        success: false,
        status: "unhealthy",
        error: "Prediction service unavailable",
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }
}

module.exports = PredictionController;
