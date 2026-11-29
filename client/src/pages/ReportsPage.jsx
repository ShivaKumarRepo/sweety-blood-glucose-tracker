import { useEffect, useState } from "react";
import { getReports } from "../services/reportService";
import {
  formatReadingDate,
  getTimeSlotLabel,
  getTodayDate,
} from "../utils/readingUtils";
import GlucoseTrendChart from "../components/GlucoseTrendChart";

const emptyReport = {
  highest: null,
  lowest: null,
  average: null,
  count: 0,
};

function StatCard({ label, value, unit = "mg/dl" }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <div className="mt-2 flex items-end gap-1">
        <span className="text-2xl font-bold text-slate-900">
          {value ?? "—"}
        </span>

        {value !== null && label !== "Readings" && (
          <span className="mb-1 text-xs text-slate-400">{unit}</span>
        )}
      </div>
    </div>
  );
}

function ReportSection({ title, description, report }) {
  const data = report || emptyReport;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-5">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>

        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Highest" value={data.highest} />

        <StatCard label="Lowest" value={data.lowest} />

        <StatCard label="Average" value={data.average} />

        <StatCard label="Readings" value={data.count} />
      </div>

      {data.count === 0 && (
        <div className="border-t border-slate-100 px-6 py-5 text-sm text-slate-500">
          No readings available for this period.
        </div>
      )}
    </section>
  );
}

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());

  const [report, setReport] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReport = async (date) => {
    try {
      setLoading(true);
      setError("");

      const response = await getReports(date);

      setReport(response);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load report.");

      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport(selectedDate);
  }, [selectedDate]);

  return (
    <div className="space-y-8">
      {/* Heading */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-blue-600">Insights</p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Reports
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review your daily and monthly glucose statistics.
          </p>
        </div>

        <div className="w-full sm:w-auto">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Report date
          </label>

          <input
            type="date"
            value={selectedDate}
            max={getTodayDate()}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:w-52"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-sm">
          Loading report...
        </div>
      ) : report ? (
        <>
          {/* Daily */}

          <ReportSection
            title="Daily report"
            description={`Statistics for ${formatReadingDate(selectedDate)}`}
            report={report.daily}
          />

          {/* Daily Glucose Trend Chart */}
          {report.daily?.readings?.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-5">
                <h2 className="text-lg font-semibold text-slate-900">
                  Daily glucose trend
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Glucose changes across your recorded time slots.
                </p>
              </div>

              <div className="p-6">
                <GlucoseTrendChart readings={report.daily.readings} />
              </div>
            </section>
          )}

          {/* Daily readings */}

          {report.daily?.readings?.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-5">
                <h2 className="text-lg font-semibold text-slate-900">
                  Daily readings
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Individual readings recorded on the selected date.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-6 py-4">Time slot</th>

                      <th className="px-6 py-4">Glucose</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {report.daily.readings.map((reading) => (
                      <tr key={reading.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 text-sm font-medium text-slate-700">
                          {getTimeSlotLabel(reading.timeSlot)}
                        </td>

                        <td className="px-6 py-4">
                          <span className="font-semibold text-slate-900">
                            {reading.value}
                          </span>

                          <span className="ml-1 text-xs text-slate-400">
                            mg/dl
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Month to date */}

          <ReportSection
            title="Month-to-date"
            description="From the first day of the selected month through the selected date."
            report={report.monthToDate}
          />

          {/* Previous month */}

          <ReportSection
            title="Previous month"
            description="Statistics for the complete previous calendar month."
            report={report.monthly}
          />
        </>
      ) : null}
    </div>
  );
}
