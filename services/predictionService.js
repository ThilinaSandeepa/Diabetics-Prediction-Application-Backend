const { spawn } = require("child_process");
const path = require("path");

// Correct absolute path to predict.py in project root
const pythonScriptPath = path.join(__dirname, "..", "predict.py");
const projectRoot = path.join(__dirname, "..", "..");

/**
 * Service to handle all Python model predictions
 */
class PredictionService {
  static async predictDiabetes(patientData) {
    return new Promise((resolve, reject) => {
      if (!patientData || Object.keys(patientData).length === 0) {
        return reject(new Error("No patient data provided"));
      }

      console.log(
        "🔄 Processing prediction for patient data:",
        patientData.age || "unknown age"
      );
      console.log("Spawning Python script at:", pythonScriptPath);
      console.log("Current working directory set to:", projectRoot);

      // Spawn Python with better Windows support and correct cwd
      const pythonProcess = spawn(`python "${pythonScriptPath}"`, [], {
        stdio: ["pipe", "pipe", "pipe"],
        cwd: projectRoot,
        shell: true,
        timeout: 30000,
      });

      let predictionOutput = "";
      let errorOutput = "";

      pythonProcess.stdin.write(JSON.stringify(patientData));
      pythonProcess.stdin.end();

      pythonProcess.stdout.on("data", (data) => {
        const out = data.toString();
        predictionOutput += out;
        console.log("Python stdout:", out.trim());
      });

      pythonProcess.stderr.on("data", (data) => {
        const err = data.toString();
        errorOutput += err;
        console.error("🔥 Python stderr:", err.trim());
      });

      pythonProcess.on("close", (code) => {
        console.log(`Python process finished with exit code: ${code}`);

        if (code !== 0) {
          console.error("❌ Python prediction failed. Exit code:", code);
          console.error("Full error output:", errorOutput || "No error output");
          return reject(
            new Error(`Prediction failed: Python exited with code ${code}`)
          );
        }

        try {
          const result = JSON.parse(predictionOutput.trim());

          if (result.error) {
            return reject(new Error(`Model error: ${result.error}`));
          }

          const probability = result.diabetes_probability;
          const enhancedResult = {
            ...result,
            risk_level: this.calculateRiskLevel(probability),
            risk_percentage: Math.round(probability * 100),
            prediction_timestamp: new Date().toISOString(),
            model_version: "LightGBM_v1.0",
          };

          console.log("✅ Prediction successful:", {
            probability: probability.toFixed(4),
            risk_level: enhancedResult.risk_level,
          });

          resolve(enhancedResult);
        } catch (parseError) {
          console.error(
            "❌ Failed to parse Python output:",
            parseError.message
          );
          console.error("Raw Python output:", predictionOutput);
          reject(new Error("Invalid JSON from prediction model"));
        }
      });

      pythonProcess.on("error", (err) => {
        console.error("❌ Failed to start Python process:", err.message);
        reject(new Error(`Python spawn failed: ${err.message}`));
      });
    });
  }

  static calculateRiskLevel(probability) {
    if (probability >= 0.7) return "High";
    if (probability >= 0.4) return "Moderate";
    if (probability >= 0.2) return "Low-Moderate";
    return "Low";
  }

  static validatePatientData(patientData) {
    const requiredFields = [
      "age",
      "bmi",
      "systolic_bp",
      "diastolic_bp",
      "cholesterol_total",
      "hdl_cholesterol",
      "gender",
    ];

    return requiredFields.every(
      (field) =>
        patientData.hasOwnProperty(field) &&
        patientData[field] !== null &&
        patientData[field] !== undefined
    );
  }
}

module.exports = PredictionService;
