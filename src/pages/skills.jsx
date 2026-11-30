import React, { useState } from "react";
import { PROFILE } from "../data/portfolio.js";
import Station3DIcon from "../components/Station3DIcon.jsx";

const GROUP_VARIANTS = {
  LANGUAGES: "cpu",
  "FRAMEWORKS & UI": "skills",
  "DATABASES & DATA": "works",
  "TOOLS & DISCIPLINES": "experience",
};

const SKILL_DESCRIPTIONS = {
  Python:
    "Data analysis, machine learning workflows, scripting & backend problem-solving.",
  Java: "Object-oriented programming, data structures & core software engineering.",
  JavaScript:
    "Interactive browser experiences, async APIs & modern ES6+ web applications.",
  TypeScript:
    "Type-safe frontend & full-stack application architecture with React and Node.",
  HTML5: "Semantic, accessible, SEO-structured web document foundations.",
  CSS3: "Responsive layouts, custom animations & modern visual design systems.",
  "React.js":
    "Component-driven UI engineering, hooks, state management & SPAs.",
  "Node.js":
    "Server-side JavaScript runtime & RESTful backend service architecture.",
  "Express.js":
    "Middleware routing, JWT authentication & structured API endpoints.",
  "Tailwind CSS":
    "Utility-first responsive styling & rapid design system implementation.",
  Bootstrap: "Responsive grid layouts & structured UI prototyping.",
  MongoDB: "Document-oriented NoSQL schema design for full-stack web apps.",
  MySQL: "Relational database modeling, SQL queries & normalized schemas.",
  PostgreSQL:
    "Structured relational data modeling & multi-role application persistence.",
  Supabase:
    "Backend-as-a-service authentication, PostgreSQL database & real-time APIs.",
  "Power BI":
    "Interactive KPI dashboards, DAX measures & structured business intelligence visualizations.",
  "MS Excel":
    "Data cleaning, pivot analytics, lookup formulas & structured reporting.",
  Git: "Branching workflows, version history & collaborative code management.",
  GitHub:
    "Repository hosting, pull requests & structured project documentation.",
  "UI/UX Design":
    "Typography hierarchy, wireframe systems, usability & motion choreography.",
  "AI & Data Science":
    "M.Tech specialization in machine learning, data analysis & intelligent systems.",
  "REST APIs":
    "Client-server integration, validation, status handling & structured payloads.",
};

export default function SkillsPage({ lightMode }) {
  const [activeSkillItem, setActiveSkillItem] = useState("React.js");
  const accentText = lightMode ? "text-sky-700" : "text-[#78f6ff]";

  return (
    <div className="page-reveal fixed inset-0 z-[6500] pointer-events-none flex items-center justify-end px-4 sm:px-12 pt-16 sm:pt-20 pb-4 sm:pb-24">
      <div className="pointer-events-auto w-full lg:w-[52%] space-y-4 max-h-[calc(100dvh-5.5rem)] sm:max-h-[76vh] overflow-y-auto pr-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PROFILE.skillsGroups.map((grp) => (
            <div
              key={grp.title}
              className={`border-2 p-5 shadow-xl ${
                lightMode
                  ? "bg-white/95 border-slate-400 text-slate-900"
                  : "bg-[#0e121a]/95 border-white/20 text-slate-100"
              }`}
            >
              <div className="flex items-center justify-between border-b border-current/15 pb-2.5 mb-3">
                <h3
                  style={{ fontFamily: "'Antonio', sans-serif" }}
                  className="text-lg font-bold uppercase tracking-[0.12em]"
                >
                  {grp.title}
                </h3>
                <Station3DIcon
                  variant={GROUP_VARIANTS[grp.title] || "skills"}
                  size={30}
                  lightMode={lightMode}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {grp.items.map((item) => {
                  const isSelected = activeSkillItem === item;
                  return (
                    <button
                      type="button"
                      key={item}
                      aria-pressed={isSelected}
                      onClick={() => setActiveSkillItem(item)}
                      style={{ fontFamily: "'Space Mono', monospace" }}
                      className={`p-2.5 border text-xs font-medium flex items-center gap-2 text-left transition-colors ${
                        isSelected
                          ? lightMode
                            ? "bg-sky-700 text-white border-sky-700 font-bold"
                            : "bg-[#78f6ff]/20 border-[#78f6ff] text-[#78f6ff] font-bold"
                          : lightMode
                            ? "bg-slate-50 border-slate-300 text-slate-900 hover:border-sky-600"
                            : "bg-[#090c12]/90 border-white/15 text-slate-200 hover:border-[#78f6ff]"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rotate-45 shrink-0 ${
                          isSelected
                            ? lightMode
                              ? "bg-white"
                              : "bg-[#78f6ff]"
                            : lightMode
                              ? "bg-sky-600"
                              : "bg-[#5ce1e6]"
                        }`}
                      />
                      <span className="truncate">{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div
          aria-live="polite"
          className={`border-2 p-4 flex items-center gap-4 shadow-xl ${
            lightMode
              ? "bg-white/95 border-sky-600/50 text-slate-900"
              : "neon-border-dark bg-[#0a1019]/95 border-[#78f6ff]/55 text-slate-100"
          }`}
        >
          <Station3DIcon variant="skills" size={42} lightMode={lightMode} />
          <div>
            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`text-[11px] uppercase tracking-widest font-bold ${accentText}`}
            >
              SELECTED SKILL // {activeSkillItem}
            </div>
            <p className="text-xs opacity-90 mt-1">
              {SKILL_DESCRIPTIONS[activeSkillItem] ||
                "Verified technical skill applied across full-stack, UI/UX, and AI/Data Science projects."}
            </p>
          </div>
        </div>

        <p
          style={{ fontFamily: "'Space Mono', monospace" }}
          className="text-[11px] opacity-75 px-1"
        >
          NOTE: Click any skill node to inspect usage • Verified stack only.
        </p>
      </div>
    </div>
  );
}
