const Patient = require("../models/patient");
const History = require("../models/history");
const { Op } = require("sequelize");

/**
 * Service to handle all patient operations
 */
class PatientService {
  /**
   * Add a new patient
   * @param {Object} patientData - Patient data object
   * @returns {Promise<Object>} Created patient
   */
  static async addPatient(patientData) {
    const { full_name, profile_image, nic, age, gender } = patientData;

    // Check if NIC already exists
    const existingPatient = await Patient.findOne({
      where: { nic, is_deleted: false },
    });

    if (existingPatient) {
      throw new Error("Patient with this NIC already exists");
    }

    const patient = await Patient.create({
      full_name,
      profile_image: profile_image || null,
      nic,
      age: age || null,
      gender: gender || null,
    });

    return patient.toJSON();
  }

  /**
   * Update patient details (partial update)
   * @param {string} patientId - Patient ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated patient
   */
  static async updatePatient(patientId, updateData) {
    // Filter out undefined values to allow partial updates
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([, value]) => value !== undefined)
    );

    // If NIC is being updated, check for duplicates
    if (filteredData.nic) {
      const existingPatient = await Patient.findOne({
        where: {
          nic: filteredData.nic,
          id: { [Op.ne]: patientId },
          is_deleted: false,
        },
      });

      if (existingPatient) {
        throw new Error("Patient with this NIC already exists");
      }
    }

    const patient = await Patient.findByPk(patientId);

    if (!patient) {
      throw new Error("Patient not found");
    }

    await patient.update(filteredData);
    return patient.toJSON();
  }

  /**
   * Soft delete patient (set is_deleted = true)
   * @param {string} patientId - Patient ID
   * @returns {Promise<void>}
   */
  static async deletePatient(patientId) {
    const patient = await Patient.findByPk(patientId);

    if (!patient) {
      throw new Error("Patient not found");
    }

    await patient.update({ is_deleted: true });
  }

  /**
   * Get all active patients (is_deleted = false) with their history data
   * @returns {Promise<Array>} Array of patients with history
   */
  static async getAllPatients() {
    const patients = await Patient.findAll({
      where: { is_deleted: false },
      include: [
        {
          model: History,
          required: false,
          where: { is_deleted: false },
          order: [["date", "DESC"]],
        },
      ],
      order: [["createdAt", "DESC"]],
      subQuery: false,
      distinct: true,
    });

    return patients.map((patient) => {
      const patientData = patient.toJSON();
      return {
        ...patientData,
        histories: (patientData.Histories || []).sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        ),
      };
    });
  }

  /**
   * Get one patient by ID with all history data
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Patient with history or null
   */
  static async getPatientWithHistory(patientId) {
    const patient = await Patient.findOne({
      where: { id: patientId, is_deleted: false },
      include: [
        {
          model: History,
          required: false,
          where: { is_deleted: false },
          order: [["date", "DESC"]],
        },
      ],
    });

    if (!patient) {
      return null;
    }

    const patientData = patient.toJSON();
    return {
      ...patientData,
      histories: (patientData.Histories || []).sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      ),
    };
  }

  /**
   * Get patient by ID without history
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Patient or null
   */
  static async getPatientById(patientId) {
    const patient = await Patient.findOne({
      where: { id: patientId, is_deleted: false },
    });

    return patient ? patient.toJSON() : null;
  }
}

module.exports = PatientService;
