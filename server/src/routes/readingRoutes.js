const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
  exportReadingsCSV,
  exportReadingsExcel,
} = require("../controllers/readingController");

const router = express.Router();

router.use(protect);

router.post("/", createReading);
router.get("/", getReadings);
router.get("/:id", getReadingById);
router.put("/:id", updateReading);
router.delete("/:id", deleteReading);
router.get("/export/csv", exportReadingsCSV);
router.get("/export/excel", exportReadingsExcel);

module.exports = router;
