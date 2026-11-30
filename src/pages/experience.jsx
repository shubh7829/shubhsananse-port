import React from "react";
import { PROFILE } from "../data/portfolio.js";
import Station3DIcon from "../components/Station3DIcon.jsx";

export default function ExperiencePage({ lightMode }) {
  const exp = PROFILE.experience[0];
  const accentText = lightMode ? "text-sky-700" : "text-[#78f6ff]";

  return (
    <div className="page-reveal fixed inset-0 z-[6500] pointer-events-none flex items-center px-4 sm:px-12 pt-16 sm:pt-20 pb-4 sm:pb-24">
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start max-h-[calc(100dvh-5.5rem)] sm:max-h-[76vh] overflow-y-auto">
        <div
          className={`pointer-events-auto lg:col-span-4 border-2 p-6 shadow-2xl ${
            lightMode
              ? "bg-white/95 border-slate-400 text-slate-900"
              : "neon-border-dark bg-[#0a1019]/95 border-[#78f6ff]/50 text-slate-100"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
              className={`text-xs font-bold tracking-widest ${accentText}`}
            >
              {exp.code}
            </span>
            <Station3DIcon
              variant="experience"
              size={40}
              lightMode={lightMode}
            />
          </div>
          <h3
            style={{ fontFamily: "'Antonio', sans-serif" }}
            className="text-2xl font-bold uppercase tracking-wide"
          >
            {exp.company}
          </h3>
          <p
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="text-xs opacity-80 mt-1"
          >
            {exp.role}
          </p>
          <div
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="mt-4 pt-3 border-t border-current/15 text-[11px] space-y-1 opacity-85"
          >
            <div>MODE: {exp.mode}</div>
            <div>PERIOD: {exp.duration}</div>
          </div>
        </div>

        <div className="pointer-events-auto lg:col-span-8 space-y-4">
          <div
            className={`h-[3px] w-full ${
              lightMode
                ? "bg-sky-600"
                : "bg-gradient-to-r from-[#78f6ff] via-white to-[#5ce1e6]"
            }`}
          />
          <div
            className={`border-2 p-6 shadow-2xl space-y-3.5 ${
              lightMode
                ? "bg-white/95 border-slate-300 text-slate-900"
                : "bg-[#0e121a]/95 border-white/20 text-slate-100"
            }`}
          >
            <p className="text-sm leading-relaxed font-medium">{exp.summary}</p>
            <ul className="space-y-2.5 text-xs leading-relaxed">
              {exp.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className={`font-bold mt-0.5 ${accentText}`}>▪</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {exp.stack.map((tech) => (
                <span
                  key={tech}
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  className={`text-[11px] px-2.5 py-1 border font-semibold ${
                    lightMode
                      ? "border-sky-600/40 bg-sky-50 text-sky-900"
                      : "border-[#5ce1e6]/40 bg-[#5ce1e6]/15 text-[#b8fbff]"
                  }`}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
