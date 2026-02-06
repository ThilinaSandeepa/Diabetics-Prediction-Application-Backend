const express = require("express");

const bodyParser = require("body-parser");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const sequelize = require("./config/database");
const Doctor = require("./models/doctor");
const Patient = require("./models/patient");
const History = require("./models/history");

//Routes
const doctorRoutes = require("./routes/doctorRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const patientRoutes = require("./routes/patientRoutes");
const historyRoutes = require("./routes/historyRoutes");

const dbName = process.env.DB_NAME;

const app = express();
const PORT = process.env.PORT;

app.use(bodyParser.json({ limit: "10mb" })); // Adjust the limit as needed
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));
app.use(cors());

//Routes
app.use("/api/doctor", doctorRoutes);
app.use("/api/prediction", predictionRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/history", historyRoutes);

sequelize
  .sync({ alter: false })
  .then(() => {
    console.log("Database synced successfully with auto-update.");
  })
  .catch((error) => {
    console.error("Error syncing database:", error);
  });

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
