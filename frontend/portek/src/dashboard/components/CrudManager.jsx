import { useState, useEffect, useCallback } from "react";
import { getAll, create, update, remove } from "../../services/api";
import { useAppSettings } from "../../context/AppSettingsContext";
import DataTable from "./DataTable";
import Modal from "./Modal";
import FileUploadField from "./FileUploadField";
import {
  FaPlus, FaSearch, FaEdit, FaTrash, FaEye,
  FaUser, FaBriefcase, FaRocket, FaSmile, FaCode,
  FaCheckCircle,
} from "react-icons/fa";

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const uploadTypes = ["image", "video", "file", "icon"];

const inputClass =
  "w-full mt-1.5 bg-portek-bg border border-portek-border rounded-xl px-3.5 py-2.5 text-white text-sm outline-none focus:border-portek-green/50 focus:ring-1 focus:ring-portek-green/20 placeholder:text-portek-muted/50 transition-colors";

function buildEmptyForm(fields) {
  const f = {};
  fields.forEach((field) => { f[field.name] = field.type === "checkbox" ? false : ""; });
  return f;
}

function StatusPill({ value }) {
  if (value === null || value === undefined) return null;
  const v = String(value).toLowerCase();
  if (v === "available" || v === "true" || v === "yes" || v === "completed")
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />{value}</span>;
  if (v === "busy" || v === "in progress")
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-[10px] font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />{value}</span>;
  return <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-portek-border/40 text-portek-muted border border-portek-border text-[10px] font-semibold">{value}</span>;
}

