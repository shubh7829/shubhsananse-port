import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Box,
  Code2,
  Compass,
  FileText,
  Globe,
  Mail,
  Megaphone,
  X,
} from "lucide-react";
import { PROFILE, STATIONS } from "./data/portfolio.js";
import { useSynthAudio } from "./hooks/useCircuitEffects.js";
import IsometricCircuitWorld from "./components/IsometricCircuitWorld.jsx";
import CyanScreenTransition from "./components/CyanScreenTransition.jsx";
import StationPageContent from "./pages/StationPageContent.jsx";
import Station3DIcon from "./components/Station3DIcon.jsx";

const PREFS_STORAGE_KEY = "shubh_portfolio_prefs_v1";

function loadSavedPrefs() {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [savedPrefs] = useState(loadSavedPrefs);
  const [initialStationId] = useState(() => {
    const rawHash = window.location.hash;
    const stationId = rawHash.match(/^#\/([^/]+)$/)?.[1];
    if (stationId && STATIONS.some((station) => station.id === stationId)) {
      return stationId;
    }
    if (rawHash && rawHash !== "#/" && rawHash !== "#") {
      window.history.replaceState(null, "", "#/");
    }
    return null;
  });
  const [entered, setEntered] = useState(() => Boolean(initialStationId));
  const [bootStartTime, setBootStartTime] = useState(0);

  const [highQuality, setHighQuality] = useState(
    () => savedPrefs.highQuality ?? true,
  );
  const [soundEffects, setSoundEffects] = useState(
    () => savedPrefs.soundEffects ?? true,
  );
  const [lightMode, setLightMode] = useState(
    () => savedPrefs.lightMode ?? false,
  );
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof savedPrefs.reducedMotion === "boolean") {
      return savedPrefs.reducedMotion;
    }
    return Boolean(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  });

  const [fps, setFps] = useState(60);
  const [hoveredStationId, setHoveredStationId] = useState(null);
  const [activeStationId, setActiveStationId] = useState(initialStationId);
  const [pageVisible, setPageVisible] = useState(() =>
    Boolean(initialStationId),
  );
  const [cyanFlash, setCyanFlash] = useState({ active: false, label: "" });
  const [selectedProjectSlug, setSelectedProjectSlug] = useState(null);
  const [activeCredentialIndex, setActiveCredentialIndex] = useState(0);
  const [exitShockwaveTrigger, setExitShockwaveTrigger] = useState(0);
  const [contactTransmitTrigger, setContactTransmitTrigger] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [stationMenuOpen, setStationMenuOpen] = useState(false);

  const transitionTimersRef = useRef([]);
  const exportGlbFnRef = useRef(null);
  const stationMenuRef = useRef(null);

  const {
    playBootSequence,
    playHoverTick,
    playEnterWhoosh,
    playPortalFlash,
    playExitShockwave,
    playTransmitPulse,
  } = useSynthAudio(soundEffects);

  const handleEnterExperience = useCallback(() => {
    setEntered(true);
    setBootStartTime(performance.now());
    if (!reducedMotion) {
      playBootSequence();
    }
  }, [playBootSequence, reducedMotion]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({ highQuality, soundEffects, lightMode, reducedMotion }),
      );
    } catch {
      // Ignore storage failures in private browsing contexts
    }
  }, [highQuality, soundEffects, lightMode, reducedMotion]);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const active = STATIONS.find((s) => s.id === activeStationId);
    document.title = active
      ? `${active.label} — Shubh Sananse`
      : "Shubh Sananse — Interactive 3D Circuit Portfolio";
  }, [activeStationId]);

  useEffect(() => {
    const onHashChange = () => {
      const rawHash = window.location.hash;
      const stationId = rawHash.match(/^#\/([^/]+)$/)?.[1];
      const nextStationId = STATIONS.some((station) => station.id === stationId)
        ? stationId
        : null;
      if (rawHash && rawHash !== "#/" && rawHash !== "#" && !nextStationId) {
        window.history.replaceState(null, "", "#/");
      }
      setEntered(true);
      setStationMenuOpen(false);
      setActiveStationId(nextStationId);
      setPageVisible(Boolean(nextStationId));
      setSelectedProjectSlug(null);
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onHashChange);
    };
  }, []);

  const clearTimers = () => {
    transitionTimersRef.current.forEach(clearTimeout);
    transitionTimersRef.current = [];
  };

  const handleHoverStation = useCallback(
    (id) => {
      setHoveredStationId((prev) => {
        if (id && id !== prev) playHoverTick();
        return id;
      });
    },
    [playHoverTick],
  );

  const handleSelectStation = useCallback(
    (id) => {
      clearTimers();
      if (!id) return;
      setStationMenuOpen(false);
      playEnterWhoosh();
      setActiveStationId(id);
      setPageVisible(false);
      setSelectedProjectSlug(null);

      window.history.pushState(null, "", `#/${id}`);

      if (reducedMotion) {
        setPageVisible(true);
        return;
      }

      if (id === "works" || id === "backstage") {
        const flashLabel =
          id === "works"
            ? "Loading project systems..."
            : "Opening backstage portal...";
        const t1 = setTimeout(() => {
          playPortalFlash();
          setCyanFlash({ active: true, label: flashLabel });
        }, 480);
        const t2 = setTimeout(() => {
          setPageVisible(true);
        }, 840);
        const t3 = setTimeout(() => {
          setCyanFlash({ active: false, label: "" });
        }, 1080);
        transitionTimersRef.current.push(t1, t2, t3);
      } else {
        const t1 = setTimeout(() => {
          setPageVisible(true);
        }, 480);
        transitionTimersRef.current.push(t1);
      }
    },
    [playEnterWhoosh, playPortalFlash, reducedMotion],
  );

  const handleExitStation = useCallback(() => {
    clearTimers();
    playExitShockwave();
    const wasFlashStation =
      activeStationId === "works" || activeStationId === "backstage";

    if (wasFlashStation && !reducedMotion) {
      setCyanFlash({
        active: true,
        label:
          activeStationId === "works"
            ? "Closing project systems..."
            : "Closing portal...",
      });
      setPageVisible(false);
      const t1 = setTimeout(() => {
        setCyanFlash({ active: false, label: "" });
        setActiveStationId(null);
        setSelectedProjectSlug(null);
        setExitShockwaveTrigger((n) => n + 1);
      }, 340);
      transitionTimersRef.current.push(t1);
    } else {
      setPageVisible(false);
      setActiveStationId(null);
      setSelectedProjectSlug(null);
      setExitShockwaveTrigger((n) => n + 1);
    }

    window.history.pushState(null, "", "#/");
  }, [activeStationId, playExitShockwave, reducedMotion]);

  const handleContactTransmit = useCallback(() => {
    playTransmitPulse();
    setContactTransmitTrigger((n) => n + 1);
  }, [playTransmitPulse]);

  const handleRegisterExporter = useCallback((fn) => {
    exportGlbFnRef.current = fn;
  }, []);

  const handleExportGlb = useCallback(async () => {
    if (!exportGlbFnRef.current) return;
    setExportStatus("EXPORTING...");
    try {
      const file = await exportGlbFnRef.current(activeStationId);
      setExportStatus(`SAVED ${file}`);
      window.setTimeout(() => setExportStatus(""), 2800);
    } catch (err) {
      console.error("GLB export failed:", err);
      setExportStatus("EXPORT FAILED");
      window.setTimeout(() => setExportStatus(""), 2600);
    }
  }, [activeStationId]);

  useEffect(() => {
    if (!stationMenuOpen) return undefined;
    const onPointerDown = (e) => {
      if (
        stationMenuRef.current &&
        !stationMenuRef.current.contains(e.target)
      ) {
        setStationMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [stationMenuOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (stationMenuOpen) {
          setStationMenuOpen(false);
        } else if (selectedProjectSlug) {
          setSelectedProjectSlug(null);
        } else if (activeStationId) {
          handleExitStation();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeStationId,
    handleExitStation,
    selectedProjectSlug,
    stationMenuOpen,
  ]);

  const activeStationObj = useMemo(
    () => STATIONS.find((s) => s.id === activeStationId) || null,
    [activeStationId],
  );

  const hudHoverAccent = lightMode
    ? "hover:text-sky-700"
    : "hover:text-[#78f6ff]";

  return (
    <div
      data-reduced-motion={reducedMotion}
      data-light-mode={lightMode}
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      className={`relative w-screen h-screen h-[100dvh] overflow-hidden select-none ${
        lightMode
          ? "bg-[#eaf0f6] text-slate-900"
          : "bg-[#090b10] text-slate-100"
      }`}
    >
      {!entered && (
        <div className="fixed inset-0 z-[9500] bg-[#05070b] flex flex-col items-center justify-center p-6 gap-5">
          <Station3DIcon variant="cpu" size={76} lightMode={false} />
          <div className="text-center space-y-1.5">
            <h1
              style={{ fontFamily: "'Antonio', sans-serif" }}
              className="text-3xl sm:text-4xl font-bold tracking-[0.14em] uppercase text-white"
            >
              {PROFILE.name}
            </h1>
            <p
              style={{ fontFamily: "'Space Mono', monospace" }}
              className="text-[10px] uppercase tracking-[0.24em] text-[#78f6ff]/80"
            >
              3D INTERACTIVE ISOMETRIC CIRCUIT PORTFOLIO
            </p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={handleEnterExperience}
            style={{ fontFamily: "'Space Mono', monospace" }}
            className="neon-btn-dark px-8 py-3 bg-[#09131c] text-[#dcffff] border border-[#7ef8ff] hover:bg-[#8cfaff] hover:text-[#05070b] text-sm font-bold tracking-[0.24em] uppercase transition-all cursor-pointer"
          >
            Enter Circuit
          </button>
        </div>
      )}

      <IsometricCircuitWorld
        entered={entered}
        bootStartTime={bootStartTime}
        highQuality={highQuality}
        lightMode={lightMode}
        reducedMotion={reducedMotion}
        activeStationId={activeStationId}
        hoveredStationId={hoveredStationId}
        activeCredentialIndex={activeCredentialIndex}
        exitShockwaveTrigger={exitShockwaveTrigger}
        contactTransmitTrigger={contactTransmitTrigger}
        onHoverStation={handleHoverStation}
        onSelectStation={handleSelectStation}
        onSelectCredentialIndex={setActiveCredentialIndex}
        onFpsUpdate={setFps}
        onRegisterExporter={handleRegisterExporter}
      />

      <CyanScreenTransition
        active={cyanFlash.active}
        label={cyanFlash.label}
        lightMode={lightMode}
      />

      <StationPageContent
        stationId={activeStationId}
        pageVisible={pageVisible}
        lightMode={lightMode}
        selectedProjectSlug={selectedProjectSlug}
        onSelectProjectSlug={setSelectedProjectSlug}
        activeCredentialIndex={activeCredentialIndex}
        onSelectCredentialIndex={setActiveCredentialIndex}
        onContactTransmit={handleContactTransmit}
        onNavigateStation={handleSelectStation}
      />

      {/* Top-Left Brand Header */}
      <header
        className={`fixed top-4 left-4 sm:top-7 sm:left-9 z-[7500] pointer-events-none transition-colors ${
          activeStationId ? "hidden sm:block" : ""
        }`}
      >
        <h1
          style={{ fontFamily: "'Antonio', sans-serif" }}
          className="portfolio-title text-xl sm:text-2xl font-bold uppercase leading-none"
        >
          {PROFILE.name}
        </h1>
        <p
          style={{ fontFamily: "'Space Mono', monospace" }}
          className={`text-[9px] uppercase tracking-[0.18em] mt-1.5 ${
            lightMode ? "text-slate-600" : "text-slate-400"
          }`}
        >
          FULL-STACK WEB DEVELOPER
        </p>
      </header>

      {/* Top-Center Active Station Badge (Left-aligned on mobile for zero collision) */}
      {activeStationObj && (
        <div className="hud-no-print fixed top-4 left-4 sm:top-7 sm:left-1/2 sm:-translate-x-1/2 z-[7500] pointer-events-none">
          <div
            style={{ fontFamily: "'Antonio', sans-serif" }}
            className={`px-4 py-1.5 sm:px-6 sm:py-2 border-2 text-base sm:text-2xl font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] shadow-lg ${
              lightMode
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-[#0d0e11] border-[#0d0e11]"
            }`}
          >
            {activeStationObj.label}
          </div>
        </div>
      )}

      {/* Top-Right EXIT Button or Live FPS Counter */}
      <div className="hud-no-print fixed top-4 right-4 sm:top-7 sm:right-9 z-[7500]">
        {activeStationId ? (
          <button
            type="button"
            onClick={handleExitStation}
            style={{ fontFamily: "'Space Mono', monospace" }}
            className={`px-4 py-2 sm:px-5 sm:py-2.5 border text-xs sm:text-sm font-bold uppercase tracking-[0.2em] sm:tracking-[0.22em] transition-colors shadow-lg ${
              lightMode
                ? "bg-slate-900 text-white border-slate-900 hover:bg-sky-700 hover:border-sky-700"
                : "bg-[#0d1118]/95 text-white border-white/80 hover:bg-[#78f6ff] hover:text-[#0d0e11] hover:border-[#78f6ff]"
            }`}
          >
            EXIT
          </button>
        ) : (
          <div
            ref={stationMenuRef}
            className="flex items-stretch gap-2 relative"
          >
            <button
              type="button"
              onClick={() => setStationMenuOpen((o) => !o)}
              aria-expanded={stationMenuOpen}
              aria-haspopup="menu"
              aria-label="Toggle station quick navigation menu"
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`px-3 py-2 border text-[10px] font-bold uppercase tracking-[0.16em] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                lightMode
                  ? "bg-white/95 border-slate-400 text-slate-900 hover:border-sky-700 hover:text-sky-700"
                  : "bg-[#0d1118]/90 border-white/40 text-slate-100 hover:border-[#78f6ff] hover:text-[#78f6ff]"
              }`}
            >
              {stationMenuOpen ? (
                <X className="w-3.5 h-3.5" />
              ) : (
                <Compass className="w-3.5 h-3.5" />
              )}
              <span>STATIONS</span>
            </button>

            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className={`hidden sm:block w-24 px-3 py-2 border ${
                lightMode
                  ? "bg-white/90 border-slate-400 text-slate-900"
                  : "bg-[#0d1118]/90 border-white/40 text-slate-100"
              }`}
            >
              <div
                className={`w-full h-[2px] mb-1.5 ${
                  lightMode ? "bg-sky-700" : "bg-[#78f6ff]"
                }`}
              />
              <div className="flex items-baseline justify-between">
                <span className="text-[9px] tracking-widest opacity-70">
                  FPS
                </span>
                <span className="text-lg font-bold leading-none tracking-wider">
                  {fps}
                </span>
              </div>
            </div>

            {stationMenuOpen && (
              <nav
                role="menu"
                aria-label="Circuit stations"
                className={`absolute right-0 top-full mt-2 w-60 border-2 p-2.5 shadow-2xl space-y-1 ${
                  lightMode
                    ? "bg-white/95 border-slate-400 text-slate-900"
                    : "neon-border-dark bg-[#0a1019]/95 border-[#78f6ff]/50 text-slate-100"
                }`}
              >
                {STATIONS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelectStation(st.id)}
                    style={{ fontFamily: "'Space Mono', monospace" }}
                    className={`w-full px-2.5 py-2 border flex items-center justify-between text-left text-[11px] uppercase tracking-wider transition-colors ${
                      lightMode
                        ? "border-transparent hover:border-sky-600 hover:bg-sky-50"
                        : "border-transparent hover:border-[#78f6ff]/60 hover:bg-[#78f6ff]/10"
                    }`}
                  >
                    <span className="font-bold">{st.label}</span>
                    <Station3DIcon
                      variant={st.id}
                      size={22}
                      lightMode={lightMode}
                    />
                  </button>
                ))}
              </nav>
            )}
          </div>
        )}
      </div>

      {/* Bottom-Left Controls + Blender .GLB Export */}
      <div
        style={{ fontFamily: "'Space Mono', monospace" }}
        className={`hud-no-print fixed bottom-4 left-4 sm:bottom-7 sm:left-9 z-[7500] space-y-1.5 sm:space-y-2 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] ${
          activeStationId ? "hidden sm:block" : ""
        }`}
      >
        {[
          {
            label: "HIGH QUALITY",
            active: highQuality,
            toggle: () => setHighQuality((p) => !p),
          },
          {
            label: "SOUND EFFECTS",
            active: soundEffects,
            toggle: () => setSoundEffects((p) => !p),
          },
          {
            label: "LIGHT MODE",
            active: lightMode,
            toggle: () => setLightMode((p) => !p),
          },
          {
            label: "REDUCED MOTION",
            active: reducedMotion,
            toggle: () => setReducedMotion((p) => !p),
          },
        ].map((ctrl) => (
          <button
            key={ctrl.label}
            type="button"
            aria-pressed={ctrl.active}
            onClick={ctrl.toggle}
            className={`flex items-center gap-2.5 transition-colors ${hudHoverAccent}`}
          >
            <span
              className={`w-4 h-4 border flex items-center justify-center ${
                lightMode ? "border-slate-800" : "border-white/75"
              }`}
            >
              {ctrl.active && (
                <span
                  className={`w-2 h-2 ${
                    lightMode ? "bg-sky-700" : "bg-[#78f6ff]"
                  }`}
                />
              )}
            </span>
            <span>{ctrl.label}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={handleExportGlb}
          title="Export current 3D scene as .GLB for Blender"
          className={`hidden sm:inline-flex mt-1 items-center gap-2 px-2.5 py-1.5 border text-[10px] font-bold tracking-[0.16em] transition-colors ${
            lightMode
              ? "bg-white/90 border-slate-400 text-slate-900 hover:border-sky-700 hover:text-sky-700"
              : "neon-btn-dark bg-[#08131d]/95 border-[#78f6ff]/70 text-[#b8fdff] hover:bg-[#8cfaff] hover:text-[#090b10]"
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          <span>{exportStatus || "EXPORT 3D .GLB"}</span>
        </button>
      </div>

      {/* Bottom-Center Quick Station Bar (Overview) or Links */}
      <div
        style={{ fontFamily: "'Space Mono', monospace" }}
        className="hud-no-print hidden lg:flex fixed bottom-7 left-1/2 -translate-x-1/2 z-[7500] items-center gap-5 text-[11px] uppercase tracking-[0.18em]"
      >
        <span className="font-bold">LINKS</span>
        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-colors ${hudHoverAccent}`}
        >
          <span>LINKEDIN</span>
          <Globe className="w-3.5 h-3.5" />
        </a>
        <a
          href={PROFILE.github}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-colors ${hudHoverAccent}`}
        >
          <span>GITHUB</span>
          <Code2 className="w-3.5 h-3.5" />
        </a>
        <a
          href={`mailto:${PROFILE.email}`}
          className={`inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-colors ${hudHoverAccent}`}
        >
          <span>EMAIL</span>
          <Mail className="w-3.5 h-3.5" />
        </a>
        <button
          type="button"
          onClick={() => handleSelectStation("resume")}
          className={`inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-colors ${hudHoverAccent}`}
        >
          <span>RESUME</span>
          <FileText className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom-Right Contact CTA */}
      <div
        className={`hud-no-print fixed bottom-4 right-4 sm:bottom-7 sm:right-9 z-[7500] items-stretch gap-1.5 sm:gap-2 ${
          activeStationId ? "hidden sm:flex" : "flex"
        }`}
      >
        <button
          type="button"
          onClick={() => handleSelectStation("contact")}
          style={{ fontFamily: "'Space Mono', monospace" }}
          className={`px-3 py-2 sm:px-5 sm:py-3 border text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] transition-all flex items-center gap-2 ${
            lightMode
              ? "bg-white/95 border-slate-500 hover:border-sky-700 hover:text-sky-700 text-slate-900"
              : "bg-[#0d1118]/95 border-white/55 hover:border-[#78f6ff] hover:text-[#78f6ff] text-slate-100"
          }`}
        >
          <span>OPEN TO WORK</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectStation("contact")}
          aria-label="Open Contact Station"
          className={`w-10 sm:w-12 border transition-colors flex items-center justify-center ${
            lightMode
              ? "bg-slate-900 text-white border-slate-900 hover:bg-sky-700 hover:border-sky-700"
              : "bg-white text-[#0d0e11] border-white hover:bg-[#78f6ff] hover:border-[#78f6ff]"
          }`}
        >
          <Megaphone className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
