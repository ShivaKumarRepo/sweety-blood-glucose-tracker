import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", {
      replace: true,
    });
  };

  return (
    <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
      <div className="min-w-0">
        <p className="text-sm text-slate-500">Welcome back</p>

        <h2 className="truncate font-semibold text-slate-900">{user?.name}</h2>
      </div>

      <div className="flex shrink-0 items-center gap-4">
        <div className="hidden max-w-56 text-right sm:block">
          <p className="truncate text-sm font-medium text-slate-700">{user?.name}</p>

          <p className="truncate text-xs text-slate-400">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
