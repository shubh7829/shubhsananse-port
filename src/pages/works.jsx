import React, { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  ArrowLeft,
  Code2,
  Mail,
} from "lucide-react";
import { PROFILE, PROJECTS } from "../data/portfolio.js";
import Station3DIcon from "../components/Station3DIcon.jsx";

const CATEGORY_ICON_MAP = {
  "Full-Stack": "works",
  "UI/UX & Frontend": "about",
  "3D & Creative": "skills",
};

export default function WorksPage({
  lightMode,
  selectedProjectSlug,
  onSelectProjectSlug,
  onNavigateStation,
}) {
  const [projectCategory, setProjectCategory] = useState("All");
  const activeProject = selectedProjectSlug
    ? PROJECTS.find((project) => project.slug === selectedProjectSlug)
    : null;
  const filteredProjects =
    projectCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === projectCategory);

  const accentText = lightMode ? "text-sky-700" : "text-[#78f6ff]";

  return (
    <div
      className={`page-reveal fixed inset-0 z-[6500] overflow-y-auto pt-20 sm:pt-24 pb-10 sm:pb-28 px-4 sm:px-10 ${
        lightMode
          ? "circuit-grid-light text-slate-900"
          : "circuit-grid-dark text-slate-100"
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {!activeProject ? (
          <div className="space-y-6">
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${
                lightMode ? "border-slate-300" : "border-white/15"
              }`}
            >
              <div className="flex flex-wrap gap-2">
                {["All", "Full-Stack", "UI/UX & Frontend", "3D & Creative"].map(
                  (cat) => (
                    <button
                      type="button"
                      key={cat}
                      aria-pressed={projectCategory === cat}
                      onClick={() => setProjectCategory(cat)}
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      className={`px-3.5 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
                        projectCategory === cat
                          ? lightMode
                            ? "bg-slate-900 text-white border-slate-900 font-bold"
                            : "bg-[#78f6ff] text-[#090b10] border-[#78f6ff] font-bold"
                          : lightMode
                            ? "bg-white/90 text-slate-800 border-slate-300 hover:border-sky-600"
                            : "bg-[#0e131d]/90 text-slate-200 border-white/20 hover:border-[#78f6ff]"
                      }`}
                    >
                      {cat}
                    </button>
                  ),
                )}
              </div>
              <span
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`text-[11px] uppercase tracking-widest ${
                  lightMode ? "text-slate-600" : "text-slate-400"
                }`}
              >
                SHOWING {filteredProjects.length} OF {PROJECTS.length} SYSTEMS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((proj) => (
                <article
                  key={proj.slug}
                  className={`border-2 p-5 flex flex-col justify-between shadow-xl hover:-translate-y-1 transition-all ${
                    lightMode
                      ? "bg-white/95 border-slate-300 hover:border-sky-600 text-slate-900"
                      : "bg-[#0e121a]/95 border-white/15 hover:border-[#78f6ff]/70 text-slate-100"
                  }`}
                >
                  <div>
                    <div
                      className={`h-40 border p-4 flex flex-col justify-between mb-4 relative overflow-hidden ${
                        lightMode
                          ? "bg-slate-900 text-slate-100 border-slate-800"
                          : "bg-[#080c13] border-[#78f6ff]/25 text-slate-100"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                          className="text-[11px] text-[#78f6ff] font-bold"
                        >
                          PRJ // {proj.index}
                        </span>
                        <span
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                          className="text-[10px] uppercase tracking-wider px-2 py-0.5 border border-[#78f6ff]/30 text-slate-200"
                        >
                          {proj.category}
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <h3
                            style={{ fontFamily: "'Chakra Petch', sans-serif" }}
                            className="text-2xl font-bold tracking-wide text-white"
                          >
                            {proj.title}
                          </h3>
                          <p
                            style={{
                              fontFamily: "'JetBrains Mono', monospace",
                            }}
                            className="text-[10px] text-[#78f6ff]/80 uppercase tracking-wider mt-1"
                          >
                            {proj.stack.slice(0, 3).join(" • ")}
                          </p>
                        </div>
                        <Station3DIcon
                          variant={CATEGORY_ICON_MAP[proj.category] || "works"}
                          size={50}
                          lightMode={false}
                        />
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h4 className="font-bold text-base">{proj.title}</h4>
                        <p className={`text-xs font-medium ${accentText}`}>
                          {proj.tagline}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProjectSlug(proj.slug)}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                          lightMode
                            ? "bg-slate-900 text-white hover:bg-sky-700"
                            : "bg-white text-[#0d0e11] hover:bg-[#78f6ff]"
                        }`}
                      >
                        <span>DETAILS</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs opacity-85 leading-relaxed mb-4">
                      {proj.overview}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-current/10">
                    {proj.stack.map((tech) => (
                      <span
                        key={tech}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        className={`text-[10px] px-2 py-0.5 border ${
                          lightMode
                            ? "bg-slate-100 border-slate-300 text-slate-700"
                            : "bg-white/5 border-white/15 text-slate-300"
                        }`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={`border-2 p-6 sm:p-8 shadow-2xl space-y-6 ${
              lightMode
                ? "bg-white/95 border-slate-400 text-slate-900"
                : "bg-[#0e121a]/95 border-[#78f6ff]/40 text-slate-100"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/15 pb-4">
              <button
                type="button"
                onClick={() => onSelectProjectSlug(null)}
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 border text-xs uppercase tracking-wider transition-colors ${
                  lightMode
                    ? "border-slate-400 hover:border-sky-700 hover:text-sky-700"
                    : "border-white/25 hover:border-[#78f6ff] hover:text-[#78f6ff]"
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>BACK TO ALL PROJECTS</span>
              </button>
              <span
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`text-xs font-bold uppercase tracking-widest ${accentText}`}
              >
                CASE STUDY // {activeProject.index} • {activeProject.category}
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  style={{ fontFamily: "'Antonio', sans-serif" }}
                  className="text-3xl sm:text-5xl font-bold uppercase tracking-wide"
                >
                  {activeProject.title}
                </h2>
                <p className={`text-sm font-medium mt-1 ${accentText}`}>
                  {activeProject.tagline}
                </p>
              </div>
              <Station3DIcon
                variant={CATEGORY_ICON_MAP[activeProject.category] || "works"}
                size={60}
                lightMode={lightMode}
              />
            </div>

            <div
              className={`p-4 border flex flex-wrap items-center justify-between gap-3 ${
                lightMode
                  ? "bg-slate-50 border-slate-300"
                  : "bg-[#080c13] border-[#78f6ff]/30"
              }`}
            >
              <div>
                <div
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  className={`text-[10px] uppercase tracking-widest font-bold ${accentText}`}
                >
                  SYSTEM STACK BLUEPRINT
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {activeProject.stack.map((tech) => (
                    <span
                      key={tech}
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      className={`text-[11px] px-2.5 py-1 border ${
                        lightMode
                          ? "bg-white border-slate-300 text-slate-800"
                          : "bg-[#78f6ff]/10 border-[#78f6ff]/30 text-[#b8fbff]"
                      }`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm leading-relaxed">
              <div className="space-y-4">
                <div>
                  <h3
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className={`text-xs uppercase tracking-widest font-bold mb-1 ${accentText}`}
                  >
                    PROJECT OVERVIEW
                  </h3>
                  <p className="opacity-90">{activeProject.overview}</p>
                </div>
                <div>
                  <h3
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className={`text-xs uppercase tracking-widest font-bold mb-1 ${accentText}`}
                  >
                    PROBLEM STATEMENT
                  </h3>
                  <p className="opacity-90">{activeProject.problem}</p>
                </div>
                <div>
                  <h3
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className={`text-xs uppercase tracking-widest font-bold mb-1 ${accentText}`}
                  >
                    PROPOSED SOLUTION &amp; ARCHITECTURE
                  </h3>
                  <p className="opacity-90">{activeProject.solution}</p>
                  <p className="opacity-75 text-xs mt-2">
                    {activeProject.architecture}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className={`text-xs uppercase tracking-widest font-bold mb-1.5 ${accentText}`}
                  >
                    KEY FEATURES
                  </h3>
                  <ul className="space-y-1.5 opacity-90">
                    {activeProject.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${accentText}`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className={`text-xs uppercase tracking-widest font-bold mb-1 ${accentText}`}
                  >
                    CHALLENGES &amp; OUTCOMES
                  </h3>
                  <p className="opacity-90">{activeProject.challenges}</p>
                  <p className="opacity-75 text-xs mt-2">
                    {activeProject.outcomes}
                  </p>
                </div>
                <div
                  className={`p-3.5 border flex flex-wrap items-center gap-2.5 text-[11px] font-mono ${
                    lightMode
                      ? "border-slate-300 bg-slate-50 text-slate-800"
                      : "border-white/15 bg-white/5 text-slate-200"
                  }`}
                >
                  <a
                    href={activeProject.repoUrl || PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-bold uppercase transition-colors ${
                      lightMode
                        ? "border-slate-400 hover:border-sky-700 hover:text-sky-700"
                        : "border-white/25 hover:border-[#78f6ff] hover:text-[#78f6ff]"
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {activeProject.repoUrl
                        ? "View Repository ↗"
                        : "GitHub Profile ↗"}
                    </span>
                  </a>
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-bold uppercase transition-colors ${
                        lightMode
                          ? "border-slate-400 hover:border-sky-700 hover:text-sky-700"
                          : "border-white/25 hover:border-[#78f6ff] hover:text-[#78f6ff]"
                      }`}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      <span>Live Demo ↗</span>
                    </a>
                  )}
                  {onNavigateStation && (
                    <button
                      type="button"
                      onClick={() => onNavigateStation("contact")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-bold uppercase transition-colors ${
                        lightMode
                          ? "bg-slate-900 text-white hover:bg-sky-700"
                          : "bg-[#78f6ff] text-[#090b0f] hover:bg-white"
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>Discuss This Project →</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
