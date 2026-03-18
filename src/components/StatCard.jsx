export default function StatCard({ label, amount, sub, accent, icon, trend }) {
  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-2 animate-slide-up relative overflow-hidden"
      style={{
        backgroundColor: "#fff",
        border: "1.5px solid #e8ddd2",
        boxShadow: "0 2px 12px rgba(26,18,8,0.06)",
      }}
    >
      {/* bg decoration */}
      <div
        className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-10"
        style={{ backgroundColor: accent }}
      />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "#86693e" }}
          >
            {label}
          </p>
          <p
            className="text-2xl font-bold mt-1"
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "#1a1208",
            }}
          >
            {amount}
          </p>
        </div>
        <span className="text-2xl">{icon}</span>
      </div>

      {sub && (
        <p className="text-xs relative z-10" style={{ color: "#a08862" }}>
          {sub}
        </p>
      )}

      {trend !== undefined && (
        <div className="flex items-center gap-1 text-xs relative z-10">
          <span
            className="font-semibold"
            style={{ color: trend >= 0 ? "#c4522a" : "#2d5a3d" }}
          >
            {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(1)}%
          </span>
          <span style={{ color: "#bca88a" }}>vs last period</span>
        </div>
      )}
    </div>
  );
}
