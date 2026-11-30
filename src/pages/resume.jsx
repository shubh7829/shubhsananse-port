import React from "react";
import { FileText, Printer } from "lucide-react";
import { PROFILE } from "../data/portfolio.js";
import Station3DIcon from "../components/Station3DIcon.jsx";

export default function ResumePage({ lightMode }) {
  const accentText = lightMode ? "text-sky-700" : "text-[#78f6ff]";
  const sectionCardClass = lightMode
    ? "p-3.5 border border-slate-300 bg-slate-50/90"
    : "p-3.5 border border-white/15 bg-white/[0.03]";

  return (
    <div className="page-reveal fixed inset-0 z-[6500] pointer-events-none flex items-center px-4 sm:px-12 pt-16 sm:pt-20 pb-4 sm:pb-24">
      <div
        className={`resume-printable pointer-events-auto w-full max-w-xl max-h-[calc(100dvh-5.5rem)] sm:max-h-[76vh] overflow-y-auto border-2 p-5 sm:p-6 shadow-2xl space-y-5 relative ${
          lightMode
            ? "bg-white/95 border-slate-400 text-slate-900"
            : "neon-border-dark bg-[#0a1019]/95 border-[#78f6ff]/55 text-slate-100"
        }`}
      >
        <div
          className={`h-[2px] w-full ${
            lightMode
              ? "bg-gradient-to-r from-sky-600 via-sky-400 to-transparent"
              : "bg-gradient-to-r from-[#78f6ff] via-white to-transparent"
          }`}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/15 pb-4">
          <div className="flex items-start gap-3">
            <Station3DIcon variant="resume" size={44} lightMode={lightMode} />
            <div>
              <h2
                style={{ fontFamily: "'Antonio', sans-serif" }}
                className="text-3xl sm:text-4xl font-bold uppercase tracking-wide leading-none"
              >
                {PROFILE.name}
              </h2>
              <p
                style={{ fontFamily: "'Space Mono', monospace" }}
                className={`text-[11px] font-bold mt-1 ${accentText}`}
              >
                {PROFILE.subtitle}
              </p>
              <div
                style={{ fontFamily: "'Space Mono', monospace" }}
                className="flex flex-wrap items-center gap-2.5 text-[10px] opacity-85 mt-2"
              >
                <span>{PROFILE.phone}</span>
                <span>•</span>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="hover:underline font-semibold"
                >
                  {PROFILE.email}
                </a>
                <span>•</span>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-semibold"
                >
                  LinkedIn ↗
                </a>
                <span>•</span>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-semibold"
                >
                  GitHub ↗
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 hud-no-print">
            <a
              href="/shubh_sananse_resume.pdf"
              download="Shubh_Sananse_Resume.pdf"
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-widest transition-all shadow-md hover:-translate-y-0.5 cursor-pointer ${
                lightMode
                  ? "bg-slate-900 text-white hover:bg-sky-700"
                  : "bg-[#78f6ff] text-[#0d0e11] hover:bg-white"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>DOWNLOAD PDF ↓</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              style={{ fontFamily: "'Space Mono', monospace" }}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-current/30 hover:border-current text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>PRINT</span>
            </button>
          </div>
        </div>

        <div className="space-y-4 text-xs leading-relaxed">
          <div className={sectionCardClass}>
            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`text-[11px] uppercase tracking-widest font-bold mb-1.5 ${accentText}`}
            >
              01 // EDUCATION
            </div>
            {PROFILE.education.map((edu) => (
              <div key={edu.id} className="mb-1.5 last:mb-0">
                <span className="font-bold">{edu.quote}</span> —{" "}
                <span className="opacity-85">{edu.role}</span>
              </div>
            ))}
          </div>

          <div className={sectionCardClass}>
            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`text-[11px] uppercase tracking-widest font-bold mb-1.5 ${accentText}`}
            >
              02 // INTERNSHIP EXPERIENCE
            </div>
            {PROFILE.experience.map((exp) => (
              <div key={exp.code}>
                <span className="font-bold">
                  {exp.role} — {exp.company}
                </span>{" "}
                <span className={`font-semibold ${accentText}`}>
                  ({exp.duration} • {exp.mode})
                </span>
                <p className="opacity-85 mt-1">{exp.summary}</p>
              </div>
            ))}
          </div>

          <div className={sectionCardClass}>
            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`text-[11px] uppercase tracking-widest font-bold mb-1.5 ${accentText}`}
            >
              03 // KEY PROJECTS
            </div>
            <ul className="space-y-1 opacity-90">
              <li>
                <span className="font-bold">CAFE&apos;IT:</span> Smart Café,
                Restaurant Booking, Events &amp; Parking Platform (React, Node,
                Express, MongoDB, Google Maps API)
              </li>
              <li>
                <span className="font-bold">LUXEEstates:</span> Real Estate
                Property Management Platform (React, TypeScript, Supabase,
                PostgreSQL, Tailwind CSS)
              </li>
              <li>
                <span className="font-bold">
                  ThemeForge, SkyWings, E-Commerce &amp; 3D Interactive Website:
                </span>{" "}
                Full-stack &amp; interactive UI/UX web builds
              </li>
            </ul>
          </div>

          <div className={sectionCardClass}>
            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`text-[11px] uppercase tracking-widest font-bold mb-1.5 ${accentText}`}
            >
              04 // TECHNICAL SKILLS
            </div>
            <div className="space-y-1">
              {PROFILE.skillsGroups.map((g) => (
                <div key={g.title}>
                  <span className="font-bold">{g.title}:</span>{" "}
                  <span className="opacity-85">{g.items.join(", ")}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={sectionCardClass}>
            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`text-[11px] uppercase tracking-widest font-bold mb-1.5 ${accentText}`}
            >
              05 // CERTIFICATIONS &amp; ACHIEVEMENTS
            </div>
            <ul className="space-y-1 opacity-90">
              {PROFILE.certifications.map((c) => (
                <li key={c.id}>
                  {c.quote} ({c.role})
                </li>
              ))}
              {PROFILE.achievements.map((a) => (
                <li key={a.id}>
                  {a.quote} ({a.role})
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
