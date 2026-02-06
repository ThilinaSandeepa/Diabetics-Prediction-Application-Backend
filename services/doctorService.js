const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const Doctor = require("../models/doctor");
const Patient = require("../models/patient");
const History = require("../models/history");
const { Op } = require("sequelize");

dotenv.config();

const doctorService = {
  async signUp(data) {
    try {
      const {
        email,
        password,
        username,
        medical_license_id,
        first_name,
        last_name,
        phone_number,
        profile_image,
      } = data;

      // Check if doctor already exists with this email
      const existingDoctor = await Doctor.findOne({ where: { email } });
      if (existingDoctor) {
        throw new Error("Email already exists. Please use a different email.");
      }

      // Check if username already exists
      const existingUsername = await Doctor.findOne({ where: { username } });
      if (existingUsername) {
        throw new Error(
          "Username already exists. Please use a different username."
        );
      }

      // Check if medical license ID already exists
      const existingLicense = await Doctor.findOne({
        where: { medical_license_id },
      });
      if (existingLicense) {
        throw new Error("Medical license ID already registered.");
      }

      // Hash the password before saving
      const hashedPassword = await bcrypt.hash(password, 10);

      const doctor = await Doctor.create({
        email,
        password: hashedPassword,
        username,
        medical_license_id,
        first_name,
        last_name,
        phone_number,
        profile_image,
      });

      // Generate JWT token
      const token = jwt.sign(
        { id: doctor.id, email: doctor.email, username: doctor.username },
        process.env.JWT_SECRET,
        { expiresIn: "5h" }
      );

      // Return doctor details and token
      return {
        doctor: doctor.toJSON ? doctor.toJSON() : doctor,
        token,
      };
    } catch (error) {
      console.log(error);
      throw new Error("Error while creating doctor: " + error.message);
    }
  },

  async login(email, password) {
    try {
      // Find doctor by email
      const doctor = await Doctor.findOne({ where: { email } });
      if (!doctor) {
        throw new Error("Doctor not found");
      }

      // Check if doctor is deleted
      if (doctor.is_deleted) {
        throw new Error("Doctor account has been deleted");
      }

      // Compare password with hashed password
      const isMatch = await bcrypt.compare(password, doctor.password);
      if (!isMatch) {
        throw new Error("Invalid credentials");
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: doctor.id, email: doctor.email, username: doctor.username },
        process.env.JWT_SECRET,
        { expiresIn: "5h" }
      );

      return {
        doctor: doctor.toJSON ? doctor.toJSON() : doctor,
        token,
      };
    } catch (error) {
      throw new Error("Login failed: " + error.message);
    }
  },

  async getDoctorById(doctorId) {
    try {
      const doctor = await Doctor.findOne({
        where: { id: doctorId, is_deleted: false },
        attributes: { exclude: ["password"] }, // Exclude password from response
      });

      if (!doctor) {
        throw new Error("Doctor not found or has been deleted");
      }

      return doctor.toJSON ? doctor.toJSON() : doctor;
    } catch (error) {
      throw new Error("Error retrieving doctor profile: " + error.message);
    }
  },

  async getDashboardStatistics(doctorId) {
    try {
      // Get current date and 24 hours ago
      const now = new Date();
      const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      // 1. Get total patient count (only active patients)
      const totalPatients = await Patient.count({
        where: { is_deleted: false },
      });

      // 2. Get recent predictions count (last 24 hours)
      const recentPredictionsCount = await History.count({
        where: {
          is_deleted: false,
          date: {
            [Op.gte]: twentyFourHoursAgo,
          },
        },
      });

      // 3. Get high risk alerts count (last 24 hours with high risk level)
      const highRiskAlertsCount = await History.count({
        where: {
          is_deleted: false,
          risk_level: {
            [Op.in]: ["High", "High Risk", "high", "high risk"],
          },
          date: {
            [Op.gte]: twentyFourHoursAgo,
          },
        },
      });

      // 4. Optional: Get high risk alerts details for display
      const highRiskAlerts = await History.findAll({
        where: {
          is_deleted: false,
          risk_level: {
            [Op.in]: ["High", "High Risk", "high", "high risk"],
          },
          date: {
            [Op.gte]: twentyFourHoursAgo,
          },
        },
        include: [
          {
            model: Patient,
            attributes: [
              "id",
              "full_name",
              "nic",
              "age",
              "gender",
              "profile_image",
            ],
          },
        ],
        order: [["date", "DESC"]],
        limit: 10, // Get latest 10 high-risk alerts
      });

      return {
        totalPatients,
        recentPredictions: {
          count: recentPredictionsCount,
          timeRange: "24 hours",
        },
        highRiskAlerts: {
          count: highRiskAlertsCount,
          timeRange: "24 hours",
          alerts: highRiskAlerts.map((history) => ({
            id: history.id,
            patient: {
              id: history.Patient?.id,
              name: history.Patient?.full_name,
              nic: history.Patient?.nic,
              age: history.Patient?.age,
              gender: history.Patient?.gender,
              image: history.Patient?.profile_image,
            },
            date: history.date,
            probability: history.probability,
            risk_level: history.risk_level,
            bmi: history.bmi,
            cholesterol: history.cholesterol,
          })),
        },
        lastUpdated: now,
      };
    } catch (error) {
      console.error("Error getting dashboard statistics:", error);
      throw new Error(
        "Error retrieving dashboard statistics: " + error.message
      );
    }
  },

  async updateDoctorDetails(updateData) {
    try {
      const {
        doctorId,
        first_name,
        last_name,
        email,
        phone_number,
        profile_image,
        medical_license_id,
        Specialization,
      } = updateData;

      // Find the doctor
      const doctor = await Doctor.findByPk(doctorId);
      if (!doctor) {
        throw new Error("Doctor not found");
      }

      // Check if doctor is deleted
      if (doctor.is_deleted) {
        throw new Error("Doctor account has been deleted");
      }

      // Check if new email already exists (only if email is being updated)
      if (email && email !== doctor.email) {
        const existingDoctor = await Doctor.findOne({
          where: {
            email,
            is_deleted: false,
          },
        });
        if (existingDoctor) {
          throw new Error(
            "Email already exists. Please use a different email."
          );
        }
        doctor.email = email;
      }

      // Check if new medical_license_id already exists (only if it's being updated)
      if (
        medical_license_id &&
        medical_license_id !== doctor.medical_license_id
      ) {
        const existingLicense = await Doctor.findOne({
          where: {
            medical_license_id,
            is_deleted: false,
          },
        });
        if (existingLicense) {
          throw new Error(
            "Medical license ID already exists. Please use a different license ID."
          );
        }
        doctor.medical_license_id = medical_license_id;
      }

      // Update fields only if they are provided
      if (first_name !== undefined) doctor.first_name = first_name;
      if (last_name !== undefined) doctor.last_name = last_name;
      if (phone_number !== undefined) doctor.phone_number = phone_number;
      if (profile_image !== undefined) doctor.profile_image = profile_image;
      if (Specialization !== undefined) doctor.Specialization = Specialization;

      // Save the updated doctor
      await doctor.save();

      // Return doctor without password
      const updatedDoctor = doctor.toJSON();
      delete updatedDoctor.password;

      return updatedDoctor;
    } catch (error) {
      throw new Error("Error updating doctor details: " + error.message);
    }
  },

  async updatePassword(updateData) {
    try {
      const { doctorId, current_password, new_password } = updateData;

      const doctor = await Doctor.findByPk(doctorId);
      if (!doctor) {
        throw new Error("Doctor not found");
      }

      // Verify current password
      const isMatch = await bcrypt.compare(current_password, doctor.password);
      if (!isMatch) {
        throw new Error("Current password is incorrect");
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(new_password, 10);
      doctor.password = hashedPassword;

      await doctor.save();

      return { message: "Password updated successfully" };
    } catch (error) {
      throw new Error("Error updating password: " + error.message);
    }
  },
};

module.exports = doctorService;
