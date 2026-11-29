const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
  exportReadingsCSV,
} = require("../controllers/readingController");

const router = express.Router();

router.use(protect);

router.post("/", createReading);
router.get("/", getReadings);
router.get("/:id", getReadingById);
router.put("/:id", updateReading);
router.delete("/:id", deleteReading);
router.get("/export/csv", exportReadingsCSV);

module.exports = router;
