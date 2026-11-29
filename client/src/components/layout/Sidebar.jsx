import { NavLink } from "react-router-dom";

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
  },
  {
    name: "Readings",
    path: "/readings",
  },
  {
    name: "Reports",
    path: "/reports",
  },
];

export default function Sidebar() {
  return (
    <aside className="hidden h-screen w-64 shrink-0 overflow-hidden border-r border-slate-200 bg-white lg:block">
      <div className="flex h-20 items-center border-b border-slate-100 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 font-bold text-white">
            S
          </div>

          <div>
            <p className="font-bold text-slate-900">Sweety</p>

            <p className="text-xs text-slate-400">Glucose Tracker</p>
          </div>
        </div>
      </div>

      <nav className="space-y-1 p-4">
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `block rounded-xl px-4 py-3 text-base font-medium transition ${
                isActive
                  ? "bg-teal-50 text-teal-800"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
