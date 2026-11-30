import React, { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ALL_CREDENTIALS } from "../data/portfolio.js";
import Station3DIcon from "../components/Station3DIcon.jsx";

const CREDENTIAL_ICON_VARIANTS = {
  "mtech-edu": "ai_neural",
  "btech-edu": "grad_cap",
  ucmas: "abacus",
  "jee-main": "atom",
  xenesis: "tesla_coil",
  "nptel-iot": "iot_hub",
  "nptel-cn": "net_globe",
  "appliance-repair": "gears",
};

const SHORT_NAMES = {
  "mtech-edu": "NEXUS-AI",
  "btech-edu": "SCHOLAR",
  ucmas: "CALC-BOT",
  "jee-main": "QUANTUM",
  xenesis: "VOLT-MECH",
  "nptel-iot": "IOT-DRONE",
  "nptel-cn": "ROUTER",
  "appliance-repair": "FIX-BOT",
};

export default function CredentialsPage({
  lightMode,
  activeCredentialIndex,
  onSelectCredentialIndex,
}) {
  const selectedCred =
    ALL_CREDENTIALS[activeCredentialIndex] || ALL_CREDENTIALS[0];
  const accentText = lightMode ? "text-sky-700" : "text-[#78f6ff]";
  const activeIconVariant =
    CREDENTIAL_ICON_VARIANTS[selectedCred.id] || "credentials";

  const handleStep = (delta) => {
    const next =
      (activeCredentialIndex + delta + ALL_CREDENTIALS.length) %
      ALL_CREDENTIALS.length;
    onSelectCredentialIndex(next);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") {
        onSelectCredentialIndex(
          (activeCredentialIndex + 1) % ALL_CREDENTIALS.length,
        );
      } else if (e.key === "ArrowLeft") {
        onSelectCredentialIndex(
          (activeCredentialIndex - 1 + ALL_CREDENTIALS.length) %
            ALL_CREDENTIALS.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeCredentialIndex, onSelectCredentialIndex]);

  return (
    <div className="page-reveal fixed inset-0 z-[6500] pointer-events-none flex items-center px-4 sm:px-10 pt-16 sm:pt-20 pb-4 sm:pb-24">
      <div
        className={`pointer-events-auto w-full max-w-[400px] max-h-[calc(100dvh-5.5rem)] sm:max-h-[76vh] overflow-y-auto border-2 p-5 sm:p-6 shadow-2xl space-y-4 ${
          lightMode
            ? "bg-white/95 border-slate-400 text-slate-900"
            : "neon-border-dark bg-[#0a1019]/95 border-[#78f6ff]/55 text-slate-100"
        }`}
      >
        <div aria-live="polite" className="space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-current/15 pb-3.5">
            <div>
              <div
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`text-[10px] uppercase tracking-widest font-bold ${accentText}`}
              >
                {selectedCred.code} // 0{activeCredentialIndex + 1} OF 0
                {ALL_CREDENTIALS.length}
              </div>
              <h3
                style={{ fontFamily: "'Antonio', sans-serif" }}
                className="text-2xl font-bold uppercase tracking-wide mt-1 leading-tight"
              >
                {selectedCred.label}
              </h3>
              <p
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="text-[11px] opacity-75 mt-1"
              >
                {selectedCred.role}
              </p>
            </div>
            <Station3DIcon
              variant={activeIconVariant}
              size={54}
              lightMode={lightMode}
            />
          </div>

          <div className="space-y-2">
            <p className={`text-xs italic font-medium ${accentText}`}>
              &ldquo;{selectedCred.quote}&rdquo;
            </p>
            <p className="text-xs leading-relaxed opacity-85">
              {selectedCred.detail}
            </p>
          </div>
        </div>

        {/* 4x2 Mini Visual Gallery Selector (mirrors the 4x2 3D exhibition stage on the right) */}
        <div className="pt-2 border-t border-current/15 space-y-2.5">
          <div className="flex items-center justify-between">
            <span
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
              className="text-[10px] uppercase tracking-widest opacity-70"
            >
              CLICK 3D ROBOT OR UNIT TILE
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous credential"
                className="p-1 border border-current/25 hover:border-current transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next credential"
                className="p-1 border border-current/25 hover:border-current transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {ALL_CREDENTIALS.map((c, idx) => {
              const isSelected = idx === activeCredentialIndex;
              const tileVariant =
                CREDENTIAL_ICON_VARIANTS[c.id] || "credentials";
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectCredentialIndex(idx)}
                  className={`p-2 border flex flex-col items-center justify-center gap-1 text-center transition-colors ${
                    isSelected
                      ? lightMode
                        ? "bg-sky-700 text-white border-sky-700"
                        : "bg-[#78f6ff]/20 text-[#78f6ff] border-[#78f6ff]"
                      : lightMode
                        ? "bg-slate-50 border-slate-300 text-slate-800 hover:border-sky-600"
                        : "bg-[#080d15]/90 border-white/15 text-slate-300 hover:border-[#78f6ff]/70"
                  }`}
                >
                  <Station3DIcon
                    variant={tileVariant}
                    size={26}
                    lightMode={isSelected && lightMode ? false : lightMode}
                  />
                  <span
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="text-[9px] font-bold uppercase tracking-tight leading-none truncate w-full"
                  >
                    {SHORT_NAMES[c.id] || `0${idx + 1}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
