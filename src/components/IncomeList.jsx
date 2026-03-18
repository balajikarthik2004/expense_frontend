import { useState } from "react";
import { Pencil, Trash2, TrendingUp } from "lucide-react";
import { getIncomeCategoryById, formatCurrency, formatDate, totalAmount, groupByDate } from "../utils";

function IncomeItem({ item, onEdit, onDelete }) {
  const cat = getIncomeCategoryById(item.category);
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:scale-[1.01] group"
      style={{ backgroundColor: "#f0f7f0", border: "1px solid #c8dfc8" }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
        style={{ backgroundColor: `${cat.color}18`, border: `1.5px solid ${cat.color}33` }}>
        {cat.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate" style={{ color: "#1a1208" }}>{item.description}</p>
        <p className="text-xs truncate" style={{ color: "#5a8a6a" }}>{cat.label}{item.note ? ` · ${item.note}` : ""}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="font-bold text-sm" style={{ fontFamily: "'JetBrains Mono',monospace", color: "#2d5a3d" }}>
          +{formatCurrency(item.amount)}
        </span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(item)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ color: "#1a3a6b", backgroundColor: "#e8f0fb" }}>
            <Pencil size={13} />
          </button>
          <button onClick={() => onDelete(item._id)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ color: "#c4522a", backgroundColor: "#fef0eb" }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function IncomeList({ income, onEdit, onDelete, period }) {
  if (income.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
        <TrendingUp size={40} className="mb-3" style={{ color: "#c8dfc8" }} />
        <p className="text-lg font-semibold" style={{ fontFamily: "'Playfair Display',serif", color: "#574223" }}>No income recorded</p>
        <p className="text-sm mt-1" style={{ color: "#a08862" }}>Add your income entries to track cash flow</p>
      </div>
    );
  }

  const groups = groupByDate(income);

  return (
    <div className="space-y-1">
      {groups.map(([date, items]) => (
        <div key={date} className="animate-slide-up">
          <div className="flex items-center justify-between px-2 py-2 mb-2">
            <span className="text-sm font-semibold" style={{ color: "#574223" }}>{formatDate(date)}</span>
            <span className="text-sm font-bold" style={{ fontFamily: "'JetBrains Mono',monospace", color: "#2d5a3d" }}>
              +{formatCurrency(totalAmount(items))}
            </span>
          </div>
          <div className="space-y-2 mb-3 pl-1">
            {items.map((item) => (
              <IncomeItem key={item._id} item={item} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
