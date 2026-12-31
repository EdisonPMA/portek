import { FaEdit, FaTrash, FaEye } from "react-icons/fa";

function formatCell(value) {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string" && /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg|jfif)/i.test(value)) {
    return <img src={value} alt="" className="w-9 h-9 rounded-lg object-cover border border-portek-border" />;
  }
  if (typeof value === "string" && value.length > 45) return value.slice(0, 45) + "…";
  return String(value);
}

function StatusBadge({ value }) {
  const v = String(value).toLowerCase();
  const isAvail   = v === "available" || v === "true" || v === "yes" || v === "completed";
  const isBusy    = v === "busy" || v === "in progress";
  const isArchived = v === "archived" || v === "false" || v === "no";

  if (isAvail)   return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />{value}</span>;
  if (isBusy)    return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-[11px] font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />{value}</span>;
  if (isArchived) return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-portek-border/40 text-portek-muted border border-portek-border text-[11px] font-semibold">{value}</span>;
  return <span className="text-white/80 text-sm">{value}</span>;
}

const STATUS_COLS = ["availability_status", "status", "published", "featured", "current_job"];

export default function DataTable({ columns, rows, onEdit, onDelete, extraActions }) {
  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-portek-border bg-portek-card p-16 text-center">
        <div className="w-14 h-14 rounded-2xl bg-portek-green/10 flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl text-portek-green/60">∅</span>
        </div>
        <p className="text-white font-medium">No records yet</p>
        <p className="text-portek-muted text-sm mt-1">Create your first entry using the button above.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-portek-border bg-portek-card overflow-hidden">
      {/* Desktop */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-portek-border">
              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-widest text-portek-muted w-10">#</th>
              {columns.map((col) => (
                <th key={col} className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-widest text-portek-muted whitespace-nowrap">
                  {col.replace(/_/g, " ")}
                </th>
              ))}
              <th className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-widest text-portek-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-portek-border/50">
            {rows.map((row, idx) => (
              <tr key={row.id} className="hover:bg-white/[0.02] transition-colors group">
                <td className="px-5 py-3.5 text-portek-muted text-xs">{idx + 1}</td>
                {columns.map((col) => (
                  <td key={col} className="px-5 py-3.5 text-white/90 whitespace-nowrap max-w-[220px] truncate">
                    {STATUS_COLS.includes(col)
                      ? <StatusBadge value={row[col] ?? "—"} />
                      : formatCell(row[col])
                    }
                  </td>
                ))}
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                    {extraActions?.(row)}
                    <button onClick={() => onEdit(row)}
                      className="p-2 rounded-lg text-portek-green hover:bg-portek-green/10 transition-colors" title="Edit">
                      <FaEdit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => onDelete(row)}
                      className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors" title="Delete">
                      <FaTrash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="sm:hidden divide-y divide-portek-border/50">
        {rows.map((row, idx) => (
          <div key={row.id} className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-portek-muted text-xs">#{idx + 1}</span>
              <div className="flex items-center gap-1">
                {extraActions?.(row)}
                <button onClick={() => onEdit(row)} className="p-2 rounded-lg text-portek-green hover:bg-portek-green/10 transition-colors">
                  <FaEdit className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => onDelete(row)} className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors">
                  <FaTrash className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {columns.slice(0, 4).map((col) => (
              <div key={col} className="flex items-center gap-2">
                <span className="text-portek-muted text-[10px] uppercase tracking-wide shrink-0 w-24">{col.replace(/_/g, " ")}</span>
                <span className="text-white/90 text-sm truncate flex-1">
                  {STATUS_COLS.includes(col) ? <StatusBadge value={row[col] ?? "—"} /> : formatCell(row[col])}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Footer count */}
      <div className="px-5 py-3 border-t border-portek-border/50 flex items-center justify-between">
        <p className="text-portek-muted text-xs">Showing {rows.length} record{rows.length !== 1 ? "s" : ""}</p>
      </div>
    </div>
  );
}
