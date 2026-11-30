import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  RotateCcw,
  Send,
} from "lucide-react";
import { PROFILE } from "../data/portfolio.js";
import Station3DIcon from "../components/Station3DIcon.jsx";

const MAX_NAME_LEN = 120;
const MAX_EMAIL_LEN = 254;
const MAX_SUBJECT_LEN = 160;
const MAX_MESSAGE_LEN = 1000;
const FETCH_TIMEOUT_MS = 10000;

export default function ContactPage({ lightMode, onContactTransmit }) {
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | ready | error
  const [noticeText, setNoticeText] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);
  const submitTimerRef = useRef(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const accentText = lightMode ? "text-sky-700" : "text-[#78f6ff]";
  const errorTextClass = lightMode ? "text-red-700" : "text-red-400";

  const validateFields = (form) => {
    const errs = {};
    const nameTrim = form.name.trim();
    if (nameTrim.length < 2) {
      errs.name = "Please enter your full name (at least 2 characters).";
    } else if (nameTrim.length > MAX_NAME_LEN) {
      errs.name = `Name must be ${MAX_NAME_LEN} characters or fewer.`;
    }
    const emailTrim = form.email.trim();
    if (
      emailTrim.length > MAX_EMAIL_LEN ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)
    ) {
      errs.email = "Please provide a valid email address.";
    }
    if (form.subject.trim().length > MAX_SUBJECT_LEN) {
      errs.subject = `Subject must be ${MAX_SUBJECT_LEN} characters or fewer.`;
    }
    const msgLen = form.message.trim().length;
    if (msgLen < 10) {
      errs.message = "Please write a brief message (at least 10 characters).";
    } else if (msgLen > MAX_MESSAGE_LEN) {
      errs.message = `Message must be ${MAX_MESSAGE_LEN} characters or fewer.`;
    }
    return errs;
  };

  const updateField = (key, value) => {
    setContactForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (status === "error") {
      setStatus("idle");
      setNoticeText("");
    }
  };

  const buildMailtoHref = () => {
    const subj =
      contactForm.subject.trim() ||
      `Portfolio Inquiry from ${contactForm.name.trim()}`;
    const body = [
      `Name: ${contactForm.name.trim()}`,
      `Email: ${contactForm.email.trim()}`,
      "",
      contactForm.message.trim(),
    ].join("\n");
    return `mailto:${PROFILE.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  };

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    // Honeypot spam protection
    if (contactForm.website.trim()) return;

    const errs = validateFields(contactForm);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const firstErr = Object.values(errs)[0];
      setStatus("error");
      setNoticeText(firstErr);
      return;
    }

    setStatus("sending");
    setNoticeText("Establishing telemetry uplink...");
    if (onContactTransmit) onContactTransmit();

    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;

    if (endpoint) {
      if (abortControllerRef.current) abortControllerRef.current.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const timeoutId = window.setTimeout(
        () => controller.abort(),
        FETCH_TIMEOUT_MS,
      );
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: contactForm.name.trim(),
            email: contactForm.email.trim(),
            subject: contactForm.subject.trim() || "Portfolio Contact Inquiry",
            message: contactForm.message.trim(),
          }),
        });
        if (!response.ok) {
          throw new Error(`Endpoint responded with status ${response.status}`);
        }
        setStatus("sent");
        setNoticeText(
          "Transmission delivered successfully. Shubh will reply to your email shortly.",
        );
      } catch (err) {
        console.warn("Contact endpoint dispatch failed:", err);
        setStatus("ready");
        setNoticeText(
          "Live endpoint unavailable right now. Use Open Email App or Copy Inquiry below to send directly.",
        );
      } finally {
        window.clearTimeout(timeoutId);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
      return;
    }

    // Brief cinematic uplink delay synced with the 3D satellite beam
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    submitTimerRef.current = window.setTimeout(() => {
      setStatus("ready");
      setNoticeText(
        "Signal validated and ready! Launch your email app with everything pre-filled or copy the formatted message below.",
      );
    }, 450);
  };

  const copyInquiry = async () => {
    const subjectLine = contactForm.subject.trim()
      ? `Subject: ${contactForm.subject.trim()}\n`
      : "";
    const text =
      `To: ${PROFILE.email}\n` +
      `Name: ${contactForm.name.trim()}\n` +
      `Email: ${contactForm.email.trim()}\n` +
      subjectLine +
      `Message:\n${contactForm.message.trim()}`;

    const fallbackCopy = () => {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.focus();
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    };

    try {
      let copiedOk = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          copiedOk = true;
        } catch {
          copiedOk = fallbackCopy();
        }
      } else {
        copiedOk = fallbackCopy();
      }
      if (!copiedOk) {
        throw new Error("Clipboard copy command failed");
      }
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setNoticeText(
        "Could not access clipboard automatically. Please use Open Email App below or copy the details manually.",
      );
    }
  };

  const handleReset = () => {
    setContactForm({
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    });
    setFieldErrors({});
    setStatus("idle");
    setNoticeText("");
    setCopied(false);
  };

  const inputBase = lightMode
    ? "bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-sky-600"
    : "bg-[#090c12]/90 border-white/20 text-slate-100 placeholder:text-slate-500 focus:border-[#78f6ff]";

  return (
    <div className="page-reveal fixed inset-0 z-[6500] pointer-events-none flex items-center px-4 sm:px-12 pt-16 sm:pt-20 pb-4 sm:pb-24">
      <div
        className={`pointer-events-auto w-full max-w-lg max-h-[calc(100dvh-5.5rem)] sm:max-h-[76vh] overflow-y-auto border-2 p-5 sm:p-7 shadow-2xl ${
          lightMode
            ? "bg-white/95 border-slate-400 text-slate-900"
            : "neon-border-dark bg-[#0a1019]/95 border-[#78f6ff]/55 text-slate-100"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-current/15 pb-3.5 mb-4">
          <div>
            <div
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
              className={`text-[10px] uppercase tracking-widest font-bold ${accentText}`}
            >
              UPLINK TERMINAL // {PROFILE.location}
            </div>
            <h2
              style={{ fontFamily: "'Antonio', sans-serif" }}
              className="text-2xl sm:text-3xl font-bold uppercase tracking-wide mt-0.5"
            >
              SEND A TRANSMISSION
            </h2>
          </div>
          <Station3DIcon variant="contact" size={46} lightMode={lightMode} />
        </div>

        <form onSubmit={handleContactSubmit} noValidate className="space-y-3.5">
          {/* Anti-spam honeypot */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={contactForm.website}
            onChange={(e) => updateField("website", e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="cf-name"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="block text-[11px] uppercase tracking-wider opacity-80 mb-1"
              >
                Full name *
              </label>
              <input
                id="cf-name"
                type="text"
                required
                maxLength={MAX_NAME_LEN}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "cf-name-err" : undefined}
                value={contactForm.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Your full name"
                className={`w-full px-3.5 py-2.5 border text-sm outline-none transition-colors ${inputBase} ${
                  fieldErrors.name ? "border-red-500" : ""
                }`}
              />
              {fieldErrors.name && (
                <p
                  id="cf-name-err"
                  className={`text-[11px] font-medium mt-1 ${errorTextClass}`}
                >
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cf-email"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="block text-[11px] uppercase tracking-wider opacity-80 mb-1"
              >
                Email *
              </label>
              <input
                id="cf-email"
                type="email"
                required
                maxLength={MAX_EMAIL_LEN}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "cf-email-err" : undefined
                }
                value={contactForm.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="you@domain.com"
                className={`w-full px-3.5 py-2.5 border text-sm outline-none transition-colors ${inputBase} ${
                  fieldErrors.email ? "border-red-500" : ""
                }`}
              />
              {fieldErrors.email && (
                <p
                  id="cf-email-err"
                  className={`text-[11px] font-medium mt-1 ${errorTextClass}`}
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="cf-subject"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
              className="block text-[11px] uppercase tracking-wider opacity-80 mb-1"
            >
              Subject (optional)
            </label>
            <input
              id="cf-subject"
              type="text"
              maxLength={MAX_SUBJECT_LEN}
              aria-invalid={Boolean(fieldErrors.subject)}
              aria-describedby={
                fieldErrors.subject ? "cf-subject-err" : undefined
              }
              value={contactForm.subject}
              onChange={(e) => updateField("subject", e.target.value)}
              placeholder="Project collaboration, role, or freelance inquiry"
              className={`w-full px-3.5 py-2 border text-sm outline-none transition-colors ${inputBase} ${
                fieldErrors.subject ? "border-red-500" : ""
              }`}
            />
            {fieldErrors.subject && (
              <p
                id="cf-subject-err"
                className={`text-[11px] font-medium mt-1 ${errorTextClass}`}
              >
                {fieldErrors.subject}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="cf-message"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="block text-[11px] uppercase tracking-wider opacity-80"
              >
                Message *
              </label>
              <span
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`text-[10px] ${
                  contactForm.message.length > MAX_MESSAGE_LEN
                    ? `${errorTextClass} font-bold`
                    : "opacity-65"
                }`}
              >
                {contactForm.message.length} / {MAX_MESSAGE_LEN}
              </span>
            </div>
            <textarea
              id="cf-message"
              rows={4}
              required
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={
                fieldErrors.message ? "cf-message-err" : undefined
              }
              value={contactForm.message}
              onChange={(e) => updateField("message", e.target.value)}
              placeholder="Write your project or collaboration inquiry..."
              className={`w-full px-3.5 py-2.5 border text-sm outline-none transition-colors ${inputBase} ${
                fieldErrors.message ? "border-red-500" : ""
              }`}
            />
            {fieldErrors.message && (
              <p
                id="cf-message-err"
                className={`text-[11px] font-medium mt-1 ${errorTextClass}`}
              >
                {fieldErrors.message}
              </p>
            )}
          </div>

          <div
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="text-[11px] leading-relaxed space-y-1 pt-2 border-t border-current/15"
          >
            <div>
              EMAIL:{" "}
              <a
                href={`mailto:${PROFILE.email}`}
                className={`font-bold underline hover:opacity-80 ${accentText}`}
              >
                {PROFILE.email}
              </a>
            </div>
            <div className="flex flex-wrap gap-4">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-semibold hover:underline ${accentText}`}
              >
                LINKEDIN ↗
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-semibold hover:underline ${accentText}`}
              >
                GITHUB ↗
              </a>
              <span className="opacity-75">PHONE: {PROFILE.phone}</span>
            </div>
          </div>

          {status !== "idle" && (
            <div
              role={status === "error" ? "alert" : "status"}
              className={`p-3.5 border text-xs space-y-2.5 ${
                status === "error"
                  ? lightMode
                    ? "bg-red-50 border-red-400 text-red-700"
                    : "bg-red-500/15 border-red-500/45 text-red-300"
                  : lightMode
                    ? "bg-sky-50 border-sky-600/50 text-sky-900"
                    : "bg-[#78f6ff]/10 border-[#78f6ff]/50 text-[#bdfaff]"
              }`}
            >
              <div className="flex items-start gap-2">
                {status === "sent" || status === "ready" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{noticeText}</span>
              </div>

              {(status === "ready" || status === "sent") && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <a
                    href={buildMailtoHref()}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-bold uppercase text-[11px] transition-colors ${
                      lightMode
                        ? "bg-slate-900 text-white hover:bg-sky-700"
                        : "bg-[#78f6ff] text-[#090b10] hover:bg-white"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Open Email App</span>
                  </a>
                  <button
                    type="button"
                    onClick={copyInquiry}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-current/40 hover:border-current font-bold uppercase text-[11px] transition-colors"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? "Copied!" : "Copy Inquiry"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 opacity-80 hover:opacity-100 uppercase text-[11px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className={`w-full py-3 font-bold text-xs uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 ${
              lightMode
                ? "bg-slate-900 text-white hover:bg-sky-700"
                : "bg-white text-[#0d0e11] hover:bg-[#78f6ff]"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {status === "sending" ? "TRANSMITTING..." : "SEND TRANSMISSION"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
