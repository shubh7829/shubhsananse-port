import React, { useEffect, useState } from "react";
import { ZoomIn, X } from "lucide-react";
import { PROFILE } from "../data/portfolio.js";
import Station3DIcon from "../components/Station3DIcon.jsx";

const BACKSTAGE_ICON_VARIANTS = {
  PIANO: "piano",
  TABLA: "tabla",
  CONCERTS: "concerts",
  PHOTOGRAPHY: "photography",
};

export default function BackstagePage({ lightMode }) {
  const [zoomedBackstageItem, setZoomedBackstageItem] = useState(null);
  const accentText = lightMode ? "text-sky-700" : "text-[#78f6ff]";

  useEffect(() => {
    if (!zoomedBackstageItem) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        setZoomedBackstageItem(null);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [zoomedBackstageItem]);

  return (
    <div
      className={`page-reveal fixed inset-0 z-[6500] overflow-y-auto pt-20 sm:pt-24 pb-10 sm:pb-28 px-4 sm:px-10 ${
        lightMode
          ? "circuit-grid-light text-slate-900"
          : "circuit-grid-dark text-slate-100"
      }`}
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center">
            <Station3DIcon
              variant="backstage"
              size={52}
              lightMode={lightMode}
            />
          </div>
          <h2
            style={{ fontFamily: "'Antonio', sans-serif" }}
            className="text-3xl sm:text-5xl font-bold uppercase tracking-[0.08em]"
          >
            CREATIVE BACKSTAGE
          </h2>
          <p
            style={{ fontFamily: "'Space Mono', monospace" }}
            className={`text-xs uppercase tracking-widest ${
              lightMode ? "text-slate-600" : "text-slate-400"
            }`}
          >
            MUSIC • PERCUSSION • LIVE CONCERTS • PHOTOGRAPHY (CLICK CARD TO
            INSPECT)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROFILE.backstageItems.map((item) => {
            const iconVariant =
              BACKSTAGE_ICON_VARIANTS[item.title] || "backstage";
            return (
              <button
                type="button"
                key={item.index}
                onClick={() => setZoomedBackstageItem(item)}
                className={`group text-left cursor-pointer border-2 p-5 flex flex-col justify-between shadow-xl hover:-translate-y-1.5 transition-all ${
                  lightMode
                    ? "bg-white/95 border-slate-300 hover:border-sky-600 text-slate-900"
                    : "bg-[#0e121a]/95 border-white/15 hover:border-[#78f6ff]/70 text-slate-100"
                }`}
              >
                <div className="w-full">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-current/15">
                    <span
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      className={`text-xs font-bold ${accentText}`}
                    >
                      [ {item.index} ]
                    </span>
                    <span
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      className="text-[10px] uppercase tracking-widest opacity-70"
                    >
                      {item.badge}
                    </span>
                  </div>

                  <div
                    className={`h-40 border p-4 flex flex-col justify-between mb-4 relative ${
                      lightMode
                        ? "bg-slate-900 border-slate-800 text-white"
                        : "bg-[#080c13] border-[#78f6ff]/25 text-white"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <Station3DIcon
                        variant={iconVariant}
                        size={56}
                        lightMode={false}
                      />
                      <ZoomIn className="w-4 h-4 text-[#78f6ff] opacity-70 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <h3
                      style={{ fontFamily: "'Chakra Petch', sans-serif" }}
                      className="text-2xl font-bold tracking-wide"
                    >
                      {item.title}
                    </h3>
                  </div>

                  <p className={`text-xs font-semibold mb-2 ${accentText}`}>
                    {item.subtitle}
                  </p>
                  <p className="text-xs opacity-85 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  className="w-full mt-5 pt-3 border-t border-current/10 text-[10px] uppercase tracking-widest opacity-75 flex items-center justify-between"
                >
                  <span>CREATIVE // {item.index}</span>
                  <span className={`font-bold ${accentText}`}>INSPECT ↗</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {zoomedBackstageItem && (
        <div
          onClick={() => setZoomedBackstageItem(null)}
          className="page-reveal fixed inset-0 z-[7800] bg-black/75 flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="backstage-modal-title"
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full border-2 p-7 shadow-2xl space-y-4 ${
              lightMode
                ? "bg-white text-slate-900 border-sky-600"
                : "bg-[#0e121a] text-slate-100 border-[#78f6ff]"
            }`}
          >
            <div className="flex items-center justify-between border-b border-current/15 pb-3">
              <span
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`text-xs font-bold ${accentText}`}
              >
                [ {zoomedBackstageItem.index} ] {zoomedBackstageItem.badge}
              </span>
              <button
                type="button"
                autoFocus
                onClick={() => setZoomedBackstageItem(null)}
                className="p-1 opacity-75 hover:opacity-100"
                aria-label="Close card preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-4">
              <Station3DIcon
                variant={
                  BACKSTAGE_ICON_VARIANTS[zoomedBackstageItem.title] ||
                  "backstage"
                }
                size={64}
                lightMode={lightMode}
              />
              <div>
                <h3
                  id="backstage-modal-title"
                  style={{ fontFamily: "'Antonio', sans-serif" }}
                  className="text-3xl sm:text-4xl font-bold uppercase tracking-wide"
                >
                  {zoomedBackstageItem.title}
                </h3>
                <p className={`text-xs font-semibold mt-0.5 ${accentText}`}>
                  {zoomedBackstageItem.subtitle}
                </p>
              </div>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">
              {zoomedBackstageItem.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
