import React from "react";

export default function CyanScreenTransition({ active, label, lightMode }) {
  if (!active) return null;
  return (
    <div
      aria-live="polite"
      className={`fixed inset-0 z-[7200] flex flex-col items-center justify-center p-6 transition-opacity duration-300 ${
        lightMode
          ? "bg-[#d6f4ff] text-[#0d0e11]"
          : "bg-[#06131c] text-[#8cf9ff]"
      }`}
    >
      <div className="w-full max-w-md space-y-3 text-center">
        <div
          className={`w-full h-1.5 overflow-hidden ${
            lightMode ? "bg-[#0d0e11]/15" : "bg-[#78f6ff]/20"
          }`}
        >
          <div
            className={`h-full animate-[loadBar_0.55s_ease-out_forwards] ${
              lightMode ? "bg-[#0d0e11]" : "bg-[#78f6ff]"
            }`}
          />
        </div>
        <p
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
          className="text-xs tracking-[0.22em] uppercase font-bold"
        >
          {label}
        </p>
      </div>
    </div>
  );
}
