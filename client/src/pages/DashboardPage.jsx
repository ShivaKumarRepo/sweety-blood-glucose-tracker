import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-medium text-teal-700">Overview</p>

        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Track and review your blood glucose readings.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Today's readings</p>

          <p className="mt-3 text-3xl font-bold text-slate-900">—</p>

          <p className="mt-2 text-xs text-slate-400">
            Up to 4 readings per day
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Today's average</p>

          <p className="mt-3 text-3xl font-bold text-slate-900">—</p>

          <p className="mt-2 text-xs text-slate-400">mg/dl</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Account</p>

          <p className="mt-3 truncate text-lg font-semibold text-slate-900">
            {user?.name}
          </p>

          <p className="mt-1 truncate text-sm text-slate-400">{user?.email}</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Record your glucose reading
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Add fasting or after-meal glucose readings.
            </p>
          </div>

          <Link
            to="/readings"
            className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            Add reading
          </Link>
        </div>
      </div>
    </div>
  );
}
