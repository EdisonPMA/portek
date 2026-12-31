import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaShieldAlt } from "react-icons/fa";
import { HiArrowUpRight } from "react-icons/hi2";
import api from "../services/api";
import { useAppSettings } from "../context/AppSettingsContext";
import logo from "../assets/me.jfif";

const inputClass =
  "w-full bg-portek-bg border border-portek-border rounded-xl px-4 py-3 text-white text-sm placeholder:text-portek-muted/50 outline-none focus:border-portek-green/50 focus:ring-1 focus:ring-portek-green/20 transition-colors";

export default function Login() {
  const { t } = useAppSettings();
  const navigate = useNavigate();

  const [loading, setLoading]           = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm]                 = useState({ email: "", password: "" });
  const [error, setError]               = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/login", { email: form.email, password: form.password });
      localStorage.setItem("token", res.data.token);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || t("login.somethingWrong"));
    }
    setLoading(false);
  };

  return (
    <div className="bg-portek-bg min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <img
            src={logo}
            alt="Portek"
            className="w-16 h-16 rounded-full object-cover object-top border-2 border-portek-green/40 mx-auto shadow-[0_0_30px_rgba(0,209,102,0.2)]"
          />
          <h1 className="mt-4 text-2xl font-bold text-white">{t("login.welcomeBack")}</h1>
          <p className="mt-1 text-portek-muted text-sm">{t("login.signInDesc")}</p>
        </div>

        {/* Form */}
        <div className="bg-portek-card border border-portek-border rounded-2xl p-7 shadow-[0_0_60px_rgba(0,0,0,0.3)]">
          {error && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-white/70 uppercase tracking-wide">
                {t("common.email")}
              </label>
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange}
                placeholder="admin@example.com"
                className={`${inputClass} mt-1.5`} required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 uppercase tracking-wide">
                {t("login.password")}
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password" value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`${inputClass} pr-11`} required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-portek-muted hover:text-portek-green transition-colors"
                >
                  {showPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-portek-green text-portek-bg py-3 rounded-full font-semibold text-sm hover:bg-portek-green-dim transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-portek-bg/30 border-t-portek-bg rounded-full animate-spin" />
                  {t("common.pleaseWait")}
                </>
              ) : (
                <>{t("login.login")} <HiArrowUpRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 text-portek-muted text-xs">
            <FaShieldAlt className="text-portek-green w-3.5 h-3.5" />
            {t("login.secureNote")}
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-portek-muted hover:text-portek-green transition-colors text-xs font-medium"
          >
            ← {t("login.backToPortfolio")}
          </Link>
        </div>
      </div>
    </div>
  );
}
