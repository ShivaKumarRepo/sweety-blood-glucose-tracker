const prisma = require("../config/db");

const calculateStats = (readings) => {
  if (readings.length === 0) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  const values = readings.map((reading) => reading.value);

  const highest = Math.max(...values);
  const lowest = Math.min(...values);

  const total = values.reduce((sum, value) => sum + value, 0);

  const average = Number((total / values.length).toFixed(1));

  return {
    highest,
    lowest,
    average,
    count: readings.length,
  };
};

const getReports = async (req, res) => {
  try {
    const userId = req.user.id;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date is required.",
      });
    }

    // Selected date
    const selectedDate = new Date(`${date}T00:00:00.000Z`);

    if (Number.isNaN(selectedDate.getTime())) {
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

    if (selectedDate > todayUTC) {
      return res.status(400).json({
        success: false,
        message: "Date cannot be in the future.",
      });
    }

    // -----------------------------
    // Daily range
    // -----------------------------
    const dailyStart = selectedDate;

    const dailyEnd = new Date(selectedDate);
    dailyEnd.setUTCDate(dailyEnd.getUTCDate() + 1);

    // -----------------------------
    // Month-to-date range
    // -----------------------------
    const monthStart = new Date(
      Date.UTC(selectedDate.getUTCFullYear(), selectedDate.getUTCMonth(), 1),
    );

    const monthToDateEnd = new Date(selectedDate);
    monthToDateEnd.setUTCDate(monthToDateEnd.getUTCDate() + 1);

    // -----------------------------
    // Previous month range
    // -----------------------------
    const previousMonthStart = new Date(
      Date.UTC(
        selectedDate.getUTCFullYear(),
        selectedDate.getUTCMonth() - 1,
        1,
      ),
    );

    const previousMonthEnd = new Date(
      Date.UTC(selectedDate.getUTCFullYear(), selectedDate.getUTCMonth(), 1),
    );

    // Daily readings
    const dailyReadings = await prisma.reading.findMany({
      where: {
        userId,
        date: {
          gte: dailyStart,
          lt: dailyEnd,
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Month-to-date readings
    const monthToDateReadings = await prisma.reading.findMany({
      where: {
        userId,
        date: {
          gte: monthStart,
          lt: monthToDateEnd,
        },
      },
    });

    // Previous month readings
    const monthlyReadings = await prisma.reading.findMany({
      where: {
        userId,
        date: {
          gte: previousMonthStart,
          lt: previousMonthEnd,
        },
      },
    });

    return res.status(200).json({
      success: true,

      selectedDate: date,

      daily: {
        ...calculateStats(dailyReadings),
        readings: dailyReadings,
      },

      monthToDate: {
        ...calculateStats(monthToDateReadings),
      },

      monthly: {
        ...calculateStats(monthlyReadings),
      },
    });
  } catch (error) {
    console.error("Report error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

module.exports = {
  getReports,
};
