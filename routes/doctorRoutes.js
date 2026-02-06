const express = require("express");
const doctorController = require("../controllers/doctorController");
const authMiddleware = require("../middlewares/authMiddleware");
const router = express.Router();

// Doctor Sign Up route
router.post("/signup", doctorController.signUp);

// Doctor Login route
router.post("/login", doctorController.login);

// Get doctor profile route (protected) - NEW
router.get("/profile", authMiddleware, doctorController.getDoctorProfile);

// Get dashboard statistics (protected) - NEW
router.get(
  "/dashboard-stats",
  authMiddleware,
  doctorController.getDashboardStats
);

// Update doctor details route (protected)
router.put(
  "/update",
  authMiddleware,
  (req, res, next) => {
    req.body.doctorId = req.user.id;
    next();
  },
  doctorController.updateDoctorDetails
);

// Update password route (protected)
router.put(
  "/update-password",
  authMiddleware,
  (req, res, next) => {
    req.body.doctorId = req.user.id;
    next();
  },
  doctorController.updatePassword
);

module.exports = router;
