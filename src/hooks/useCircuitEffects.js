import { useCallback, useEffect, useRef } from "react";

/**
 * Web Audio API procedural synthesizer for boot, hover, portal,
 * shockwave, and live satellite transmission sound effects.
 * Safely defers AudioContext creation until after the first user gesture
 * so browsers never emit autoplay policy warnings.
 */
export function useSynthAudio(enabled) {
  const ctxRef = useRef(null);
  const unlockedRef = useRef(false);

  useEffect(() => {
    const unlock = () => {
      unlockedRef.current = true;
      if (ctxRef.current && ctxRef.current.state === "suspended") {
        ctxRef.current.resume().catch(() => {});
      }
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      if (ctxRef.current && ctxRef.current.state !== "closed") {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  const getContext = useCallback(() => {
    if (!enabled) return null;
    const hasGesture =
      unlockedRef.current || Boolean(navigator.userActivation?.hasBeenActive);
    if (!hasGesture) return null;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, [enabled]);

  const playTone = useCallback(
    (freq, endFreq, duration, gainVal = 0.06, type = "sine", delay = 0) => {
      const ctx = getContext();
      if (!ctx || ctx.state !== "running") return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (error) {
        console.warn("Could not play a portfolio sound effect.", error);
      }
    },
    [getContext],
  );

  const playBootSequence = useCallback(() => {
    playTone(180, 420, 0.9, 0.05, "sine", 0.05);
    playTone(540, 880, 0.35, 0.055, "triangle", 1.45);
    playTone(220, 660, 0.65, 0.06, "sawtooth", 2.05);
  }, [playTone]);

  const playHoverTick = useCallback(() => {
    playTone(880, 1180, 0.06, 0.03, "sine", 0);
  }, [playTone]);

  const playEnterWhoosh = useCallback(() => {
    playTone(240, 680, 0.32, 0.05, "triangle", 0);
  }, [playTone]);

  const playPortalFlash = useCallback(() => {
    playTone(480, 960, 0.35, 0.055, "sine", 0);
  }, [playTone]);

  const playExitShockwave = useCallback(() => {
    playTone(620, 140, 0.45, 0.06, "triangle", 0);
  }, [playTone]);

  const playTransmitPulse = useCallback(() => {
    playTone(360, 920, 0.28, 0.055, "sine", 0);
    playTone(540, 1240, 0.36, 0.05, "triangle", 0.14);
  }, [playTone]);

  return {
    playBootSequence,
    playHoverTick,
    playEnterWhoosh,
    playPortalFlash,
    playExitShockwave,
    playTransmitPulse,
  };
}
