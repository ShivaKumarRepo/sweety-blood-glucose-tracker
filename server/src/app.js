const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const readingRoutes = require("./routes/readingRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json());

// Authentication
app.use("/api/auth", authRoutes);

// Reading
app.use("/api/readings", readingRoutes);

// Report
app.use("/api/reports", reportRoutes);

module.exports = app;
