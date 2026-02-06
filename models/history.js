const { Model, DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const Patient = require("./patient");
const Doctor = require("./doctor");

class History extends Model {}

History.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    patient_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: Patient,
        key: "id",
      },
    },
    doctor_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: Doctor,
        key: "id",
      },
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    probability: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    risk_level: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    hdl_cholesterol: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    ldl_cholesterol: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    cholesterol: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    bmi: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    diastolic_bp: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    diet_score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    smoking_status: {
      type: DataTypes.ENUM("Never", "Former", "Current"),
      allowNull: true,
    },
    heart_rate: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    sleep_hours: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
    },
    screen_time: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    doctor_note: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: "History",
    tableName: "histories",
    timestamps: true,
  }
);

// Associations
History.belongsTo(Patient, { foreignKey: "patient_id" });
Patient.hasMany(History, { foreignKey: "patient_id" });

History.belongsTo(Doctor, { foreignKey: "doctor_id" });
Doctor.hasMany(History, { foreignKey: "doctor_id" });

module.exports = History;
