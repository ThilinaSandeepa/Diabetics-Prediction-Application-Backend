const express = require("express");
const PatientController = require("../controllers/patientController");

const router = express.Router();

/**
 * Patient Management API Routes
 * Base path: /api/patient
 */

/**
 * POST /api/patient/add - Add a new patient
 * Body: { full_name, profile_image, nic, age, gender }
 */
router.post("/add", PatientController.addPatient.bind(PatientController));

/**
 * PUT /api/patient/update/:id - Update patient details (partial update)
 * Params: id (patient ID)
 * Body: { full_name, profile_image, nic, age, gender } - any or all fields
 */
router.put(
  "/update/:id",
  PatientController.updatePatient.bind(PatientController)
);

/**
 * DELETE /api/patient/delete/:id - Soft delete patient (set is_deleted = true)
 * Params: id (patient ID)
 */
router.delete(
  "/delete/:id",
  PatientController.deletePatient.bind(PatientController)
);

/**
 * GET /api/patient/all - Get all active patients with their history data
 * History sorted by date (recent to old)
 */
router.get("/all", PatientController.getAllPatients.bind(PatientController));

/**
 * GET /api/patient/:id - Get one patient with all history data
 * Params: id (patient ID)
 * History sorted by date (recent to old)
 */
router.get("/:id", PatientController.getPatientById.bind(PatientController));

module.exports = router;
