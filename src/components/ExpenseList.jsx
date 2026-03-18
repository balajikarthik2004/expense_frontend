import { Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import {
  getCategoryById,
  formatCurrency,
  formatDate,
  groupByDate,
  totalAmount,
} from "../utils";

function ExpenseItem({ expense, onEdit, onDelete }) {
  const cat = getCategoryById(expense.category);
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:scale-[1.01] group"
      style={{
        backgroundColor: "#faf7f2",
        border: "1px solid #e8ddd2",
      }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
        style={{ backgroundColor: `${cat.color}18`, border: `1.5px solid ${cat.color}33` }}
      >
        {cat.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className="font-semibold text-sm truncate"
          style={{ color: "#1a1208" }}
        >
          {expense.description}
        </p>
        <p className="text-xs truncate" style={{ color: "#a08862" }}>
          {cat.label}
          {expense.note ? ` · ${expense.note}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span
          className="font-bold text-sm"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            color: "#c4522a",
          }}
        >
          {formatCurrency(expense.amount)}
        </span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(expense)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-cobalt hover:text-white"
            style={{ color: "#1a3a6b", backgroundColor: "#e8f0fb" }}
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={() => onDelete(expense._id)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-rust hover:text-white"
            style={{ color: "#c4522a", backgroundColor: "#fef0eb" }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

function DateGroup({ date, expenses, onEdit, onDelete }) {
  const [open, setOpen] = useState(true);
  const total = totalAmount(expenses);

  return (
    <div className="animate-slide-up">
      <button
        className="w-full flex items-center justify-between px-2 py-2 mb-2 rounded-lg transition-all hover:bg-parchment"
        onClick={() => setOpen(!open)}
        style={{ color: "#574223" }}
      >
        <div className="flex items-center gap-2">
          {open ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          <span className="text-sm font-semibold">{formatDate(date)}</span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ backgroundColor: "#e8ddd2", color: "#86693e" }}
          >
            {expenses.length} item{expenses.length !== 1 ? "s" : ""}
          </span>
        </div>
        <span
          className="text-sm font-bold"
          style={{ fontFamily: "'JetBrains Mono', monospace", color: "#1a1208" }}
        >
          {formatCurrency(total)}
        </span>
      </button>

      {open && (
        <div className="space-y-2 mb-4 pl-1">
          {expenses.map((exp) => (
            <ExpenseItem
              key={exp._id}
              expense={exp}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExpenseList({ expenses, onEdit, onDelete, searchQuery }) {
  let filtered = expenses;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = expenses.filter(
      (e) =>
        e.description.toLowerCase().includes(q) ||
        e.note?.toLowerCase().includes(q) ||
        getCategoryById(e.category).label.toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
        <span className="text-5xl mb-4">📭</span>
        <p
          className="text-lg font-semibold"
          style={{ fontFamily: "'Playfair Display', serif", color: "#574223" }}
        >
          {searchQuery ? "No matching expenses" : "No expenses yet"}
        </p>
        <p className="text-sm mt-1" style={{ color: "#a08862" }}>
          {searchQuery
            ? "Try a different search term"
            : "Add your first expense to get started"}
        </p>
      </div>
    );
  }

  const groups = groupByDate(filtered);

  return (
    <div className="space-y-1">
      {groups.map(([date, exps]) => (
        <DateGroup
          key={date}
          date={date}
          expenses={exps}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
