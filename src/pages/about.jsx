import React from "react";
import { PROFILE } from "../data/portfolio.js";
import Station3DIcon from "../components/Station3DIcon.jsx";

export default function AboutPage({ lightMode }) {
  const accentText = lightMode ? "text-sky-700" : "text-[#78f6ff]";

  return (
    <div className="page-reveal fixed inset-0 z-[6500] pointer-events-none flex items-center justify-end px-4 sm:px-12 pt-16 sm:pt-20 pb-4 sm:pb-24">
      <div
        className={`pointer-events-auto w-full lg:w-[54%] max-h-[calc(100dvh-5.5rem)] sm:max-h-[76vh] overflow-y-auto border-2 p-5 sm:p-8 shadow-2xl space-y-5 ${
          lightMode
            ? "bg-white/95 border-slate-400 text-slate-900"
            : "neon-border-dark bg-[#0a1019]/95 border-[#78f6ff]/50 text-slate-100"
        }`}
      >
        <div className="flex items-start gap-4 border-b border-current/15 pb-4">
          <Station3DIcon variant="about" size={50} lightMode={lightMode} />
          <div>
            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`text-[11px] uppercase tracking-widest font-bold ${accentText}`}
            >
              DEVELOPER • DESIGNER • AI &amp; DATA SCIENCE
            </div>
            <h2
              style={{ fontFamily: "'Antonio', sans-serif" }}
              className="text-3xl sm:text-4xl font-bold uppercase tracking-wide mt-1"
            >
              {PROFILE.headline}
            </h2>
          </div>
        </div>

        <div className="space-y-3 text-xs sm:text-sm leading-relaxed opacity-90">
          {PROFILE.aboutNarrative.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="space-y-2.5 pt-2">
          {PROFILE.identities.map((idItem) => (
            <div
              key={idItem.title}
              className={`p-4 border transition-colors ${
                lightMode
                  ? "bg-slate-50 border-slate-300 hover:border-sky-600"
                  : "bg-[#090c12]/90 border-white/15 hover:border-[#78f6ff]/60"
              }`}
            >
              <div
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`text-[10px] uppercase tracking-wider font-bold ${accentText}`}
              >
                [ {idItem.index} ] {idItem.subtitle}
              </div>
              <h3 className="font-bold text-sm mt-0.5">{idItem.title}</h3>
              <p className="text-xs opacity-85 mt-1">{idItem.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
