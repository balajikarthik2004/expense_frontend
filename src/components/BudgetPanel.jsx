import { useState } from "react";
import { Target, ChevronDown, ChevronUp } from "lucide-react";
import { CATEGORIES, formatCurrency, groupByCategory } from "../utils";

export default function BudgetPanel({ budgets, onSave, expenses }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(budgets);

  const categoryTotals = groupByCategory(expenses);
  const catMap = {};
  categoryTotals.forEach((c) => {
    catMap[c.id] = c.amount;
  });

  const handleSave = () => {
    onSave(local);
    setEditing(false);
  };

  const totalBudget = Object.values(local).reduce((s, v) => s + (Number(v) || 0), 0);
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const overallPct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ border: "1.5px solid #e8ddd2", backgroundColor: "#fff" }}
    >
      <button
        className="w-full flex items-center justify-between px-5 py-4 transition-all hover:bg-parchment"
        onClick={() => setOpen(!open)}
        style={{ color: "#1a1208" }}
      >
        <div className="flex items-center gap-2">
          <Target size={18} style={{ color: "#2d5a3d" }} />
          <span
            className="font-semibold text-sm"
            style={{ fontFamily: "'Playfair Display',serif" }}
          >
            Budget Tracker
          </span>
          {totalBudget > 0 && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: overallPct > 90 ? "#fef0eb" : "#f0f7f0",
                color: overallPct > 90 ? "#c4522a" : "#2d5a3d",
              }}
            >
              {overallPct.toFixed(0)}% used
            </span>
          )}
        </div>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4 animate-fade-in">
          {/* Overall bar */}
          {totalBudget > 0 && (
            <div>
              <div className="flex justify-between text-xs mb-1" style={{ color: "#a08862" }}>
                <span>Overall: {formatCurrency(totalSpent)}</span>
                <span>of {formatCurrency(totalBudget)}</span>
              </div>
              <div
                className="h-2.5 rounded-full overflow-hidden"
                style={{ backgroundColor: "#e8ddd2" }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${overallPct}%`,
                    backgroundColor: overallPct > 90 ? "#c4522a" : "#2d5a3d",
                  }}
                />
              </div>
            </div>
          )}

          {/* Per-category budgets */}
          <div className="space-y-3">
            {CATEGORIES.map((cat) => {
              const budget = Number(local[cat.id]) || 0;
              const spent = catMap[cat.id] || 0;
              const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
              const over = budget > 0 && spent > budget;

              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: "#574223" }}>
                      <span>{cat.icon}</span>
                      <span className="font-medium">{cat.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {editing ? (
                        <input
                          type="number"
                          min="0"
                          placeholder="Set budget"
                          value={local[cat.id] || ""}
                          onChange={(e) =>
                            setLocal({ ...local, [cat.id]: e.target.value })
                          }
                          className="w-24 text-xs px-2 py-1 rounded-lg focus:outline-none text-right"
                          style={{
                            backgroundColor: "#f0e8d8",
                            border: "1px solid #d4c4b0",
                            fontFamily: "'JetBrains Mono',monospace",
                            color: "#1a1208",
                          }}
                        />
                      ) : (
                        <span
                          className="text-xs"
                          style={{
                            color: over ? "#c4522a" : "#a08862",
                            fontFamily: "'JetBrains Mono',monospace",
                          }}
                        >
                          {formatCurrency(spent)}
                          {budget > 0 && ` / ${formatCurrency(budget)}`}
                        </span>
                      )}
                    </div>
                  </div>
                  {budget > 0 && !editing && (
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: "#e8ddd2" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: over ? "#c4522a" : cat.color,
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            {editing ? (
              <>
                <button
                  onClick={handleSave}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all hover:opacity-90"
                  style={{ backgroundColor: "#2d5a3d", color: "#fff" }}
                >
                  Save Budgets
                </button>
                <button
                  onClick={() => {
                    setLocal(budgets);
                    setEditing(false);
                  }}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
                  style={{ backgroundColor: "#f0e8d8", color: "#574223" }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all hover:opacity-90"
                style={{ backgroundColor: "#f0e8d8", color: "#574223" }}
              >
                Set Budgets
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
