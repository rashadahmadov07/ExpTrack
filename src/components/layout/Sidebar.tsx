"use client";

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 p-6 flex-col">
      <h1 className="text-2xl font-bold text-blue-600 mb-10">
        ExpTrack.
      </h1>

      <p className="text-xs font-semibold text-slate-400 mb-4">
        MENU
      </p>

      <nav className="space-y-2">
        {["Dashboard", "Subscriptions", "Transactions", "Analytics", "Settings"].map(
          (item, index) => (
            <div
              key={item}
              className={`p-3 rounded-lg cursor-pointer ${
                index === 0
                  ? "bg-blue-50 text-blue-600 font-semibold"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {item}
            </div>
          )
        )}
      </nav>

      <div className="mt-auto text-xs text-slate-400">
        ExpTrack © 2026
      </div>
    </aside>
  );
}