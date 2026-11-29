const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

// ---------------------------------------------
// Demo user
// ---------------------------------------------
const DEMO_USER = {
  name: "Demo User",
  email: "demo@example.com",
  password: "Demo@12345",
};

// ---------------------------------------------
// Helper: convert YYYY-MM-DD to UTC Date
// ---------------------------------------------
const toDate = (date) => {
  return new Date(`${date}T00:00:00.000Z`);
};

// ---------------------------------------------
// Sample glucose readings
// ---------------------------------------------
const sampleReadings = [
  // -------------------------------------------
  // Selected/current month - November 2026
  // -------------------------------------------

  {
    date: "2026-11-05",
    timeSlot: "MORNING_FASTING",
    value: 92,
  },
  {
    date: "2026-11-05",
    timeSlot: "AFTER_BREAKFAST",
    value: 138,
  },
  {
    date: "2026-11-05",
    timeSlot: "AFTER_LUNCH",
    value: 142,
  },
  {
    date: "2026-11-05",
    timeSlot: "AFTER_DINNER",
    value: 125,
  },

  {
    date: "2026-11-10",
    timeSlot: "MORNING_FASTING",
    value: 96,
  },
  {
    date: "2026-11-10",
    timeSlot: "AFTER_BREAKFAST",
    value: 145,
  },
  {
    date: "2026-11-10",
    timeSlot: "AFTER_LUNCH",
    value: 135,
  },
  {
    date: "2026-11-10",
    timeSlot: "AFTER_DINNER",
    value: 122,
  },

  {
    date: "2026-11-15",
    timeSlot: "MORNING_FASTING",
    value: 90,
  },
  {
    date: "2026-11-15",
    timeSlot: "AFTER_BREAKFAST",
    value: 150,
  },
  {
    date: "2026-11-15",
    timeSlot: "AFTER_LUNCH",
    value: 140,
  },
  {
    date: "2026-11-15",
    timeSlot: "AFTER_DINNER",
    value: 118,
  },

  {
    date: "2026-11-20",
    timeSlot: "MORNING_FASTING",
    value: 94,
  },
  {
    date: "2026-11-20",
    timeSlot: "AFTER_BREAKFAST",
    value: 148,
  },
  {
    date: "2026-11-20",
    timeSlot: "AFTER_LUNCH",
    value: 132,
  },
  {
    date: "2026-11-20",
    timeSlot: "AFTER_DINNER",
    value: 120,
  },

  // -------------------------------------------
  // Current date - November 29, 2026
  // Useful for Daily Report + Recharts
  // -------------------------------------------

  {
    date: "2026-11-29",
    timeSlot: "MORNING_FASTING",
    value: 95,
  },
  {
    date: "2026-11-29",
    timeSlot: "AFTER_BREAKFAST",
    value: 145,
  },
  {
    date: "2026-11-29",
    timeSlot: "AFTER_LUNCH",
    value: 130,
  },
  {
    date: "2026-11-29",
    timeSlot: "AFTER_DINNER",
    value: 120,
  },

  // -------------------------------------------
  // Previous month - October 2026
  // Useful for Previous Month report
  // -------------------------------------------

  {
    date: "2026-10-05",
    timeSlot: "MORNING_FASTING",
    value: 88,
  },
  {
    date: "2026-10-05",
    timeSlot: "AFTER_BREAKFAST",
    value: 140,
  },
  {
    date: "2026-10-05",
    timeSlot: "AFTER_LUNCH",
    value: 135,
  },
  {
    date: "2026-10-05",
    timeSlot: "AFTER_DINNER",
    value: 115,
  },

  {
    date: "2026-10-15",
    timeSlot: "MORNING_FASTING",
    value: 91,
  },
  {
    date: "2026-10-15",
    timeSlot: "AFTER_BREAKFAST",
    value: 152,
  },
  {
    date: "2026-10-15",
    timeSlot: "AFTER_LUNCH",
    value: 138,
  },
  {
    date: "2026-10-15",
    timeSlot: "AFTER_DINNER",
    value: 121,
  },

  {
    date: "2026-10-25",
    timeSlot: "MORNING_FASTING",
    value: 89,
  },
  {
    date: "2026-10-25",
    timeSlot: "AFTER_BREAKFAST",
    value: 143,
  },
  {
    date: "2026-10-25",
    timeSlot: "AFTER_LUNCH",
    value: 136,
  },
  {
    date: "2026-10-25",
    timeSlot: "AFTER_DINNER",
    value: 119,
  },
];

// ---------------------------------------------
// Seed function
// ---------------------------------------------
async function main() {
  console.log("Starting database seed...");

  // Hash demo password
  const hashedPassword = await bcrypt.hash(DEMO_USER.password, 10);

  // Create user if it doesn't exist.
  // If it already exists, update its demo details.
  const user = await prisma.user.upsert({
    where: {
      email: DEMO_USER.email,
    },

    update: {
      name: DEMO_USER.name,
      password: hashedPassword,
    },

    create: {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      password: hashedPassword,
    },
  });

  console.log(`Demo user ready: ${user.email}`);

  // -------------------------------------------
  // Create/update sample readings
  // -------------------------------------------
  for (const reading of sampleReadings) {
    const readingDate = toDate(reading.date);

    await prisma.reading.upsert({
      where: {
        userId_date_timeSlot: {
          userId: user.id,
          date: readingDate,
          timeSlot: reading.timeSlot,
        },
      },

      update: {
        value: reading.value,
      },

      create: {
        userId: user.id,
        date: readingDate,
        timeSlot: reading.timeSlot,
        value: reading.value,
      },
    });
  }

  console.log(`${sampleReadings.length} sample readings seeded successfully.`);

  console.log("");
  console.log("Demo login credentials:");
  console.log("----------------------------");
  console.log(`Email: ${DEMO_USER.email}`);
  console.log(`Password: ${DEMO_USER.password}`);
  console.log("----------------------------");

  console.log("");
  console.log("Database seed completed.");
}

// ---------------------------------------------
// Run seed
// ---------------------------------------------
main()
  .catch((error) => {
    console.error("Database seed failed:");
    console.error(error);

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
