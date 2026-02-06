const HistoryService = require("../services/historyService");

/**
 * Controller for history management endpoints
 */
class HistoryController {
  /**
   * POST /api/history/add - Add new history record
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async addHistory(req, res) {
    try {
      const doctorId = req.user?.id; // Extract doctor_id from JWT token

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized - Doctor ID not found in token",
        });
      }

      const {
        patient_id,
        probability,
        risk_level,
        hdl_cholesterol,
        ldl_cholesterol,
        cholesterol,
        bmi,
        age,
        diastolic_bp,
        diet_score,
        smoking_status,
        heart_rate,
        sleep_hours,
        screen_time,
        doctor_note,
      } = req.body;

      // Validate required fields
      if (!patient_id) {
        return res.status(400).json({
          success: false,
          error: "Missing required field",
          required_fields: ["patient_id"],
        });
      }

      // Create history record
      const history = await HistoryService.addHistory({
        patient_id,
        doctor_id: doctorId,
        probability,
        hdl_cholesterol,
        ldl_cholesterol,
        bmi,
        age,
        diet_score,
        smoking_status,
        doctor_id,
        heart_rate,
        doctor_note,
      });

      res.status(201).json({
        success: true,
        data: history,
        message: "History record added successfully",
      });
    } catch (error) {
      console.error("❌ Add history error:", error.message);
      if (error.message.includes("Patient not found")) {
        return res.status(404).json({
          success: false,
          error: "Patient not found",
        });
      }
      res.status(500).json({
        success: false,
        error: error.message || "Failed to add history record",
      });
    }
  }

  /**
   * PUT /api/history/update/:id - Update doctor_note
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async updateHistory(req, res) {
    try {
      const { id } = req.params;
      const { doctor_note } = req.body;
      const doctorId = req.user?.id; // Extract doctor_id from JWT token

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized - Doctor ID not found in token",
        });
      }

      // Get history record to verify doctor_id
      const history = await HistoryService.getHistoryById(id);

      if (!history) {
        return res.status(404).json({
          success: false,
          error: "History record not found",
        });
      }

      // Check authorization - verify doctor_id matches
      if (history.doctor_id !== doctorId) {
        return res.status(403).json({
          success: false,
          error: "Unauthorized - You can only update your own history records",
        });
      }

      // Update doctor_note
      const updatedHistory = await HistoryService.updateHistory(id, {
        doctor_note,
      });

      res.status(200).json({
        success: true,
        data: updatedHistory,
        message: "History record updated successfully",
      });
    } catch (error) {
      console.error("❌ Update history error:", error.message);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to update history record",
      });
    }
  }

  /**
   * DELETE /api/history/delete/:id - Soft delete history record
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async deleteHistory(req, res) {
    try {
      const { id } = req.params;
      const doctorId = req.user?.id; // Extract doctor_id from JWT token

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized - Doctor ID not found in token",
        });
      }

      // Get history record to verify doctor_id
      const history = await HistoryService.getHistoryById(id);

      if (!history) {
        return res.status(404).json({
          success: false,
          error: "History record not found",
        });
      }

      // Check authorization - verify doctor_id matches
      if (history.doctor_id !== doctorId) {
        return res.status(403).json({
          success: false,
          error: "Unauthorized - You can only delete your own history records",
        });
      }

      // Soft delete history record
      await HistoryService.deleteHistory(id);

      res.status(200).json({
        success: true,
        message: "History record deleted successfully",
      });
    } catch (error) {
      console.error("❌ Delete history error:", error.message);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to delete history record",
      });
    }
  }

  /**
   * GET /api/history/latest - Get latest 5 history records for doctor
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async getLatestHistories(req, res) {
    try {
      const doctorId = req.user?.id; // Extract doctor_id from JWT token
      console.log("Here is the history controller");
      console.log(doctorId);

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized - Doctor ID not found in token",
        });
      }

      const histories = await HistoryService.getLatestDoctorHistories(doctorId);

      res.status(200).json({
        success: true,
        data: histories,
      });
    } catch (error) {
      console.error("❌ Get latest histories error:", error.message);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to get latest history records",
      });
    }
  }

  /**
   * GET /api/history/all - Get all history records for doctor
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async getAllHistories(req, res) {
    try {
      const doctorId = req.user?.id; // Extract doctor_id from JWT token

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized - Doctor ID not found in token",
        });
      }

      const histories = await HistoryService.getDoctorHistory(doctorId);

      res.status(200).json({
        success: true,
        data: histories,
      });
    } catch (error) {
      console.error("❌ Get all histories error:", error.message);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to get all history records",
      });
    }
  }

  /**
   * GET /api/history/:id - Get history record by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async getHistory(req, res) {
    try {
      const { id } = req.params;
      const doctorId = req.user?.id; // Extract doctor_id from JWT token

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized - Doctor ID not found in token",
        });
      }

      const history = await HistoryService.getHistoryById(id);

      if (!history) {
        return res.status(404).json({
          success: false,
          error: "History record not found",
        });
      }

      // Check authorization - verify doctor_id matches
      if (history.doctor_id !== doctorId) {
        return res.status(403).json({
          success: false,
          error: "Unauthorized - You can only access your own history records",
        });
      }

      res.status(200).json({
        success: true,
        data: history,
      });
    } catch (error) {
      console.error("❌ Get history error:", error.message);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to get history record",
      });
    }
  }
}

module.exports = HistoryController;
