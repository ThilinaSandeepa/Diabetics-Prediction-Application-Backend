const express = require("express");
const HistoryController = require("../controllers/historyController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

/**
 * History Management API Routes
 * Base path: /api/history
 * All routes require authentication via JWT token
 */

/**
 * POST /api/history/add - Add new history record
 * Headers: Authorization: Bearer <jwt_token>
 * Body: {
 *   patient_id,
 *   probability,
 *   hdl_cholesterol,
 *   ldl_cholesterol,
 *   bmi,
 *   age,
 *   diet_score,
 *   smoking_status,
 *   prediction_value,
 *   heart_rate,
 *   doctor_note
 * }
 * doctor_id is automatically extracted from JWT token
 */
router.post(
  "/add",
  authMiddleware,
  HistoryController.addHistory.bind(HistoryController)
);

/**
 * PUT /api/history/update/:id - Update history doctor_note
 * Headers: Authorization: Bearer <jwt_token>
 * Params: id (history ID)
 * Body: { doctor_note }
 * Authorization: Only the doctor who created the history can update it
 */
router.put(
  "/update/:id",
  authMiddleware,
  HistoryController.updateHistory.bind(HistoryController)
);

/**
 * DELETE /api/history/delete/:id - Soft delete history record
 * Headers: Authorization: Bearer <jwt_token>
 * Params: id (history ID)
 * Authorization: Only the doctor who created the history can delete it
 * Note: Performs soft delete (sets is_deleted = true)
 */
router.delete(
  "/delete/:id",
  authMiddleware,
  HistoryController.deleteHistory.bind(HistoryController)
);

/**
 * GET /api/history/latest - Get latest 5 history records for the doctor
 * Headers: Authorization: Bearer <jwt_token>
 * Returns: Array of latest 5 history records including patient details, sorted by date DESC
 */
router.get(
  "/latest",
  authMiddleware,
  HistoryController.getLatestHistories.bind(HistoryController)
);

/**
 * GET /api/history/all - Get all history records for the doctor
 * Headers: Authorization: Bearer <jwt_token>
 * Returns: Array of all history records including patient details, sorted by date DESC
 */
router.get(
  "/all",
  authMiddleware,
  HistoryController.getAllHistories.bind(HistoryController)
);

/**
 * GET /api/history/:id - Get specific history record by ID
 * Headers: Authorization: Bearer <jwt_token>
 * Params: id (history ID)
 * Authorization: Only the doctor who created the history can access it
 * Returns: History record including patient and doctor details
 */
router.get(
  "/:id",
  authMiddleware,
  HistoryController.getHistory.bind(HistoryController)
);

module.exports = router;
