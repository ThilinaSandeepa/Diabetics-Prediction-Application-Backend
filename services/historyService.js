const History = require("../models/history");
const Patient = require("../models/patient");
const Doctor = require("../models/doctor");

/**
 * Service to handle all history operations
 */
class HistoryService {
  /**
   * Add a new history record
   * @param {Object} historyData - History data object
   * @returns {Promise<Object>} Created history record
   */
  static async addHistory(historyData) {
    const {
      patient_id,
      doctor_id,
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
    } = historyData;

    // Validate patient exists and is not deleted
    const patient = await Patient.findOne({
      where: { id: patient_id, is_deleted: false },
    });

    if (!patient) {
      throw new Error("Patient not found");
    }

    // Create history record
    const history = await History.create({
      patient_id,
      doctor_id: doctor_id || null,
      probability: probability || null,
      risk_level: risk_level || null,
      hdl_cholesterol: hdl_cholesterol || null,
      ldl_cholesterol: ldl_cholesterol || null,
      cholesterol: cholesterol || null,
      bmi: bmi || null,
      age: age || null,
      diastolic_bp: diastolic_bp || null,
      diet_score: diet_score || null,
      smoking_status: smoking_status || null,
      heart_rate: heart_rate || null,
      sleep_hours: sleep_hours || null,
      screen_time: screen_time || null,
      doctor_note: doctor_note || null,
    });

    return history.toJSON();
  }
  /**
   * Update history record - only doctor_note
   * @param {string} historyId - History ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated history record
   */
  static async updateHistory(historyId, updateData) {
    const history = await History.findByPk(historyId);

    if (!history) {
      throw new Error("History record not found");
    }

    // Only allow updating doctor_note
    await history.update({
      doctor_note: updateData.doctor_note,
    });

    return history.toJSON();
  }

  /**
   * Soft delete history record (set is_deleted = true)
   * @param {string} historyId - History ID
   * @returns {Promise<void>}
   */
  static async deleteHistory(historyId) {
    const history = await History.findByPk(historyId);

    if (!history) {
      throw new Error("History record not found");
    }

    await history.update({ is_deleted: true });
  }

  /**
   * Get history record by ID
   * @param {string} historyId - History ID
   * @returns {Promise<Object>} History record or null
   */
  static async getHistoryById(historyId) {
    const history = await History.findOne({
      where: { id: historyId, is_deleted: false },
      include: [
        {
          model: Patient,
          required: false,
        },
        {
          model: Doctor,
          required: false,
        },
      ],
    });

    return history ? history.toJSON() : null;
  }

  /**
   * Get all history records for a patient
   * @param {string} patientId - Patient ID
   * @returns {Promise<Array>} Array of history records sorted by date (recent to old)
   */
  static async getPatientHistory(patientId) {
    const histories = await History.findAll({
      where: { patient_id: patientId, is_deleted: false },
      include: [
        {
          model: Doctor,
          required: false,
        },
      ],
      order: [["date", "DESC"]],
    });

    return histories.map((h) => h.toJSON());
  }

  /**
   * Get all history records for a doctor
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<Array>} Array of history records
   */
  static async getDoctorHistory(doctorId) {
    const histories = await History.findAll({
      where: { doctor_id: doctorId, is_deleted: false },
      include: [
        {
          model: Patient,
          required: false,
        },
      ],
      order: [["date", "DESC"]],
    });

    return histories.map((h) => h.toJSON());
  }

  /**
   * Get history record by ID
   * @param {string} historyId - History ID
   * @returns {Promise<Object>} History record or null
   */
  static async getHistoryById(historyId) {
    const history = await History.findOne({
      where: { id: historyId, is_deleted: false },
      include: [
        {
          model: Patient,
          required: false,
        },
        {
          model: Doctor,
          required: false,
        },
      ],
    });

    return history ? history.toJSON() : null;
  }

  /**
   * Get all history records for a patient
   * @param {string} patientId - Patient ID
   * @returns {Promise<Array>} Array of history records sorted by date (recent to old)
   */
  static async getPatientHistory(patientId) {
    const histories = await History.findAll({
      where: { patient_id: patientId, is_deleted: false },
      include: [
        {
          model: Doctor,
          required: false,
        },
      ],
      order: [["date", "DESC"]],
    });

    return histories.map((h) => h.toJSON());
  }

  /**
   * Get all history records for a doctor
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<Array>} Array of history records
   */
  static async getDoctorHistory(doctorId) {
    const histories = await History.findAll({
      where: { doctor_id: doctorId, is_deleted: false },
      include: [
        {
          model: Patient,
          required: false,
        },
      ],
      order: [["date", "DESC"]],
    });

    return histories.map((h) => h.toJSON());
  }

  /**
   * Get latest 5 history records for a doctor
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<Array>} Array of latest 5 history records
   */
  static async getLatestDoctorHistories(doctorId) {
    const histories = await History.findAll({
      where: { doctor_id: doctorId, is_deleted: false },
      include: [
        {
          model: Patient,
          required: false,
        },
      ],
      order: [["date", "DESC"]],
      limit: 5,
    });

    return histories.map((h) => h.toJSON());
  }
}

module.exports = HistoryService;
