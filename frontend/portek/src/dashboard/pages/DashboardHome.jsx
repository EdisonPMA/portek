import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaCode, FaProjectDiagram, FaBlog, FaEnvelope,
  FaStar, FaUser, FaBriefcase, FaArrowRight,
} from "react-icons/fa";
import { HiArrowUpRight } from "react-icons/hi2";
import { getAll } from "../../services/api";
import { useAppSettings } from "../../context/AppSettingsContext";

const STAT_CARDS = [
  { key: "projects",     labelKey: "admin.projects",     icon: FaProjectDiagram, color: "text-portek-green",  bg: "bg-portek-green/10",  path: "/admin/projects" },
  { key: "skills",       labelKey: "admin.skills",       icon: FaCode,           color: "text-blue-400",      bg: "bg-blue-400/10",       path: "/admin/skills" },
  { key: "blogs",        labelKey: "admin.blogs",        icon: FaBlog,           color: "text-purple-400",    bg: "bg-purple-400/10",     path: "/admin/blogs" },
  { key: "messages",     labelKey: "admin.messages",     icon: FaEnvelope,       color: "text-yellow-400",    bg: "bg-yellow-400/10",     path: "/admin/messages" },
  { key: "testimonials", labelKey: "admin.testimonials", icon: FaStar,           color: "text-orange-400",    bg: "bg-orange-400/10",     path: "/admin/testimonials" },
  { key: "experiences",  labelKey: "admin.experience",   icon: FaBriefcase,      color: "text-cyan-400",      bg: "bg-cyan-400/10",       path: "/admin/experience" },
];

const QUICK_LINKS = [
  { label: "Add Project",    path: "/admin/projects",    icon: FaProjectDiagram },
  { label: "Add Skill",      path: "/admin/skills",      icon: FaCode },
  { label: "Write Blog",     path: "/admin/blogs",       icon: FaBlog },
  { label: "View Messages",  path: "/admin/messages",    icon: FaEnvelope },
];

export default function DashboardHome() {
  const { t } = useAppSettings();
  const [stats, setStats]       = useState({ projects: 0, skills: 0, blogs: 0, messages: 0, testimonials: 0, experiences: 0 });
  const [messages, setMessages] = useState([]);
  const [unread, setUnread]     = useState(0);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const [projects, skills, blogs, msgs, testimonials, experiences] = await Promise.all([
          getAll("/projects"), getAll("/skills"), getAll("/blogs"),
          getAll("/messages"), getAll("/testimonials"), getAll("/experiences"),
        ]);
        if (controller.signal.aborted) return;
        setStats({
          projects: projects?.length || 0, skills: skills?.length || 0,
          blogs: blogs?.length || 0,       messages: msgs?.length || 0,
          testimonials: testimonials?.length || 0, experiences: experiences?.length || 0,
        });
        setMessages((msgs || []).slice(0, 5));
        setUnread((msgs || []).filter((m) => !m.is_read).length);
      } catch { /* keep defaults */ }
      if (!controller.signal.aborted) setLoading(false);
    }
    load();
    return () => controller.abort();
  }, []);

  if (loading) return (
    <div className="flex justify-center py-24">
      <span className="w-10 h-10 border-2 border-portek-green/30 border-t-portek-green rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">

      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-portek-muted text-sm mt-1">Welcome back — here's what's happening with your portfolio.</p>
        </div>
        <Link to="/admin/profile"
          className="inline-flex items-center gap-2 bg-portek-green/10 text-portek-green border border-portek-green/20 px-4 py-2 rounded-full text-sm font-medium hover:bg-portek-green/20 transition-colors self-start sm:self-auto">
          <FaUser className="w-3.5 h-3.5" /> Edit Profile
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {STAT_CARDS.map(({ key, labelKey, icon: Icon, color, bg, path }) => (
          <Link key={key} to={path}
            className="rounded-2xl border border-portek-border bg-portek-card p-5 hover:border-portek-green/30 hover:shadow-[0_0_20px_rgba(0,209,102,0.06)] transition-all group">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-white leading-none">{stats[key]}</p>
            <p className="text-portek-muted text-xs mt-1.5">{t(labelKey)}</p>
          </Link>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Recent messages */}
        <div className="lg:col-span-2 rounded-2xl border border-portek-border bg-portek-card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-portek-border">
            <div className="flex items-center gap-3">
              <h2 className="font-semibold text-white">Recent Messages</h2>
              {unread > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-portek-green/10 text-portek-green border border-portek-green/20 text-[10px] font-bold">
                  {unread} new
                </span>
              )}
            </div>
            <Link to="/admin/messages" className="text-portek-green text-xs font-medium hover:underline flex items-center gap-1">
              View all <HiArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          {messages.length === 0 ? (
            <div className="p-10 text-center">
              <FaEnvelope className="w-10 h-10 text-portek-muted/30 mx-auto mb-3" />
              <p className="text-portek-muted text-sm">No messages yet</p>
            </div>
          ) : (
            <div className="divide-y divide-portek-border/50">
              {messages.map((msg) => (
                <div key={msg.id} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${msg.is_read ? "bg-portek-border" : "bg-portek-green animate-pulse"}`} />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium truncate">{msg.name}</p>
                      <p className="text-portek-muted text-xs truncate">{msg.subject || msg.message?.slice(0, 45)}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 text-[10px] px-2.5 py-1 rounded-full font-semibold ${
                    msg.is_read ? "bg-portek-bg text-portek-muted border border-portek-border" : "bg-portek-green/10 text-portek-green border border-portek-green/20"
                  }`}>
                    {msg.is_read ? "Read" : "New"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-portek-border bg-portek-card p-5">
            <h2 className="font-semibold text-white mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {QUICK_LINKS.map(({ label, path, icon: Icon }) => (
                <Link key={path} to={path}
                  className="flex items-center justify-between p-3 rounded-xl border border-portek-border hover:border-portek-green/40 hover:bg-portek-green/5 transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-portek-green/10 flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-portek-green" />
                    </div>
                    <span className="text-white text-sm font-medium">{label}</span>
                  </div>
                  <FaArrowRight className="w-3 h-3 text-portek-muted group-hover:text-portek-green transition-colors" />
                </Link>
              ))}
            </div>
          </div>

          {/* Profile reminder */}
          <div className="rounded-2xl border border-portek-green/20 bg-portek-green/5 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-portek-green/15 flex items-center justify-center">
                <FaUser className="w-4 h-4 text-portek-green" />
              </div>
              <p className="text-white text-sm font-semibold">Keep profile updated</p>
            </div>
            <p className="text-portek-muted text-xs leading-relaxed">Your profile powers the public portfolio pages. Keep it fresh.</p>
            <Link to="/admin/profile"
              className="inline-flex items-center gap-1.5 mt-4 text-portek-green text-xs font-semibold hover:underline">
              Edit Profile <HiArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
