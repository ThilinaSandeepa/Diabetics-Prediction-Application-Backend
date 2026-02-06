const doctorService = require("../services/doctorService");

const doctorController = {
  async signUp(req, res) {
    try {
      const doctorData = req.body;
      const signupDoctor = await doctorService.signUp(doctorData);
      res.status(201).json({
        message: "Doctor registered successfully",
        doctor: signupDoctor.doctor,
        token: signupDoctor.token,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await doctorService.login(email, password);
      res.status(200).json({
        message: "Login successful",
        doctor: result.doctor,
        token: result.token,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  async getDoctorProfile(req, res) {
    try {
      const doctorId = req.user?.id; // Extract doctor ID from token (set by authMiddleware)

      if (!doctorId) {
        return res
          .status(401)
          .json({ message: "Unauthorized - Doctor ID not found" });
      }

      const doctor = await doctorService.getDoctorById(doctorId);
      res.status(200).json({
        message: "Doctor profile retrieved successfully",
        doctor: doctor,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  async getDashboardStats(req, res) {
    try {
      const doctorId = req.user?.id;

      if (!doctorId) {
        return res
          .status(401)
          .json({ message: "Unauthorized - Doctor ID not found" });
      }

      const stats = await doctorService.getDashboardStatistics(doctorId);
      res.status(200).json({
        message: "Dashboard statistics retrieved successfully",
        data: stats,
      });
    } catch (error) {
      console.error("Error getting dashboard stats:", error);
      res.status(400).json({ message: error.message });
    }
  },

  async updateDoctorDetails(req, res) {
    try {
      const updatedDoctor = await doctorService.updateDoctorDetails(req.body);
      res.status(200).json({
        message: "Doctor details updated successfully",
        doctor: updatedDoctor,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  async updatePassword(req, res) {
    try {
      const response = await doctorService.updatePassword(req.body);
      res.status(200).json({
        message: response.message,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },
};

module.exports = doctorController;
