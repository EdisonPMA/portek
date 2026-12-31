import { useEffect } from "react";
import { FaTimes } from "react-icons/fa";

export default function Modal({ open, title, onClose, children, wide }) {
  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className={`relative w-full ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"} max-h-[95vh] sm:max-h-[88vh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-portek-border bg-portek-card shadow-2xl`}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-portek-border shrink-0">
          <h3 className="text-base font-bold text-white">{title}</h3>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-portek-muted hover:text-white hover:bg-white/5 transition-colors">
            <FaTimes className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
