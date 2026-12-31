import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaUserPlus, FaShieldAlt } from "react-icons/fa";
import { HiArrowUpRight } from "react-icons/hi2";
import api from "../../services/api";

const inputClass =
  "w-full mt-1.5 bg-portek-bg border border-portek-border rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-portek-green/50 focus:ring-1 focus:ring-portek-green/20 placeholder:text-portek-muted/50 transition-colors";

export default function RegisterAdminPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await api.post("/register", form);
      setSuccess(`Admin "${form.name}" registered successfully.`);
      setForm({ name: "", email: "", password: "" });
      setConfirm("");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Try again.");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-lg mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-portek-green/10 flex items-center justify-center">
            <FaUserPlus className="w-5 h-5 text-portek-green" />
          </div>
          <h1 className="text-2xl font-bold text-white">Register New Admin</h1>
        </div>
        <p className="text-portek-muted text-sm mt-1 pl-13">
          Add a new administrator account to the Portek dashboard.
        </p>
      </div>

      {/* Security notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-portek-green/5 border border-portek-green/20 mb-6">
        <FaShieldAlt className="w-4 h-4 text-portek-green shrink-0 mt-0.5" />
        <p className="text-portek-muted text-xs leading-relaxed">
          New admins will have full access to the dashboard. Only create accounts for people you trust.
        </p>
      </div>

      {/* Form */}
      <div className="bg-portek-card border border-portek-border rounded-2xl p-7">
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 rounded-xl border border-portek-green/30 bg-portek-green/10 px-4 py-3 text-sm text-portek-green">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-white/70 uppercase tracking-wide">
              Full Name
            </label>
            <input
              type="text" name="name" value={form.name}
              onChange={handleChange}
              placeholder="Edison Kwizera"
              className={inputClass} required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-white/70 uppercase tracking-wide">
              Email Address
            </label>
            <input
              type="email" name="email" value={form.email}
              onChange={handleChange}
              placeholder="admin@example.com"
              className={inputClass} required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-white/70 uppercase tracking-wide">
              Password
            </label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                name="password" value={form.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                className={`${inputClass} pr-11`} required
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 mt-0.5 text-portek-muted hover:text-portek-green transition-colors"
              >
                {showPw ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-white/70 uppercase tracking-wide">
              Confirm Password
            </label>
            <input
              type={showPw ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat password"
              className={inputClass} required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit" disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-portek-green text-portek-bg py-3 rounded-full font-semibold text-sm hover:bg-portek-green-dim transition-colors disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-portek-bg/30 border-t-portek-bg rounded-full animate-spin" />
                  Registering…
                </>
              ) : (
                <><FaUserPlus className="w-4 h-4" /> Register Admin</>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/dashboard")}
              className="px-6 py-3 rounded-full border border-portek-border text-portek-muted text-sm hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
