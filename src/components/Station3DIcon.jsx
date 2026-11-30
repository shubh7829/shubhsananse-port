import React from "react";

/**
 * Crisp, zero-blur 3D Isometric Motion Icon Component.
 * Replaces flat/blurry icons across all station pages, cards, and navigation
 * with sharp beveled isometric 3D micro-monuments and smooth GPU motion.
 */
export default function Station3DIcon({
  variant = "cpu",
  size = 44,
  lightMode = false,
  className = "",
}) {
  const palette = lightMode
    ? {
        top: "#0ea5e9",
        left: "#0f172a",
        right: "#1e293b",
        stroke: "#0284c7",
        accent: "#38bdf8",
        bright: "#0369a1",
        glowBg: "rgba(2, 132, 199, 0.14)",
      }
    : {
        top: "#78f6ff",
        left: "#111827",
        right: "#1e293b",
        stroke: "#5ce1e6",
        accent: "#a5f3fc",
        bright: "#ffffff",
        glowBg: "rgba(120, 246, 255, 0.14)",
      };

  const renderShape = () => {
    switch (variant) {
      case "works":
        return (
          <g className="iso3d-float">
            {/* Base isometric plinth */}
            <polygon
              points="32,54 10,42 32,30 54,42"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Left server monolith */}
            <polygon
              points="15,40 15,20 25,25 25,45"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="25,45 25,25 32,21 32,41"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="15,20 22,16 32,21 25,25"
              fill={palette.top}
              fillOpacity="0.85"
              stroke={palette.bright}
              strokeWidth="1.2"
            />
            {/* Right tall server monolith */}
            <polygon
              points="33,43 33,14 43,19 43,48"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="43,48 43,19 50,15 50,44"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="33,14 40,10 50,15 43,19"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.2"
            />
            {/* Animated LED strips */}
            <line
              x1="37"
              y1="21"
              x2="37"
              y2="40"
              stroke={palette.top}
              strokeWidth="2.4"
              strokeDasharray="4 3"
              className="iso3d-dash"
            />
            <line
              x1="19"
              y1="26"
              x2="19"
              y2="39"
              stroke={palette.accent}
              strokeWidth="2"
              strokeDasharray="3 3"
              className="iso3d-dash"
            />
          </g>
        );

      case "contact":
        return (
          <g className="iso3d-float">
            {/* Pedestal base */}
            <polygon
              points="32,56 16,48 32,40 48,48"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <polygon
              points="26,48 26,34 38,34 38,48"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            {/* Parabolic dish */}
            <ellipse
              cx="32"
              cy="28"
              rx="17"
              ry="9"
              transform="rotate(-18 32 28)"
              fill={palette.left}
              stroke={palette.top}
              strokeWidth="2"
            />
            <line
              x1="32"
              y1="28"
              x2="41"
              y2="14"
              stroke={palette.bright}
              strokeWidth="2"
            />
            <circle
              cx="42"
              cy="13"
              r="3.2"
              fill={palette.top}
              className="iso3d-pulse"
            />
            {/* Expanding telemetry wave arcs */}
            <path
              d="M46,9 A8,8 0 0,1 51,18"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.8"
              className="iso3d-pulse"
            />
            <path
              d="M49,5 A14,14 0 0,1 57,20"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.4"
              strokeOpacity="0.7"
              className="iso3d-pulse"
            />
          </g>
        );

      case "resume":
        return (
          <g className="iso3d-float">
            {/* 3D Isometric Document Slab */}
            <polygon
              points="18,12 42,8 50,14 50,52 26,56 18,50"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.6"
            />
            <polygon
              points="18,12 42,8 50,14 26,18"
              fill={palette.top}
              fillOpacity="0.75"
              stroke={palette.bright}
              strokeWidth="1.2"
            />
            {/* Crisp CV lines */}
            <line
              x1="28"
              y1="25"
              x2="45"
              y2="22"
              stroke={palette.top}
              strokeWidth="2.2"
            />
            <line
              x1="28"
              y1="32"
              x2="43"
              y2="29"
              stroke={palette.accent}
              strokeWidth="1.6"
            />
            <line
              x1="28"
              y1="39"
              x2="45"
              y2="36"
              stroke={palette.accent}
              strokeWidth="1.6"
            />
            {/* Laser scanner beam */}
            <line
              x1="15"
              y1="34"
              x2="53"
              y2="28"
              stroke={palette.bright}
              strokeWidth="2.2"
              className="iso3d-scan"
            />
          </g>
        );

      case "about":
        return (
          <g className="iso3d-float">
            {/* Isometric hexagonal prism core */}
            <polygon
              points="32,8 50,18 50,42 32,52 14,42 14,18"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.7"
            />
            <polygon
              points="32,8 50,18 32,28 14,18"
              fill={palette.top}
              fillOpacity="0.32"
              stroke={palette.top}
              strokeWidth="1.5"
            />
            <line
              x1="32"
              y1="28"
              x2="32"
              y2="52"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Inner glowing octahedron */}
            <polygon
              points="32,16 42,30 32,44 22,30"
              fill={palette.top}
              fillOpacity="0.82"
              stroke={palette.bright}
              strokeWidth="1.4"
              className="iso3d-pulse"
            />
          </g>
        );

      case "skills":
        return (
          <g className="iso3d-float">
            {/* Spinning nested isometric cube */}
            <polygon
              points="32,10 52,21 32,32 12,21"
              fill={palette.top}
              fillOpacity="0.82"
              stroke={palette.bright}
              strokeWidth="1.4"
            />
            <polygon
              points="12,21 32,32 32,53 12,42"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <polygon
              points="52,21 32,32 32,53 52,42"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Orbital ring */}
            <ellipse
              cx="32"
              cy="32"
              rx="25"
              ry="9"
              transform="rotate(-22 32 32)"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.8"
              strokeDasharray="10 6"
              className="iso3d-dash"
            />
          </g>
        );

      case "experience":
        return (
          <g className="iso3d-float">
            {/* Isometric grid base */}
            <polygon
              points="32,55 8,43 32,31 56,43"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* 4 rising kinetic 3D columns */}
            {[
              { x: 18, h: 14 },
              { x: 26, h: 24 },
              { x: 35, h: 19 },
              { x: 43, h: 30 },
            ].map((bar, i) => (
              <g key={i}>
                <rect
                  x={bar.x}
                  y={42 - bar.h}
                  width="6"
                  height={bar.h}
                  fill={i % 2 === 0 ? palette.top : palette.accent}
                  stroke={palette.left}
                  strokeWidth="1"
                  className="iso3d-bar"
                  style={{ animationDelay: `${i * 0.18}s` }}
                />
              </g>
            ))}
          </g>
        );

      case "credentials":
        return (
          <g className="iso3d-float">
            {/* Plinth */}
            <polygon
              points="32,56 14,47 32,39 50,47"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Levitating 3D diamond trophy prism */}
            <polygon
              points="32,8 45,26 32,42 19,26"
              fill={palette.top}
              fillOpacity="0.88"
              stroke={palette.bright}
              strokeWidth="1.5"
            />
            <polygon
              points="32,8 45,26 32,26"
              fill={palette.bright}
              fillOpacity="0.35"
            />
            {/* Halo ring */}
            <ellipse
              cx="32"
              cy="26"
              rx="22"
              ry="7"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.8"
              strokeDasharray="8 5"
              className="iso3d-dash"
            />
          </g>
        );

      case "backstage":
        return (
          <g className="iso3d-float">
            {/* Stargate outer frame */}
            <polygon
              points="12,52 12,14 24,10 24,48"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <polygon
              points="40,48 40,10 52,14 52,52"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <polygon
              points="12,14 24,10 40,10 52,14 40,20 24,20"
              fill={palette.top}
              fillOpacity="0.8"
              stroke={palette.bright}
              strokeWidth="1.3"
            />
            {/* Swirling portal iris */}
            <circle
              cx="32"
              cy="35"
              r="11"
              fill={palette.glowBg}
              stroke={palette.top}
              strokeWidth="2"
              strokeDasharray="6 4"
              className="iso3d-spin-slow"
              style={{ transformOrigin: "32px 35px" }}
            />
            <circle
              cx="32"
              cy="35"
              r="4.5"
              fill={palette.top}
              className="iso3d-pulse"
            />
          </g>
        );

      case "piano":
        return (
          <g className="iso3d-float">
            {/* Isometric 3D piano keyboard slab */}
            <polygon
              points="8,36 32,22 56,36 32,50"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.6"
            />
            <polygon
              points="8,36 32,50 32,56 8,42"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="56,36 32,50 32,56 56,42"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            {/* Glowing raised keys */}
            {[0, 1, 2, 3].map((k) => (
              <polygon
                key={k}
                points={`${18 + k * 7},${35 - k * 3} ${23 + k * 7},${32 - k * 3} ${27 + k * 7},${34.5 - k * 3} ${22 + k * 7},${37.5 - k * 3}`}
                fill={palette.top}
                className="iso3d-pulse"
                style={{ animationDelay: `${k * 0.22}s` }}
              />
            ))}
            {/* Floating musical pulse */}
            <path
              d="M28,18 L28,10 L40,8 L40,16"
              fill="none"
              stroke={palette.top}
              strokeWidth="2.2"
            />
            <circle cx="26" cy="18" r="2.6" fill={palette.bright} />
            <circle cx="38" cy="16" r="2.6" fill={palette.bright} />
          </g>
        );

      case "tabla":
        return (
          <g className="iso3d-float">
            {/* Left Bayan 3D drum */}
            <ellipse
              cx="23"
              cy="44"
              rx="12"
              ry="6"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <path
              d="M11,30 L11,44 A12,6 0 0,0 35,44 L35,30 Z"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <ellipse
              cx="23"
              cy="30"
              rx="12"
              ry="6"
              fill={palette.top}
              fillOpacity="0.82"
              stroke={palette.bright}
              strokeWidth="1.3"
            />
            <ellipse cx="23" cy="30" rx="5" ry="2.5" fill={palette.left} />
            {/* Right Dayan 3D drum */}
            <path
              d="M36,34 L36,46 A9,4.5 0 0,0 54,46 L54,34 Z"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <ellipse
              cx="45"
              cy="34"
              rx="9"
              ry="4.5"
              fill={palette.accent}
              stroke={palette.bright}
              strokeWidth="1.3"
            />
            <ellipse cx="45" cy="34" rx="3.5" ry="1.8" fill={palette.left} />
            {/* Acoustic resonance wave rings */}
            <ellipse
              cx="33"
              cy="18"
              rx="16"
              ry="5"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.6"
              className="iso3d-pulse"
            />
          </g>
        );

      case "concerts":
        return (
          <g className="iso3d-float">
            {/* Stage trusses & spotlight beams */}
            <polygon
              points="10,48 32,38 54,48 32,57"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <polygon
              points="18,12 32,44 10,44"
              fill={palette.top}
              fillOpacity="0.22"
            />
            <polygon
              points="46,12 54,44 32,44"
              fill={palette.top}
              fillOpacity="0.22"
            />
            {/* Kinetic audio spectrum bars */}
            {[16, 23, 30, 37, 44].map((x, idx) => {
              const h = [14, 24, 30, 22, 16][idx];
              return (
                <rect
                  key={x}
                  x={x}
                  y={45 - h}
                  width="4.5"
                  height={h}
                  fill={palette.top}
                  className="iso3d-bar"
                  style={{ animationDelay: `${idx * 0.14}s` }}
                />
              );
            })}
          </g>
        );

      case "photography":
        return (
          <g className="iso3d-float">
            {/* Isometric camera body */}
            <polygon
              points="10,22 22,16 52,16 54,22 54,46 10,46"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.6"
            />
            <polygon
              points="20,16 25,11 39,11 44,16"
              fill={palette.right}
              stroke={palette.top}
              strokeWidth="1.4"
            />
            {/* Multi-ring 3D aperture lens */}
            <circle
              cx="32"
              cy="33"
              r="11.5"
              fill={palette.right}
              stroke={palette.top}
              strokeWidth="2"
            />
            <circle
              cx="32"
              cy="33"
              r="6.5"
              fill={palette.left}
              stroke={palette.bright}
              strokeWidth="1.6"
              strokeDasharray="4 3"
              className="iso3d-spin-slow"
              style={{ transformOrigin: "32px 33px" }}
            />
            <circle
              cx="32"
              cy="33"
              r="2.4"
              fill={palette.top}
              className="iso3d-pulse"
            />
          </g>
        );

      case "ai_neural":
        return (
          <g className="iso3d-float">
            <polygon
              points="32,8 50,18 50,42 32,52 14,42 14,18"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.6"
            />
            <circle
              cx="32"
              cy="30"
              r="14"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.5"
              strokeDasharray="6 4"
              className="iso3d-spin-slow"
              style={{ transformOrigin: "32px 30px" }}
            />
            <polygon
              points="32,20 40,30 32,40 24,30"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.3"
              className="iso3d-pulse"
            />
            {[
              [20, 20],
              [44, 20],
              [20, 40],
              [44, 40],
            ].map(([nx, ny], idx) => (
              <g key={idx}>
                <line
                  x1="32"
                  y1="30"
                  x2={nx}
                  y2={ny}
                  stroke={palette.stroke}
                  strokeWidth="1.3"
                />
                <circle cx={nx} cy={ny} r="3" fill={palette.bright} />
              </g>
            ))}
          </g>
        );

      case "grad_cap":
        return (
          <g className="iso3d-float">
            <polygon
              points="32,12 56,24 32,36 8,24"
              fill={palette.top}
              fillOpacity="0.88"
              stroke={palette.bright}
              strokeWidth="1.5"
            />
            <path
              d="M18,30 L18,43 C18,48 46,48 46,43 L46,30"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.6"
            />
            <line
              x1="52"
              y1="26"
              x2="52"
              y2="46"
              stroke={palette.top}
              strokeWidth="2"
              className="iso3d-pulse"
            />
            <circle cx="52" cy="48" r="3" fill={palette.bright} />
          </g>
        );

      case "abacus":
        return (
          <g className="iso3d-float">
            <rect
              x="10"
              y="14"
              width="44"
              height="36"
              rx="3"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="2"
            />
            {[23, 32, 41].map((y, rIdx) => (
              <g key={y}>
                <line
                  x1="12"
                  y1={y}
                  x2="52"
                  y2={y}
                  stroke={palette.accent}
                  strokeWidth="1.4"
                />
                <circle
                  cx={20 + rIdx * 6}
                  cy={y}
                  r="3.5"
                  fill={palette.top}
                  className="iso3d-pulse"
                />
                <circle
                  cx={38 + (rIdx % 2) * 6}
                  cy={y}
                  r="3.5"
                  fill={palette.bright}
                />
              </g>
            ))}
          </g>
        );

      case "atom":
        return (
          <g className="iso3d-float">
            <ellipse
              cx="32"
              cy="32"
              rx="22"
              ry="9"
              transform="rotate(30 32 32)"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.7"
              strokeDasharray="10 5"
              className="iso3d-dash"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="22"
              ry="9"
              transform="rotate(-30 32 32)"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.7"
              strokeDasharray="10 5"
              className="iso3d-dash"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="22"
              ry="9"
              transform="rotate(90 32 32)"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.4"
            />
            <circle
              cx="32"
              cy="32"
              r="5.5"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.4"
              className="iso3d-pulse"
            />
          </g>
        );

      case "tesla_coil":
        return (
          <g className="iso3d-float">
            <polygon
              points="32,56 14,48 32,40 50,48"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <rect
              x="27"
              y="22"
              width="10"
              height="26"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <ellipse
              cx="32"
              cy="18"
              rx="13"
              ry="5.5"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.5"
            />
            <path
              d="M19,14 L12,8 M45,14 L52,8 M32,10 L32,4"
              stroke={palette.top}
              strokeWidth="2.2"
              className="iso3d-pulse"
            />
          </g>
        );

      case "iot_hub":
        return (
          <g className="iso3d-float">
            <polygon
              points="32,20 44,27 32,34 20,27"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.3"
            />
            <polygon
              points="20,27 32,34 32,44 20,37"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="44,27 32,34 32,44 44,37"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <circle
              cx="32"
              cy="31"
              r="21"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.5"
              strokeDasharray="6 6"
              className="iso3d-spin-slow"
              style={{ transformOrigin: "32px 31px" }}
            />
            {[
              [14, 16],
              [50, 16],
              [14, 48],
              [50, 48],
            ].map(([sx, sy], i) => (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r="3.2"
                fill={palette.top}
                className="iso3d-pulse"
              />
            ))}
          </g>
        );

      case "net_globe":
        return (
          <g className="iso3d-float">
            <circle
              cx="32"
              cy="32"
              r="18"
              fill={palette.left}
              stroke={palette.top}
              strokeWidth="1.8"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="18"
              ry="7"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="8"
              ry="18"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <circle
              cx="32"
              cy="32"
              r="23"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.4"
              strokeDasharray="7 5"
              className="iso3d-spin-slow"
              style={{ transformOrigin: "32px 32px" }}
            />
            <circle
              cx="32"
              cy="14"
              r="3"
              fill={palette.bright}
              className="iso3d-pulse"
            />
            <circle
              cx="50"
              cy="32"
              r="3"
              fill={palette.top}
              className="iso3d-pulse"
            />
          </g>
        );

      case "gears":
        return (
          <g className="iso3d-float">
            <g
              className="iso3d-spin-slow"
              style={{ transformOrigin: "24px 36px" }}
            >
              <circle
                cx="24"
                cy="36"
                r="12"
                fill={palette.left}
                stroke={palette.top}
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />
              <circle cx="24" cy="36" r="5" fill={palette.top} />
            </g>
            <g
              className="iso3d-spin-slow"
              style={{
                transformOrigin: "43px 23px",
                animationDirection: "reverse",
              }}
            >
              <circle
                cx="43"
                cy="23"
                r="9"
                fill={palette.right}
                stroke={palette.bright}
                strokeWidth="2.4"
                strokeDasharray="4 3"
              />
              <circle cx="43" cy="23" r="3.5" fill={palette.bright} />
            </g>
          </g>
        );

      case "ai_neural":
        return (
          <g className="iso3d-float">
            <polygon
              points="32,8 50,18 50,42 32,52 14,42 14,18"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.6"
            />
            <circle
              cx="32"
              cy="30"
              r="14"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.5"
              strokeDasharray="6 4"
              className="iso3d-spin-slow"
              style={{ transformOrigin: "32px 30px" }}
            />
            <polygon
              points="32,20 40,30 32,40 24,30"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.3"
              className="iso3d-pulse"
            />
            {[
              [20, 20],
              [44, 20],
              [20, 40],
              [44, 40],
            ].map(([nx, ny], idx) => (
              <g key={idx}>
                <line
                  x1="32"
                  y1="30"
                  x2={nx}
                  y2={ny}
                  stroke={palette.stroke}
                  strokeWidth="1.3"
                />
                <circle cx={nx} cy={ny} r="3" fill={palette.bright} />
              </g>
            ))}
          </g>
        );

      case "grad_cap":
        return (
          <g className="iso3d-float">
            <polygon
              points="32,12 56,24 32,36 8,24"
              fill={palette.top}
              fillOpacity="0.88"
              stroke={palette.bright}
              strokeWidth="1.5"
            />
            <path
              d="M18,30 L18,43 C18,48 46,48 46,43 L46,30"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.6"
            />
            <line
              x1="52"
              y1="26"
              x2="52"
              y2="46"
              stroke={palette.top}
              strokeWidth="2"
              className="iso3d-pulse"
            />
            <circle cx="52" cy="48" r="3" fill={palette.bright} />
          </g>
        );

      case "abacus":
        return (
          <g className="iso3d-float">
            <rect
              x="10"
              y="14"
              width="44"
              height="36"
              rx="3"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="2"
            />
            {[23, 32, 41].map((y, rIdx) => (
              <g key={y}>
                <line
                  x1="12"
                  y1={y}
                  x2="52"
                  y2={y}
                  stroke={palette.accent}
                  strokeWidth="1.4"
                />
                <circle
                  cx={20 + rIdx * 6}
                  cy={y}
                  r="3.5"
                  fill={palette.top}
                  className="iso3d-pulse"
                />
                <circle
                  cx={38 + (rIdx % 2) * 6}
                  cy={y}
                  r="3.5"
                  fill={palette.bright}
                />
              </g>
            ))}
          </g>
        );

      case "atom":
        return (
          <g className="iso3d-float">
            <ellipse
              cx="32"
              cy="32"
              rx="22"
              ry="9"
              transform="rotate(30 32 32)"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.7"
              strokeDasharray="10 5"
              className="iso3d-dash"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="22"
              ry="9"
              transform="rotate(-30 32 32)"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.7"
              strokeDasharray="10 5"
              className="iso3d-dash"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="22"
              ry="9"
              transform="rotate(90 32 32)"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.4"
            />
            <circle
              cx="32"
              cy="32"
              r="5.5"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.4"
              className="iso3d-pulse"
            />
          </g>
        );

      case "tesla_coil":
        return (
          <g className="iso3d-float">
            <polygon
              points="32,56 14,48 32,40 50,48"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <rect
              x="27"
              y="22"
              width="10"
              height="26"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <ellipse
              cx="32"
              cy="18"
              rx="13"
              ry="5.5"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.5"
            />
            <path
              d="M19,14 L12,8 M45,14 L52,8 M32,10 L32,4"
              stroke={palette.top}
              strokeWidth="2.2"
              className="iso3d-pulse"
            />
          </g>
        );

      case "iot_hub":
        return (
          <g className="iso3d-float">
            <polygon
              points="32,20 44,27 32,34 20,27"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.3"
            />
            <polygon
              points="20,27 32,34 32,44 20,37"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="44,27 32,34 32,44 44,37"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <circle
              cx="32"
              cy="31"
              r="21"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.5"
              strokeDasharray="6 6"
              className="iso3d-spin-slow"
              style={{ transformOrigin: "32px 31px" }}
            />
            {[
              [14, 16],
              [50, 16],
              [14, 48],
              [50, 48],
            ].map(([sx, sy], i) => (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r="3.2"
                fill={palette.top}
                className="iso3d-pulse"
              />
            ))}
          </g>
        );

      case "net_globe":
        return (
          <g className="iso3d-float">
            <circle
              cx="32"
              cy="32"
              r="18"
              fill={palette.left}
              stroke={palette.top}
              strokeWidth="1.8"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="18"
              ry="7"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="8"
              ry="18"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <circle
              cx="32"
              cy="32"
              r="23"
              fill="none"
              stroke={palette.top}
              strokeWidth="1.4"
              strokeDasharray="7 5"
              className="iso3d-spin-slow"
              style={{ transformOrigin: "32px 32px" }}
            />
            <circle
              cx="32"
              cy="14"
              r="3"
              fill={palette.bright}
              className="iso3d-pulse"
            />
            <circle
              cx="50"
              cy="32"
              r="3"
              fill={palette.top}
              className="iso3d-pulse"
            />
          </g>
        );

      case "gears":
        return (
          <g className="iso3d-float">
            <g
              className="iso3d-spin-slow"
              style={{ transformOrigin: "24px 36px" }}
            >
              <circle
                cx="24"
                cy="36"
                r="12"
                fill={palette.left}
                stroke={palette.top}
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />
              <circle cx="24" cy="36" r="5" fill={palette.top} />
            </g>
            <g
              className="iso3d-spin-slow"
              style={{
                transformOrigin: "43px 23px",
                animationDirection: "reverse",
              }}
            >
              <circle
                cx="43"
                cy="23"
                r="9"
                fill={palette.right}
                stroke={palette.bright}
                strokeWidth="2.4"
                strokeDasharray="4 3"
              />
              <circle cx="43" cy="23" r="3.5" fill={palette.bright} />
            </g>
          </g>
        );

      case "cpu":
      default:
        return (
          <g className="iso3d-float">
            {/* Quantum CPU microchip isometric */}
            <polygon
              points="32,12 52,24 32,36 12,24"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.6"
            />
            <polygon
              points="12,24 32,36 32,46 12,34"
              fill={palette.right}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="52,24 32,36 32,46 52,34"
              fill={palette.left}
              stroke={palette.stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="32,17 43,24 32,31 21,24"
              fill={palette.top}
              stroke={palette.bright}
              strokeWidth="1.3"
              className="iso3d-pulse"
            />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      shapeRendering="geometricPrecision"
      className={`shrink-0 iso3d-svg ${className}`}
      aria-hidden="true"
    >
      {renderShape()}
    </svg>
  );
}
