export const TIME_SLOTS = [
  {
    value: "MORNING_FASTING",
    label: "Morning (fasting)",
  },
  {
    value: "AFTER_BREAKFAST",
    label: "After breakfast",
  },
  {
    value: "AFTER_LUNCH",
    label: "After lunch",
  },
  {
    value: "AFTER_DINNER",
    label: "After dinner",
  },
];

export const getTimeSlotLabel = (value) => {
  return TIME_SLOTS.find((slot) => slot.value === value)?.label || value;
};

export const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const formatReadingDate = (date) => {
  if (!date) return "-";

  const [year, month, day] = date.substring(0, 10).split("-");

  return `${day}/${month}/${year}`;
};
