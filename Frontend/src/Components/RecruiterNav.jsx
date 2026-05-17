import ThemeToggle from "./ThemeToggle";

export default function RecruiterNav({ user, onLogout, theme, onToggleTheme }) {
  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-600 text-white grid place-items-center font-bold">
            HL
          </div>
          <div>
            <p className="font-bold text-gray-900">HireLens</p>
            <p className="text-xs text-gray-500">Recruiter workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-gray-900">{user?.name || "Recruiter"}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
