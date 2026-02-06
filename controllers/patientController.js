const PatientService = require("../services/patientService");

/**
 * Controller for patient management endpoints
 */
class PatientController {
  /**
   * POST /api/patient/add - Add a new patient
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async addPatient(req, res) {
    try {
      const { full_name, profile_image, nic, age, gender } = req.body;
      console.log("request body: ");

      console.log(req.body);

      // Validate required fields
      if (!full_name || !nic) {
        return res.status(400).json({
          success: false,
          error: "Missing required fields",
          required_fields: ["full_name", "nic"],
          received: Object.keys(req.body),
        });
      }

      // Validate gender if provided
      if (gender && !["Male", "Female", "Other"].includes(gender)) {
        return res.status(400).json({
          success: false,
          error: "Invalid gender value",
          valid_values: ["Male", "Female", "Other"],
        });
      }

      // Create patient
      const patient = await PatientService.addPatient({
        full_name,
        profile_image,
        nic,
        age,
        gender,
      });

      res.status(201).json({
        success: true,
        data: patient,
        message: "Patient added successfully",
      });
    } catch (error) {
      console.error("❌ Add patient error:", error.message);
      if (error.message.includes("Unique constraint failed")) {
        return res.status(409).json({
          success: false,
          error: "NIC already exists",
        });
      }
      res.status(500).json({
        success: false,
        error: error.message || "Failed to add patient",
      });
    }
  }

  /**
   * PUT /api/patient/update/:id - Update patient details
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async updatePatient(req, res) {
    try {
      const { id } = req.params;
      const { full_name, profile_image, nic, age, gender } = req.body;

      // Check if patient exists
      const patient = await PatientService.getPatientById(id);
      if (!patient) {
        return res.status(404).json({
          success: false,
          error: "Patient not found",
        });
      }

      // Validate gender if provided
      if (gender && !["Male", "Female", "Other"].includes(gender)) {
        return res.status(400).json({
          success: false,
          error: "Invalid gender value",
          valid_values: ["Male", "Female", "Other"],
        });
      }

      // Update patient with partial data
      const updatedPatient = await PatientService.updatePatient(id, {
        full_name,
        profile_image,
        nic,
        age,
        gender,
      });

      res.status(200).json({
        success: true,
        data: updatedPatient,
        message: "Patient updated successfully",
      });
    } catch (error) {
      console.error("❌ Update patient error:", error.message);
      if (error.message.includes("Unique constraint failed")) {
        return res.status(409).json({
          success: false,
          error: "NIC already exists",
        });
      }
      res.status(500).json({
        success: false,
        error: error.message || "Failed to update patient",
      });
    }
  }

  /**
   * DELETE /api/patient/delete/:id - Soft delete patient (set is_deleted = true)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async deletePatient(req, res) {
    try {
      const { id } = req.params;

      // Check if patient exists
      const patient = await PatientService.getPatientById(id);
      if (!patient) {
        return res.status(404).json({
          success: false,
          error: "Patient not found",
        });
      }

      // Soft delete patient
      await PatientService.deletePatient(id);

      res.status(200).json({
        success: true,
        message: "Patient deleted successfully",
      });
    } catch (error) {
      console.error("❌ Delete patient error:", error.message);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to delete patient",
      });
    }
  }

  /**
   * GET /api/patient/all - Get all patients with their history data
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async getAllPatients(req, res) {
    try {
      const patients = await PatientService.getAllPatients();

      res.status(200).json({
        success: true,
        data: patients,
        count: patients.length,
        message: "Patients retrieved successfully",
      });
    } catch (error) {
      console.error("❌ Get all patients error:", error.message);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to retrieve patients",
      });
    }
  }

  /**
   * GET /api/patient/:id - Get one patient with all history data
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async getPatientById(req, res) {
    try {
      const { id } = req.params;

      const patient = await PatientService.getPatientWithHistory(id);

      if (!patient) {
        return res.status(404).json({
          success: false,
          error: "Patient not found",
        });
      }

      res.status(200).json({
        success: true,
        data: patient,
        message: "Patient retrieved successfully",
      });
    } catch (error) {
      console.error("❌ Get patient error:", error.message);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to retrieve patient",
      });
    }
  }
}

module.exports = PatientController;
