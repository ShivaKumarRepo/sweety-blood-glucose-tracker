import { useEffect, useMemo, useState } from "react";

import Button from "../components/Button";

import {
  createReading,
  deleteReading,
  exportReadingsExcel,
  getReadings,
  updateReading,
} from "../services/readingService";

import {
  formatReadingDate,
  getTimeSlotLabel,
  getTodayDate,
  TIME_SLOTS,
} from "../utils/readingUtils";

const initialForm = {
  date: getTodayDate(),
  timeSlot: "MORNING_FASTING",
  value: "",
};

export default function ReadingsPage() {
  const [readings, setReadings] = useState([]);
  const [formData, setFormData] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const today = getTodayDate();

  const loadReadings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getReadings();

      setReadings(response.readings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load glucose readings.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReadings();
  }, []);

  const todayReadings = useMemo(() => {
    return readings.filter(
      (reading) => reading.date?.substring(0, 10) === today,
    );
  }, [readings, today]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const resetForm = () => {
    setFormData({
      date: getTodayDate(),
      timeSlot: "MORNING_FASTING",
      value: "",
    });

    setEditingId(null);
  };

  const validateForm = () => {
    if (!formData.value) {
      return "Please enter a glucose value.";
    }

    const value = Number(formData.value);

    if (!Number.isInteger(value) || value < 40 || value > 600) {
      return "Value must be between 40 and 600 mg/dl.";
    }

    if (formData.date > today) {
      return "Date cannot be in the future.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      date: formData.date,
      timeSlot: formData.timeSlot,
      value: Number(formData.value),
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await updateReading(editingId, payload);

        setSuccess("Reading updated successfully.");
      } else {
        await createReading(payload);

        setSuccess("Reading added successfully.");
      }

      resetForm();

      await loadReadings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save glucose reading.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (reading) => {
    setEditingId(reading.id);

    setFormData({
      date: reading.date.substring(0, 10),
      timeSlot: reading.timeSlot,
      value: String(reading.value),
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (reading) => {
    const confirmed = window.confirm(
      `Delete the ${getTimeSlotLabel(
        reading.timeSlot,
      )} reading from ${formatReadingDate(reading.date)}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteReading(reading.id);

      setSuccess("Reading deleted successfully.");

      if (editingId === reading.id) {
        resetForm();
      }

      await loadReadings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete reading.");
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      setError("");

      const response = await exportReadingsExcel();

      const url = window.URL.createObjectURL(
        new Blob([response.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
      );

      const link = document.createElement("a");

      link.href = url;
      link.download = "glucose-readings.xlsx";

      document.body.appendChild(link);

      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to export readings.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page heading */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-teal-700">
            Glucose tracking
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Readings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Record and manage your daily blood glucose readings.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={exporting || readings.length === 0}
          className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {exporting ? "Exporting..." : "Export Excel"}
        </button>
      </div>

      {/* Messages */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {success}
        </div>
      )}

      {/* Summary */}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Today's readings</p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {todayReadings.length}
            <span className="ml-1 text-base font-medium text-slate-400">
              / 4
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total readings</p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {readings.length}
          </p>
        </div>
      </div>

      {/* Add / edit form */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            {editingId ? "Edit reading" : "Add new reading"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Enter a whole number between 40 and 600 mg/dl.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-5 p-6 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Date
            </label>

            <input
              type="date"
              name="date"
              max={today}
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Time slot
            </label>

            <select
              name="timeSlot"
              value={formData.timeSlot}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Glucose value
            </label>

            <div className="relative">
              <input
                type="number"
                name="value"
                min="40"
                max="600"
                step="1"
                placeholder="e.g. 110"
                value={formData.value}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-16 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
              />

              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                mg/dl
              </span>
            </div>
          </div>

          <div className="flex gap-3 md:col-span-3">
            <Button type="submit" loading={saving} className="min-w-36">
              {editingId ? "Update reading" : "Add reading"}
            </Button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Reading history */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Reading history
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your most recent readings are shown first.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading readings...
          </div>
        ) : readings.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-medium text-slate-700">No readings yet</p>

            <p className="mt-1 text-sm text-slate-400">
              Add your first glucose reading above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-4">Date</th>

                  <th className="px-6 py-4">Time slot</th>

                  <th className="px-6 py-4">Glucose</th>

                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {readings.map((reading) => (
                  <tr key={reading.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">
                      {formatReadingDate(reading.date)}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {getTimeSlotLabel(reading.timeSlot)}
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-900">
                        {reading.value}
                      </span>

                      <span className="ml-1 text-xs text-slate-400">mg/dl</span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(reading)}
                          className="rounded-lg px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(reading)}
                          className="rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
