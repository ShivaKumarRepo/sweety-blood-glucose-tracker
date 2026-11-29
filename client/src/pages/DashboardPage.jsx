import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getReports } from "../services/reportService";
import { getTodayDate } from "../utils/readingUtils";

export default function DashboardPage() {
  const { user } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getReports(getTodayDate());

        setReport(response);
      } catch (err) {
        console.error("Dashboard report error:", err);

        setError(
          err.response?.data?.message || "Unable to load today's summary.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const todayCount = report?.daily?.count ?? 0;
  const todayAverage = report?.daily?.average ?? null;

  return (
    <div className="space-y-8">
      {/* Heading */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-teal-700">
          Overview
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Dashboard
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          Track and review your blood glucose readings.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {/* Today's readings */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-7">
          <p className="text-sm font-semibold text-slate-600">
            Today's readings
          </p>

          <p className="mt-4 text-4xl font-bold leading-none tracking-tight text-slate-900">
            {loading ? (
              "—"
            ) : (
              <>
                {todayCount}
                <span className="ml-2 text-base font-medium text-slate-400">
                  / 4
                </span>
              </>
            )}
          </p>

          <p className="mt-3 text-sm text-slate-500">
            Up to 4 readings per day
          </p>
        </article>

        {/* Today's average */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-7">
          <p className="text-sm font-semibold text-slate-600">
            Today's average
          </p>

          <p className="mt-4 text-4xl font-bold leading-none tracking-tight text-slate-900">
            {loading ? "—" : todayAverage !== null ? todayAverage : "—"}
          </p>

          <p className="mt-3 text-sm text-slate-500">mg/dl</p>
        </article>

        {/* Account */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-7">
          <p className="text-sm font-semibold text-slate-600">Account</p>

          <p className="mt-4 truncate text-xl font-semibold tracking-tight text-slate-900">
            {user?.name}
          </p>

          <p className="mt-2 truncate text-sm text-slate-500">{user?.email}</p>
        </article>
      </div>

      {/* Add reading */}
      <section className="rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-50 to-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Record your glucose reading
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Add fasting or after-meal glucose readings.
            </p>
          </div>

          <Link
            to="/readings"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200"
          >
            Add reading
          </Link>
        </div>
      </section>
    </div>
  );
}