/* ─────────────────────────────────────────────
   Card component — shown when entity has photo/image
───────────────────────────────────────────── */
function EntityCard({ row, config, onEdit, onDelete }) {
  const photoField = config.fields.find(
    (f) => f.type === "image" && (f.name === "photo" || f.name === "cover_image" || f.name === "company_logo")
  );
  const photoUrl = photoField ? row[photoField.name] : null;

  const nameField   = ["full_name", "title", "name", "client_name", "company", "institution"].find((k) => row[k]);
  const subField    = ["profession", "category", "position", "degree", "platform", "issuer"].find((k) => row[k]);
  const statusField = ["availability_status", "status", "featured", "published"].find((k) => row[k] !== undefined);
  const bioField    = ["bio", "short_description", "excerpt", "message", "description"].find((k) => row[k]);

  const stats = [
    row.years_experience != null && { icon: FaRocket,       label: `${row.years_experience} yrs` },
    row.projects_completed != null && { icon: FaBriefcase,  label: row.projects_completed },
    row.happy_clients != null && { icon: FaSmile,           label: row.happy_clients },
    row.percentage != null && { icon: FaCode,               label: `${row.percentage}%` },
    row.rating != null && { icon: FaCheckCircle,            label: `★ ${row.rating}` },
  ].filter(Boolean);

  return (
    <div className="bg-portek-card border border-portek-border rounded-2xl p-5 hover:border-portek-green/30 hover:shadow-[0_0_30px_rgba(0,209,102,0.07)] transition-all duration-300 flex flex-col gap-4">

      {/* Top: photo + name + status */}
      <div className="flex items-start gap-4">
        {photoUrl ? (
          <img src={photoUrl} alt={row[nameField]} className="w-14 h-14 rounded-full object-cover object-top border-2 border-portek-green/30 shrink-0" />
        ) : (
          <div className="w-14 h-14 rounded-full bg-portek-green/10 border border-portek-green/20 flex items-center justify-center shrink-0">
            <FaUser className="w-6 h-6 text-portek-green/60" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          {statusField && <div className="mb-1"><StatusPill value={row[statusField]} /></div>}
          <p className="font-bold text-white text-sm leading-tight truncate">{row[nameField] || "—"}</p>
          {subField && <p className="text-portek-muted text-xs mt-0.5 truncate">{row[subField]}</p>}
        </div>
      </div>

      {/* Bio snippet */}
      {bioField && row[bioField] && (
        <p className="text-portek-muted text-xs leading-relaxed line-clamp-2">{row[bioField]}</p>
      )}

      {/* Stats row */}
      {stats.length > 0 && (
        <div className="flex items-center gap-3 flex-wrap">
          {stats.map(({ icon: Icon, label }) => (
            <span key={label} className="inline-flex items-center gap-1 text-portek-muted text-xs">
              <Icon className="w-3 h-3 text-portek-green/70" />{label}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-auto pt-2 border-t border-portek-border/50">
        <button onClick={() => onEdit(row)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-portek-green/10 text-portek-green border border-portek-green/20 text-xs font-semibold hover:bg-portek-green/20 transition-colors">
          <FaEdit className="w-3 h-3" /> Edit
        </button>
        <button onClick={() => onDelete(row)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-semibold hover:bg-red-500/20 transition-colors">
          <FaTrash className="w-3 h-3" /> Delete
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Form inside Modal
───────────────────────────────────────────── */
function EntityForm({ fields, form, onChange, selectOptions }) {
  const { t } = useAppSettings();

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {fields.map((field) => {
        const isFull = field.type === "textarea" || (uploadTypes.includes(field.type) && field.type !== "icon");
        const value  = form[field.name] ?? "";

        if (uploadTypes.includes(field.type)) {
          return (
            <FileUploadField key={field.name} label={field.label} value={value}
              onChange={(url) => onChange(field.name, url)} uploadType={field.type} required={field.required}
              className={isFull ? "sm:col-span-2" : ""}
            />
          );
        }

        if (field.type === "checkbox") {
          return (
            <label key={field.name} className="flex items-center gap-3 p-3 rounded-xl bg-portek-bg border border-portek-border cursor-pointer hover:border-portek-green/30 transition-colors sm:col-span-2">
              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${form[field.name] ? "bg-portek-green border-portek-green" : "border-portek-border"}`}>
                {form[field.name] && <FaCheckCircle className="w-3 h-3 text-portek-bg" />}
              </div>
              <input type="checkbox" checked={!!form[field.name]} onChange={(e) => onChange(field.name, e.target.checked)} className="sr-only" />
              <span className="text-sm text-white/90">{field.label}</span>
            </label>
          );
        }

        if (field.type === "select") {
          const options = field.optionsFrom
            ? selectOptions[field.name] || []
            : (field.options || []).map((o) => ({ id: o, label: o }));
          return (
            <div key={field.name} className={isFull ? "sm:col-span-2" : ""}>
              <label className="text-xs font-semibold text-white/70 uppercase tracking-wide">
                {field.label}{field.required && <span className="text-portek-green ml-1">*</span>}
              </label>
              <select value={value} onChange={(e) => onChange(field.name, e.target.value)} className={inputClass} required={field.required}>
                <option value="">{field.placeholder || t("common.select")}</option>
                {options.map((opt) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
              </select>
            </div>
          );
        }

        return (
          <div key={field.name} className={isFull ? "sm:col-span-2" : ""}>
            <label className="text-xs font-semibold text-white/70 uppercase tracking-wide">
              {field.label}{field.required && <span className="text-portek-green ml-1">*</span>}
            </label>
            {field.type === "textarea" ? (
              <textarea value={value} onChange={(e) => onChange(field.name, e.target.value)}
                rows={4} placeholder={field.placeholder} className={inputClass} required={field.required} />
            ) : (
              <input type={field.type || "text"} value={value}
                onChange={(e) => onChange(field.name, e.target.value)}
                placeholder={field.placeholder} className={inputClass}
                required={field.required && !uploadTypes.includes(field.type)} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main CrudManager
───────────────────────────────────────────── */
export default function CrudManager({ config }) {
  const { t } = useAppSettings();
  const { title, subtitle, endpoint, fields, columns } = config;

  const [rows, setRows]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(buildEmptyForm(fields));
  const [error, setError]         = useState("");
  const [search, setSearch]       = useState("");
  const [selectOptions, setSelectOptions] = useState({});

  // Does this entity have a visual card-worthy field?
  const hasCards = fields.some(
    (f) => f.type === "image" && ["photo", "cover_image", "company_logo", "certificate_image"].includes(f.name)
  ) || ["full_name", "client_name"].some((k) => fields.find((f) => f.name === k));

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAll(endpoint);
      setRows(Array.isArray(data) ? data : []);
    } catch {
      setError("Failed to load. Check connection.");
    }
    setLoading(false);
  }, [endpoint]);

  const loadSelectOptions = useCallback(async () => {
    const selectFields = fields.filter((f) => f.optionsFrom);
    if (!selectFields.length) return;
    const results = await Promise.all(
      selectFields.map((field) =>
        getAll(field.optionsFrom)
          .then((data) => ({ name: field.name, options: data.map((item) => ({ id: item.id, label: item[field.optionLabel || "name"] })) }))
          .catch(() => ({ name: field.name, options: [] }))
      )
    );
    const opts = {};
    results.forEach(({ name, options }) => { opts[name] = options; });
    setSelectOptions(opts);
  }, [fields]);

  useEffect(() => { loadData(); loadSelectOptions(); }, [loadData, loadSelectOptions]);

  const handleChange = (name, value) => setForm((p) => ({ ...p, [name]: value }));

  const openCreate = () => { setEditing(null); setForm(buildEmptyForm(fields)); setError(""); setModalOpen(true); };
  const openEdit   = (row) => {
    setEditing(row);
    const next = buildEmptyForm(fields);
    fields.forEach((f) => { next[f.name] = f.type === "checkbox" ? !!row[f.name] : (row[f.name] ?? ""); });
    setForm(next); setError(""); setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError("");
    for (const field of fields) {
      if (field.required && uploadTypes.includes(field.type) && !form[field.name]) {
        setError(`Please upload ${field.label.toLowerCase()} before saving.`);
        setSaving(false); return;
      }
    }
    const payload = { ...form };
    fields.forEach((f) => {
      if (f.type === "number" && payload[f.name] !== "" && payload[f.name] !== null) payload[f.name] = Number(payload[f.name]);
      if (f.optionsFrom && payload[f.name] !== "" && payload[f.name] !== null) payload[f.name] = Number(payload[f.name]);
      if (f.type === "checkbox") payload[f.name] = !!payload[f.name];
      if (payload[f.name] === "") payload[f.name] = f.type === "checkbox" ? false : null;
    });
    try {
      editing ? await update(endpoint, editing.id, payload) : await create(endpoint, payload);
      setModalOpen(false); loadData();
    } catch (err) { setError(err.response?.data?.message || t("admin.failedSave")); }
    setSaving(false);
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete this ${title.replace(/s$/, "").toLowerCase()}?`)) return;
    try { await remove(endpoint, row.id); loadData(); }
    catch { setError(t("admin.failedDelete")); }
  };

  const filtered = rows.filter((row) =>
    columns.some((col) => String(row[col] ?? "").toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          {subtitle && <p className="text-portek-muted text-sm mt-0.5">{subtitle}</p>}
        </div>
        <button onClick={openCreate}
          className="inline-flex items-center gap-2 bg-portek-green text-portek-bg px-5 py-2.5 rounded-full font-semibold text-sm hover:bg-portek-green-dim transition-colors self-start sm:self-auto shrink-0">
          <FaPlus className="w-3 h-3" /> Add {title.replace(/s$/, "")}
        </button>
      </div>

      {/* ── Global error ── */}
      {error && !modalOpen && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-24">
          <span className="w-10 h-10 border-2 border-portek-green/30 border-t-portek-green rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* ── Card grid ── */}
          {hasCards && filtered.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-portek-muted mb-3 flex items-center gap-2">
                <span className="w-4 h-px bg-portek-border inline-block" />
                Overview
                <span className="w-4 h-px bg-portek-border inline-block" />
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.slice(0, 8).map((row) => (
                  <EntityCard key={row.id} row={row} config={config} onEdit={openEdit} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}

          {/* ── Table section ── */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                All {title}
                <span className="text-portek-muted font-normal text-xs">({filtered.length})</span>
              </h2>
              <div className="relative">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-portek-muted w-3.5 h-3.5" />
                <input type="text" placeholder={`Search ${title.toLowerCase()}…`} value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-portek-card border border-portek-border rounded-xl text-sm text-white placeholder:text-portek-muted outline-none focus:border-portek-green/50 w-full sm:w-56 transition-colors" />
              </div>
            </div>
            <DataTable columns={columns} rows={filtered} onEdit={openEdit} onDelete={handleDelete} />
          </div>
        </>
      )}

      {/* ── Modal ── */}
      <Modal open={modalOpen} title={editing ? `Edit ${title.replace(/s$/, "")}` : `Add ${title.replace(/s$/, "")}`} onClose={() => setModalOpen(false)} wide>
        {error && modalOpen && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>
        )}
        <form onSubmit={handleSubmit}>
          <EntityForm fields={fields} form={form} onChange={handleChange} selectOptions={selectOptions} />
          <div className="flex gap-3 mt-6 pt-4 border-t border-portek-border">
            <button type="submit" disabled={saving}
              className="flex-1 bg-portek-green text-portek-bg py-2.5 rounded-full font-semibold text-sm hover:bg-portek-green-dim transition-colors disabled:opacity-60">
              {saving ? <span className="inline-flex items-center gap-2"><span className="w-4 h-4 border-2 border-portek-bg/30 border-t-portek-bg rounded-full animate-spin" />Saving…</span>
                : editing ? t("common.update") : t("common.create")}
            </button>
            <button type="button" onClick={() => setModalOpen(false)}
              className="px-6 py-2.5 rounded-full border border-portek-border text-portek-muted text-sm hover:text-white transition-colors">
              {t("common.cancel")}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
