import { useState, useEffect, useRef } from "react";
import {
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhone,
  FaPaperPlane,
  FaUser,
  FaGithub,
  FaLinkedin,
  FaTwitter,
} from "react-icons/fa";
import { HiArrowUpRight } from "react-icons/hi2";
import { getAll, sendMessage, sendChat } from "../services/api";
import { buildAiGreeting, buildAiErrorMessage } from "../utils/profile";
import { useAppSettings } from "../context/AppSettingsContext";
import aiAvatar from "../assets/me.jfif";

const SOCIAL_ICONS = {
  github: FaGithub,
  linkedin: FaLinkedin,
  twitter: FaTwitter,
  x: FaTwitter,
  email: FaEnvelope,
};

const DEFAULT_PROFILE = {
  email: "",
  phone: "",
  location: "",
  availability_status: "Available",
};

const inputClass =
  "w-full mt-1 bg-portek-bg border border-portek-border rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-portek-green/50 focus:ring-1 focus:ring-portek-green/20 placeholder:text-portek-muted/40 transition-colors";

const isUrlIcon = (v) => typeof v === "string" && /^https?:\/\//i.test(v);

export default function Contact() {
  const { t } = useAppSettings();
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [socials, setSocials] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState("");
  const [formError, setFormError] = useState("");

  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const [profiles, links] = await Promise.all([
          getAll("/profiles"),
          getAll("/social-links"),
        ]);
        if (controller.signal.aborted) return;
        if (profiles?.length > 0) setProfile((p) => ({ ...p, ...profiles[0] }));
        if (links?.length > 0) setSocials(links);
      } catch { /* use defaults */ }
      if (!controller.signal.aborted) setLoading(false);
    }
    load();
    return () => controller.abort();
  }, []);

  // Set AI greeting once data is loaded
  useEffect(() => {
    if (loading) return;
    setChatMessages([{ role: "assistant", content: buildAiGreeting(profile) }]);
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  const handleFormChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");
    setFormSuccess("");
    try {
      await sendMessage(form);
      setFormSuccess(t("contact.success"));
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setFormError(err.response?.data?.message || t("contact.error"));
    }
    setFormLoading(false);
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = { role: "user", content: chatInput.trim() };
    const next = [...chatMessages, userMsg];
    setChatMessages(next);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await sendChat(next);
      setChatMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: buildAiErrorMessage(profile) },
      ]);
    }
    setChatLoading(false);
  };

  const isAvailable = profile.availability_status === "Available";

  if (loading) {
    return (
      <div className="bg-portek-bg min-h-[60vh] flex items-center justify-center">
        <span className="w-10 h-10 border-2 border-portek-green/30 border-t-portek-green rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-portek-bg">

      {/* ── Page header ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 lg:pt-16 text-center">
        <span className="text-portek-green text-xs font-semibold tracking-[0.2em] uppercase">
          {t("footer.contact")}
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
          {t("contact.title")}
        </h1>
        <p className="mt-3 text-portek-muted text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
          {t("contact.subtitle")}
        </p>
      </section>

      {/* ── Main grid ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 lg:pb-28">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">

          {/* ── LEFT: info + form ── */}
          <div className="flex flex-col gap-6">

            {/* Quick-info strip */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: FaEnvelope,     label: t("common.email"),    value: profile.email },
                { icon: FaPhone,        label: t("common.phone"),    value: profile.phone },
                { icon: FaMapMarkerAlt, label: t("common.location"), value: profile.location },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="bg-portek-card border border-portek-border rounded-2xl p-4 flex flex-col items-center text-center gap-2 hover:border-portek-green/30 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-portek-green/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-portek-green" />
                  </span>
                  <p className="text-portek-muted text-[10px] uppercase tracking-wider">{label}</p>
                  <p className="text-white text-xs font-medium leading-tight truncate w-full">{value || "—"}</p>
                </div>
              ))}
            </div>

            {/* Availability badge */}
            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-portek-card border border-portek-border">
              <span className={`w-2 h-2 rounded-full shrink-0 ${isAvailable ? "bg-portek-green animate-pulse" : "bg-yellow-500"}`} />
              <span className="text-sm text-white/90">
                {isAvailable ? t("contact.availableNew") : t("contact.busyReachOut")}
              </span>
            </div>

            {/* Contact form */}
            <div className="bg-portek-card border border-portek-border rounded-2xl p-6 sm:p-8 flex-1">
              <h2 className="text-lg font-bold text-white">{t("contact.sendMessage")}</h2>
              <p className="text-portek-muted text-xs mt-1 mb-6">{t("contact.sendMessageDesc")}</p>

              {formError && (
                <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="mb-4 rounded-xl border border-portek-green/30 bg-portek-green/10 px-4 py-3 text-sm text-portek-green">
                  {formSuccess}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wide">
                      {t("common.name")} *
                    </label>
                    <input
                      type="text" name="name" value={form.name}
                      onChange={handleFormChange}
                      placeholder={t("contact.yourName")}
                      className={inputClass} required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wide">
                      {t("common.email")} *
                    </label>
                    <input
                      type="email" name="email" value={form.email}
                      onChange={handleFormChange}
                      placeholder="you@example.com"
                      className={inputClass} required
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wide">
                    {t("contact.subject")}
                  </label>
                  <input
                    type="text" name="subject" value={form.subject}
                    onChange={handleFormChange}
                    placeholder={t("contact.subjectPlaceholder")}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wide">
                    {t("contact.message")} *
                  </label>
                  <textarea
                    name="message" value={form.message}
                    onChange={handleFormChange}
                    rows={5}
                    placeholder={t("contact.messagePlaceholder")}
                    className={inputClass} required
                  />
                </div>
                <button
                  type="submit" disabled={formLoading}
                  className="w-full inline-flex items-center justify-center gap-2 bg-portek-green text-portek-bg py-3 rounded-full font-semibold text-sm hover:bg-portek-green-dim transition-colors disabled:opacity-60"
                >
                  {formLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-portek-bg/30 border-t-portek-bg rounded-full animate-spin" />
                      {t("contact.sending")}
                    </>
                  ) : (
                    <>
                      {t("contact.sendBtn")}
                      <FaPaperPlane className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Social links */}
            {socials.length > 0 && (
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-portek-muted text-xs uppercase tracking-wider">Follow</span>
                <div className="flex gap-2">
                  {socials.map((link) => {
                    const Icon = SOCIAL_ICONS[(link.platform || "").toLowerCase()] || FaEnvelope;
                    return (
                      <a
                        key={link.id} href={link.url}
                        target="_blank" rel="noreferrer"
                        aria-label={link.platform}
                        className="w-9 h-9 rounded-full border border-portek-border flex items-center justify-center text-portek-muted hover:text-portek-green hover:border-portek-green/50 transition-colors overflow-hidden"
                      >
                        {isUrlIcon(link.icon)
                          ? <img src={link.icon} alt={link.platform} className="w-4 h-4 object-contain" />
                          : <Icon className="w-4 h-4" />
                        }
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: AI chat ── */}
          <div className="bg-portek-card border border-portek-border rounded-2xl flex flex-col min-h-[520px] lg:min-h-0 overflow-hidden">

            {/* Chat header */}
            <div className="px-5 py-4 border-b border-portek-border flex items-center gap-3 shrink-0 bg-portek-bg/40">
              <div className="relative shrink-0">
                <img
                  src={aiAvatar}
                  alt="Portek AI"
                  className="w-10 h-10 rounded-full object-cover object-top border-2 border-portek-green/40"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-portek-green border-2 border-portek-card" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-white text-sm leading-none">
                  {t("contact.aiAssistant")}
                </p>
                <p className="text-portek-muted text-xs mt-0.5">Ask about services, skills, or hiring</p>
              </div>
              <span className="ml-auto text-portek-green text-xs font-medium shrink-0">Online</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>

                  {/* Avatar */}
                  {msg.role === "user" ? (
                    <div className="shrink-0 w-8 h-8 rounded-full bg-portek-bg border border-portek-border flex items-center justify-center">
                      <FaUser className="w-3.5 h-3.5 text-portek-muted" />
                    </div>
                  ) : (
                    <img
                      src={aiAvatar}
                      alt="AI"
                      className="shrink-0 w-8 h-8 rounded-full object-cover object-top border border-portek-green/30"
                    />
                  )}

                  {/* Bubble */}
                  <div
                    className={`max-w-[78%] px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-portek-green/10 text-white border border-portek-green/20 rounded-2xl rounded-tr-sm"
                        : "bg-portek-bg text-portek-muted border border-portek-border rounded-2xl rounded-tl-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex gap-2.5">
                  <img
                    src={aiAvatar}
                    alt="AI"
                    className="shrink-0 w-8 h-8 rounded-full object-cover object-top border border-portek-green/30"
                  />
                  <div className="bg-portek-bg border border-portek-border rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-portek-green/60 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-portek-green/60 rounded-full animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-1.5 bg-portek-green/60 rounded-full animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat input */}
            <form
              onSubmit={handleChatSubmit}
              className="p-4 border-t border-portek-border shrink-0 bg-portek-bg/30"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={t("contact.aiPlaceholder")}
                  disabled={chatLoading}
                  className="flex-1 bg-portek-bg border border-portek-border rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-portek-green/50 placeholder:text-portek-muted/50 transition-colors"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="shrink-0 w-10 h-10 rounded-xl bg-portek-green text-portek-bg flex items-center justify-center hover:bg-portek-green-dim transition-colors disabled:opacity-40"
                >
                  <HiArrowUpRight className="w-4 h-4" />
                </button>
              </div>
              <p className="text-portek-muted/60 text-[10px] mt-2 text-center">
                AI responses are informational. For project inquiries, use the contact form.
              </p>
            </form>
          </div>

        </div>
      </section>
    </div>
  );
}
