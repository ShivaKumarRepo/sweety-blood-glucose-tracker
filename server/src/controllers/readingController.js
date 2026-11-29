const prisma = require("../config/db");
const ExcelJS = require("exceljs");

const VALID_TIME_SLOTS = [
  "MORNING_FASTING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

const SLOT_LABELS = {
  MORNING_FASTING: "Morning (fasting)",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

// ADD READING
const createReading = async (req, res) => {
  try {
    const { date, timeSlot, value } = req.body;
    const userId = req.user.id;

    // Required fields
    if (
      !date ||
      !timeSlot ||
      value === undefined ||
      value === null ||
      value === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a glucose value.",
      });
    }

    // Validate time slot
    if (!VALID_TIME_SLOTS.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: "Invalid time slot.",
      });
    }

    // Validate glucose value
    const glucoseValue = Number(value);

    if (
      !Number.isInteger(glucoseValue) ||
      glucoseValue < 40 ||
      glucoseValue > 600
    ) {
      return res.status(400).json({
        success: false,
        message: "Value must be between 40 and 600 mg/dl.",
      });
    }

    // Parse date
    const readingDate = new Date(`${date}T00:00:00.000Z`);

    if (Number.isNaN(readingDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date.",
      });
    }

    // Prevent future dates
    const today = new Date();
    const todayUTC = new Date(
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
    );

    if (readingDate > todayUTC) {
      return res.status(400).json({
        success: false,
        message: "Date cannot be in the future.",
      });
    }

    // Check duplicate slot
    const existingReading = await prisma.reading.findUnique({
      where: {
        userId_date_timeSlot: {
          userId,
          date: readingDate,
          timeSlot,
        },
      },
    });

    if (existingReading) {
      return res.status(409).json({
        success: false,
        message: `You already have an ${SLOT_LABELS[timeSlot]} reading for this date.`,
      });
    }

    // Maximum 4 readings per day
    const dailyCount = await prisma.reading.count({
      where: {
        userId,
        date: readingDate,
      },
    });

    if (dailyCount >= 4) {
      return res.status(400).json({
        success: false,
        message: "You can add only 4 readings per day.",
      });
    }

    const reading = await prisma.reading.create({
      data: {
        userId,
        date: readingDate,
        timeSlot,
        value: glucoseValue,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Glucose reading added successfully.",
      reading,
    });
  } catch (error) {
    console.error("Create reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET ALL LOGGED-IN USER'S READINGS
const getReadings = async (req, res) => {
  try {
    const userId = req.user.id;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      100,
    );

    const skip = (page - 1) * limit;

    const [readings, total] = await Promise.all([
      prisma.reading.findMany({
        where: {
          userId,
        },

        orderBy: [{ date: "desc" }, { createdAt: "desc" }],

        skip,
        take: limit,
      }),

      prisma.reading.count({
        where: {
          userId,
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      success: true,

      readings,

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get readings error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET SINGLE READING
const getReadingById = async (req, res) => {
  try {
    const reading = await prisma.reading.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (!reading) {
      return res.status(404).json({
        success: false,
        message: "Reading not found.",
      });
    }

    return res.status(200).json({
      success: true,
      reading,
    });
  } catch (error) {
    console.error("Get reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// UPDATE READING
const updateReading = async (req, res) => {
  try {
    const { date, timeSlot, value } = req.body;
    const userId = req.user.id;
    const readingId = req.params.id;

    // Check reading belongs to logged-in user
    const existingReading = await prisma.reading.findFirst({
      where: {
        id: readingId,
        userId,
      },
    });

    if (!existingReading) {
      return res.status(404).json({
        success: false,
        message: "Reading not found.",
      });
    }

    // Required validation
    if (
      !date ||
      !timeSlot ||
      value === undefined ||
      value === null ||
      value === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a glucose value.",
      });
    }

    // Validate time slot
    if (!VALID_TIME_SLOTS.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: "Invalid time slot.",
      });
    }

    // Validate glucose value
    const glucoseValue = Number(value);

    if (
      !Number.isInteger(glucoseValue) ||
      glucoseValue < 40 ||
      glucoseValue > 600
    ) {
      return res.status(400).json({
        success: false,
        message: "Value must be between 40 and 600 mg/dl.",
      });
    }

    // Convert date
    const readingDate = new Date(`${date}T00:00:00.000Z`);

    if (Number.isNaN(readingDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date.",
      });
    }

    // Prevent future date
    const today = new Date();

    const todayUTC = new Date(
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
    );

    if (readingDate > todayUTC) {
      return res.status(400).json({
        success: false,
        message: "Date cannot be in the future.",
      });
    }

    // Check whether another reading already uses this date + slot
    const duplicateReading = await prisma.reading.findFirst({
      where: {
        userId,
        date: readingDate,
        timeSlot,
        NOT: {
          id: readingId,
        },
      },
    });

    if (duplicateReading) {
      return res.status(409).json({
        success: false,
        message: `You already have a ${SLOT_LABELS[timeSlot]} reading for this date.`,
      });
    }

    // Update
    const updatedReading = await prisma.reading.update({
      where: {
        id: readingId,
      },
      data: {
        date: readingDate,
        timeSlot,
        value: glucoseValue,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Reading updated successfully.",
      reading: updatedReading,
    });
  } catch (error) {
    console.error("Update reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// DELETE READING
const deleteReading = async (req, res) => {
  try {
    const reading = await prisma.reading.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (!reading) {
      return res.status(404).json({
        success: false,
        message: "Reading not found.",
      });
    }

    await prisma.reading.delete({
      where: {
        id: reading.id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Reading deleted successfully.",
    });
  } catch (error) {
    console.error("Delete reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// EXPORT READINGS AS CSV
const exportReadingsCSV = async (req, res) => {
  try {
    const userId = req.user.id;

    const readings = await prisma.reading.findMany({
      where: {
        userId,
      },
      orderBy: [
        {
          date: "desc",
        },
        {
          createdAt: "asc",
        },
      ],
    });

    if (readings.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No readings available to export.",
      });
    }

    const escapeCSV = (value) => {
      const stringValue = String(value ?? "");

      return `"${stringValue.replace(/"/g, '""')}"`;
    };

    const header = ["Date (DD/MM/YYYY)", "Time Slot", "Glucose Value (mg/dl)"];

    const rows = readings.map((reading) => {
      const date = reading.date;
      const day = String(date.getUTCDate()).padStart(2, "0");
      const month = String(date.getUTCMonth() + 1).padStart(2, "0");
      const year = date.getUTCFullYear();
      const formattedDate = `${day}/${month}/${year}`;

      return [
        escapeCSV(formattedDate),
        escapeCSV(reading.timeSlot),
        escapeCSV(reading.value),
      ].join(",");
    });

    const csv = `\uFEFF${[header.join(","), ...rows].join("\n")}`;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="glucose-readings.csv"',
    );

    return res.status(200).send(csv);
  } catch (error) {
    console.error("CSV export error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

const exportReadingsExcel = async (req, res) => {
  try {
    const readings = await prisma.reading.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: [{ date: "desc" }, { createdAt: "asc" }],
    });

    if (readings.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No readings available to export.",
      });
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Readings");
    const exportRows = readings.map((reading) => {
      const date = reading.date;
      const dateText = [
        String(date.getUTCDate()).padStart(2, "0"),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        date.getUTCFullYear(),
      ].join("-");

      return {
        date: new Date(`${date.toISOString().slice(0, 10)}T00:00:00.000Z`),
        dateText,
        timeSlot: SLOT_LABELS[reading.timeSlot] || reading.timeSlot,
        value: reading.value,
      };
    });
    const getColumnWidth = (header, values) =>
      Math.min(
        255,
        Math.max(header.length, ...values.map((value) => String(value).length)) +
          2,
      );

    worksheet.columns = [
      {
        header: "Date",
        key: "date",
        width: getColumnWidth(
          "Date",
          exportRows.map((row) => row.dateText),
        ),
        style: { numFmt: "dd-mm-yyyy" },
      },
      {
        header: "Time Slot",
        key: "timeSlot",
        width: getColumnWidth(
          "Time Slot",
          exportRows.map((row) => row.timeSlot),
        ),
      },
      {
        header: "Glucose Value (mg/dl)",
        key: "value",
        width: getColumnWidth(
          "Glucose Value (mg/dl)",
          exportRows.map((row) => row.value),
        ),
      },
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.addRows(exportRows);

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="glucose-readings.xlsx"',
    );

    return res.status(200).send(buffer);
  } catch (error) {
    console.error("Excel export error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

module.exports = {
  createReading,
  getReadings,
  getReadingById,
  deleteReading,
  updateReading,
  exportReadingsCSV,
  exportReadingsExcel,
};
