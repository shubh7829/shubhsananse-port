import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "An unexpected rendering error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error("Portfolio ErrorBoundary caught an error:", error, info);
  }

  handleReload = () => {
    window.location.hash = "#/";
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen w-screen bg-[#090b0f] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full border-2 border-[#78f6ff]/60 bg-[#0a1019] p-6 space-y-4 shadow-2xl">
          <div
            style={{ fontFamily: "'Space Mono', monospace" }}
            className="text-[11px] uppercase tracking-widest text-[#78f6ff] font-bold"
          >
            SYSTEM RECOVERY // CIRCUIT INTERRUPT
          </div>
          <h1
            style={{ fontFamily: "'Antonio', sans-serif" }}
            className="text-3xl font-bold uppercase tracking-wide"
          >
            SOMETHING WENT WRONG
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            style={{ fontFamily: "'Space Mono', monospace" }}
            className="w-full py-2.5 bg-[#78f6ff] text-[#090b0f] hover:bg-white text-xs font-bold uppercase tracking-[0.2em] transition-colors cursor-pointer"
          >
            RELOAD CIRCUIT
          </button>
        </div>
      </div>
    );
  }
}
