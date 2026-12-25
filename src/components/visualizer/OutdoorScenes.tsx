import {
  DayLight,
  PvcStripTint,
  shadeColor,
} from "./types";

export interface KanopiSceneProps {
  canvasW: number;
  canvasH: number;
  widthCm: number;
  heightCm: number;
  activeKanopiKind: "lipat" | "permanen";
  activeKanopiLipatModel: "lengkung" | "standart";
  activeKanopiPermanenModel: 1 | 2 | 3 | 4 | 5 | 6;
  activeKanopiPiping: boolean;
  activeFabricOverride: string | null;
  kanopiSideHeightCm?: number;
  kanopiSlopeDepthCm?: number;
  openness: number;
  lightMode: DayLight;
  wallAmbient: number;
}

export function KanopiScene({
  canvasW,
  canvasH,
  widthCm,
  heightCm,
  activeKanopiKind,
  activeKanopiLipatModel,
  activeKanopiPermanenModel,
  activeKanopiPiping,
  activeFabricOverride,
  kanopiSideHeightCm,
  kanopiSlopeDepthCm,
  openness,
  lightMode,
  wallAmbient,
}: KanopiSceneProps) {
  return (
    <>
          /* Dedicated SharpPoint Kanopi Lipat & Permanen Architectural SVG Scene */
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full h-auto block"
            style={{ filter: `brightness(${wallAmbient})` }}
            role="img"
            aria-label={`Simulasi Kanopi ${activeKanopiKind}`}
          >
            {(() => {
              const dispW = Math.max(120, Number(widthCm) || 300);
              const dispP = Math.max(80, Number(heightCm) || 120);
              const canopyBase = activeFabricOverride || '#008C6A';
              const canopyDark = shadeColor(canopyBase, -32);
              const canopyShadow = shadeColor(canopyBase, -52);
              const canopyLight = shadeColor(canopyBase, 24);
              const pipingColor = activeKanopiPiping ? '#F8FAFC' : canopyDark;
              const pipingW = activeKanopiPiping ? 1.5 : 0.8;

              // openness: 0 = Terbuka penuh (100% bentang), 100 = Terlipat rapat ke dinding (22% bentang)
              const extFrac =
                activeKanopiKind === 'permanen'
                  ? 1
                  : Math.max(0.22, 1 - (openness / 100) * 0.78);

              const skyTop =
                lightMode === 'malam' ? '#131D2B' : lightMode === 'sore' ? '#C97B57' : '#8EC5E8';
              const skyBot =
                lightMode === 'malam' ? '#243449' : lightMode === 'sore' ? '#F3CBA1' : '#DFEFF9';
              const wallTone =
                lightMode === 'malam' ? '#4C4A45' : lightMode === 'sore' ? '#E8D9C5' : '#EFECE5';
              const glassColor =
                lightMode === 'malam' ? '#F8DDA4' : lightMode === 'sore' ? '#95AEC1' : '#A9C8D9';

              const isRimpel =
                (activeKanopiKind === 'lipat' && activeKanopiLipatModel === 'standart') ||
                (activeKanopiKind === 'permanen' &&
                  (activeKanopiPermanenModel === 2 ||
                    activeKanopiPermanenModel === 4 ||
                    activeKanopiPermanenModel === 6));

              // Helper to create wavy scallop bottom valance
              const buildWavePath = (
                x1: number,
                y1: number,
                x2: number,
                y2: number,
                dropH: number,
                count: number
              ) => {
                const dx = (x2 - x1) / count;
                const dy = (y2 - y1) / count;
                let d = `M ${x1} ${y1} L ${x2} ${y2} L ${x2} ${y2 + dropH - 4}`;
                for (let i = count - 1; i >= 0; i--) {
                  const nx = x1 + i * dx;
                  const ny = y1 + i * dy;
                  const mx = nx + dx / 2;
                  const my = ny + dy / 2;
                  d += ` Q ${mx} ${my + dropH + 4} ${nx} ${ny + dropH - 4}`;
                }
                return `${d} Z`;
              };

              // Render shape geometry
              const wallX1 = 54;
              const wallX2 = 366;
              const isDome = activeKanopiKind === 'permanen' && activeKanopiPermanenModel === 6;
              const isTunnel = activeKanopiKind === 'permanen' && activeKanopiPermanenModel === 5;
              const isCurve =
                (activeKanopiKind === 'lipat' && activeKanopiLipatModel === 'lengkung') ||
                (activeKanopiKind === 'permanen' &&
                  (activeKanopiPermanenModel === 3 || activeKanopiPermanenModel === 4));

              // Anchor coordinates on facade window
              const cL = 94;
              const cR = 326;
              const topY = 74;
              const botYBase = topY + 62 * extFrac;
              const frontDropY = 18 * extFrac;
              const sideShiftX = 16 * extFrac;

              return (
                <>
                  <defs>
                    <linearGradient id="kpSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={skyTop} />
                      <stop offset="100%" stopColor={skyBot} />
                    </linearGradient>
                    <linearGradient id="kpShade" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={canopyLight} stopOpacity="0.22" />
                      <stop offset="100%" stopColor={canopyShadow} stopOpacity="0.28" />
                    </linearGradient>
                  </defs>

                  {/* Sky */}
                  <rect x="0" y="0" width={canvasW} height="244" fill="url(#kpSky)" />
                  {/* Ground / Terrace */}
                  <rect x="0" y="244" width={canvasW} height="41" fill={lightMode === 'malam' ? '#2A2D34' : '#CBC4B8'} />
                  {/* Residential Facade Wall */}
                  <rect x={wallX1} y="18" width={wallX2 - wallX1} height="226" fill={wallTone} stroke="#9E978B" strokeWidth="1" />
                  {/* Classic Crown Molding */}
                  <rect x={wallX1 - 6} y="14" width={wallX2 - wallX1 + 12} height="9" fill="#DDD7CB" stroke="#9E978B" strokeWidth="0.8" />
                  <rect x={wallX1 - 3} y="23" width={wallX2 - wallX1 + 6} height="4" fill="#E8E3D9" stroke="#9E978B" strokeWidth="0.6" />

                  {/* Residential Multi-pane Windows behind canopy */}
                  {[108, 178, 248].map((wx) => (
                    <g key={wx}>
                      <rect x={wx} y="106" width="60" height="114" fill="#FFFFFF" stroke="#9E978B" strokeWidth="1" />
                      <rect x={wx + 5} y="112" width="50" height="102" fill={glassColor} opacity={lightMode === 'malam' ? 0.85 : 0.78} />
                      <line x1={wx + 5} y1="163" x2={wx + 55} y2="163" stroke="#FFFFFF" strokeWidth="2.5" />
                      <line x1={wx + 30} y1="112" x2={wx + 30} y2="214" stroke="#FFFFFF" strokeWidth="2" />
                    </g>
                  ))}

                  {/* Cast shadow under canopy */}
                  <polygon
                    points={`${cL + 4},${topY + 12} ${cR - 4},${topY + 12} ${cR - 4},${botYBase + 26 * extFrac} ${cL + 4},${botYBase + 26 * extFrac}`}
                    fill="#141921"
                    opacity={0.14 + 0.14 * extFrac}
                  />

                  {/* KANOPI GEOMETRY */}
                  {isDome ? (
                    /* Model 6 — Kubah Bundar / Dome */
                    <g>
                      <path
                        d={`M 122 140 A 88 76 0 0 1 298 140 Z`}
                        fill={canopyBase}
                        stroke={canopyShadow}
                        strokeWidth="1"
                      />
                      <path
                        d={`M 122 140 A 88 76 0 0 1 298 140 Z`}
                        fill="url(#kpShade)"
                      />
                      {/* Dome ribs */}
                      {[-0.65, -0.32, 0, 0.32, 0.65].map((f, i) => (
                        <path
                          key={i}
                          d={`M 210 64 Q ${210 + f * 96} 102 ${210 + f * 88} 140`}
                          fill="none"
                          stroke={pipingColor}
                          strokeWidth={pipingW}
                        />
                      ))}
                      <ellipse cx="210" cy="140" rx="88" ry="12" fill={canopyShadow} stroke={pipingColor} strokeWidth={pipingW} />
                      {/* Rimpel around dome base */}
                      <path
                        d={buildWavePath(122, 140, 298, 140, 14, 12)}
                        fill={canopyDark}
                        stroke={pipingColor}
                        strokeWidth="1"
                      />
                    </g>
                  ) : isTunnel ? (
                    /* Model 5 — Kubah Panjang / Oval (Tunnel) */
                    <g>
                      {/* Main tunnel barrel */}
                      <path
                        d={`M 90 144 C 90 76, 130 68, 150 68 L 270 68 C 290 68, 330 76, 330 144 Z`}
                        fill={canopyBase}
                        stroke={canopyShadow}
                        strokeWidth="1"
                      />
                      <path
                        d={`M 90 144 C 90 76, 130 68, 150 68 L 270 68 C 290 68, 330 76, 330 144 Z`}
                        fill="url(#kpShade)"
                      />
                      {/* Horizontal & radial ribs */}
                      {[150, 190, 230, 270].map((rx) => (
                        <line key={rx} x1={rx} y1="68" x2={rx} y2="144" stroke={pipingColor} strokeWidth={pipingW} />
                      ))}
                      <path d="M 102 108 Q 210 92 318 108" fill="none" stroke={pipingColor} strokeWidth={pipingW} />
                      {/* Side arch curve */}
                      <path d="M 90 144 C 90 76, 130 68, 150 68" fill="none" stroke={pipingColor} strokeWidth={pipingW} />
                      <path d="M 330 144 C 330 76, 290 68, 270 68" fill="none" stroke={pipingColor} strokeWidth={pipingW} />
                      <line x1="90" y1="144" x2="330" y2="144" stroke={pipingColor} strokeWidth={pipingW} />
                    </g>
                  ) : isCurve ? (
                    /* Lengkung (Lipat Lengkung / Permanen Model 3 & 4) */
                    <g>
                      {/* Underside dark shadow arc */}
                      <path
                        d={`M ${cL} ${botYBase} Q ${cL + 12} ${topY} ${cL + 42} ${topY} L ${cR - 42} ${topY} Q ${cR - 12} ${topY} ${cR} ${botYBase} Z`}
                        fill={canopyShadow}
                      />
                      {/* Curved canopy body */}
                      <path
                        d={`M ${cL} ${botYBase} C ${cL - 4} ${topY + 4}, ${cL + 18} ${topY}, ${cL + 36} ${topY} L ${cR - 36} ${topY} C ${cR - 18} ${topY}, ${cR + 4} ${topY + 4}, ${cR} ${botYBase} Z`}
                        fill={canopyBase}
                        stroke={canopyShadow}
                        strokeWidth="1"
                      />
                      <path
                        d={`M ${cL} ${botYBase} C ${cL - 4} ${topY + 4}, ${cL + 18} ${topY}, ${cL + 36} ${topY} L ${cR - 36} ${topY} C ${cR - 18} ${topY}, ${cR + 4} ${topY + 4}, ${cR} ${botYBase} Z`}
                        fill="url(#kpShade)"
                      />
                      {/* Side curved ribs (matches Hal. 36 Lipat Lengkung photo) */}
                      {[0.25, 0.55, 0.8].map((t, i) => {
                        const ry = topY + (botYBase - topY) * t;
                        const pad = 12 * (1 - t);
                        return (
                          <path
                            key={i}
                            d={`M ${cL + pad} ${ry} Q ${(cL + cR) / 2} ${ry - 10 * extFrac} ${cR - pad} ${ry}`}
                            fill="none"
                            stroke={pipingColor}
                            strokeWidth={pipingW}
                            opacity="0.92"
                          />
                        );
                      })}
                      {/* Side pivot fan lines */}
                      <path d={`M ${cL + 3} ${botYBase} Q ${cL + 22} ${topY + 12} ${cL + 36} ${topY}`} fill="none" stroke={pipingColor} strokeWidth={pipingW} />
                      <path d={`M ${cR - 3} ${botYBase} Q ${cR - 22} ${topY + 12} ${cR - 36} ${topY}`} fill="none" stroke={pipingColor} strokeWidth={pipingW} />
                      {/* Front edge piping */}
                      <line x1={cL} y1={botYBase} x2={cR} y2={botYBase} stroke={pipingColor} strokeWidth={pipingW} />
                      {/* Optional Rimpel (Model 4) */}
                      {isRimpel && (
                        <path
                          d={buildWavePath(cL, botYBase, cR, botYBase, 14, 14)}
                          fill={canopyDark}
                          stroke={pipingColor}
                          strokeWidth="1"
                        />
                      )}
                    </g>
                  ) : (
                    /* Segitiga / Standart (Lipat Standart / Permanen Model 1 & 2) */
                    <g>
                      {/* Main sloped trapezoid front face */}
                      <polygon
                        points={`${cL + sideShiftX * 0.35},${topY} ${cR - sideShiftX * 0.35},${topY} ${cR},${botYBase} ${cL},${botYBase}`}
                        fill={canopyBase}
                        stroke={canopyShadow}
                        strokeWidth="1"
                      />
                      <polygon
                        points={`${cL + sideShiftX * 0.35},${topY} ${cR - sideShiftX * 0.35},${topY} ${cR},${botYBase} ${cL},${botYBase}`}
                        fill="url(#kpShade)"
                      />
                      {/* Horizontal white piping seams (just like SharpPoint Residential photo) */}
                      {[0.35, 0.72].map((t, i) => {
                        const ry = topY + (botYBase - topY) * t;
                        const inset = sideShiftX * 0.35 * (1 - t);
                        return (
                          <line
                            key={i}
                            x1={cL + inset}
                            y1={ry}
                            x2={cR - inset}
                            y2={ry}
                            stroke={pipingColor}
                            strokeWidth={pipingW}
                          />
                        );
                      })}
                      {/* Side triangular gussets showing folding structure */}
                      <polygon
                        points={`${cL + sideShiftX * 0.35},${topY} ${cL},${botYBase} ${cL + sideShiftX * 0.35},${botYBase - frontDropY * 0.2}`}
                        fill={canopyDark}
                        stroke={pipingColor}
                        strokeWidth={pipingW}
                      />
                      <polygon
                        points={`${cR - sideShiftX * 0.35},${topY} ${cR},${botYBase} ${cR - sideShiftX * 0.35},${botYBase - frontDropY * 0.2}`}
                        fill={canopyDark}
                        stroke={pipingColor}
                        strokeWidth={pipingW}
                      />
                      {/* Folding frame indicator lines on side */}
                      {activeKanopiKind === 'lipat' && (
                        <>
                          <line
                            x1={cL + sideShiftX * 0.35}
                            y1={topY + (botYBase - topY) * 0.5}
                            x2={cL + sideShiftX * 0.15}
                            y2={botYBase}
                            stroke="#CBD2DC"
                            strokeWidth="1.2"
                            opacity="0.85"
                          />
                          <line
                            x1={cR - sideShiftX * 0.35}
                            y1={topY + (botYBase - topY) * 0.5}
                            x2={cR - sideShiftX * 0.15}
                            y2={botYBase}
                            stroke="#CBD2DC"
                            strokeWidth="1.2"
                            opacity="0.85"
                          />
                        </>
                      )}
                      {/* Front valance edge */}
                      <line x1={cL} y1={botYBase} x2={cR} y2={botYBase} stroke={pipingColor} strokeWidth={pipingW} />
                      {/* Optional Rimpel Gelombang (Lipat Standart / Permanen Model 2) */}
                      {isRimpel && (
                        <path
                          d={buildWavePath(cL, botYBase, cR, botYBase, 14, 15)}
                          fill={canopyDark}
                          stroke={pipingColor}
                          strokeWidth="1"
                        />
                      )}
                    </g>
                  )}

                  {/* Dimension Badge */}
                  <g>
                    <rect
                      x={canvasW / 2 - 72}
                      y="254"
                      width="144"
                      height="19"
                      rx="4"
                      fill="#FFFFFF"
                      fillOpacity="0.92"
                      stroke="#D4D8E1"
                      strokeWidth="0.8"
                    />
                    <text
                      x={canvasW / 2}
                      y="267"
                      textAnchor="middle"
                      fill="#141921"
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="ui-monospace, monospace"
                    >
                      {activeKanopiKind === 'lipat'
                        ? `L ${dispW} × P ${dispP} cm`
                        : `L ${dispW} · A ${kanopiSideHeightCm || 100} · B ${kanopiSlopeDepthCm || 120} cm`}
                    </text>
                  </g>
                </>
              );
            })()}
          </svg>
    </>
  );
}

export interface AwningSceneProps {
  canvasW: number;
  canvasH: number;
  widthCm: number;
  heightCm: number;
  activeAwningStriped: boolean;
  activeAwningValance: "wave" | "straight";
  activeFabricOverride: string | null;
  awningHasBoxCover?: boolean;
  awningIsMotorized?: boolean;
  openness: number;
  lightMode: DayLight;
  wallAmbient: number;
}

export function AwningScene({
  canvasW,
  canvasH,
  widthCm,
  heightCm,
  activeAwningStriped,
  activeAwningValance,
  activeFabricOverride,
  awningHasBoxCover,
  awningIsMotorized,
  openness,
  lightMode,
  wallAmbient,
}: AwningSceneProps) {
  return (
    <>
          /* Dedicated Retractable Cafe/Terrace Awning Perspective SVG Scene */
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full h-auto block"
            style={{ filter: `brightness(${wallAmbient})` }}
            role="img"
            aria-label={`Simulasi Awning lebar ${widthCm} cm proyeksi ${heightCm} cm`}
          >
            {(() => {
              const dispW = Math.max(155, Number(widthCm) || 350);
              const dispP = Math.max(150, Number(heightCm) || 250);
              // openness: 0 = terbentang penuh (100% proyeksi), 100 = tergulung rapat ke dinding (12% proyeksi)
              const extFrac = Math.max(0.12, 1 - (openness / 100) * 0.88);
              const canopyBaseColor = activeFabricOverride || '#EAB308';
              const canopyDark = shadeColor(canopyBaseColor, -34);
              const canopyShadow = shadeColor(canopyBaseColor, -55);
              const canopyLight = shadeColor(canopyBaseColor, 26);

              // Sky gradient colors based on lightMode
              const awSkyTop =
                lightMode === 'malam' ? '#131D2B' : lightMode === 'sore' ? '#C97B57' : '#8EC5E8';
              const awSkyBot =
                lightMode === 'malam' ? '#243449' : lightMode === 'sore' ? '#F3CBA1' : '#DFEFF9';
              const wallTone =
                lightMode === 'malam' ? '#4C4A45' : lightMode === 'sore' ? '#E4D5C1' : '#EDE8DF';
              const glassColor =
                lightMode === 'malam' ? '#F8DDA4' : lightMode === 'sore' ? '#95AEC1' : '#A9C8D9';

              // Perspective Awning Anchor (mounted on right-angled storefront facade)
              const backLeftX = 88;
              const backRightX = 332;
              const mountY = 82;
              const maxOutLeftX = 44;
              const maxOutRightX = 376;
              const maxDropY = 148;

              const projRatio = Math.min(1.15, Math.max(0.7, dispP / 250));
              const frontLeftX = backLeftX - (backLeftX - maxOutLeftX) * extFrac * Math.min(1, projRatio);
              const frontRightX = backRightX + (maxOutRightX - backRightX) * extFrac * Math.min(1, projRatio);
              const frontY = mountY + (maxDropY - mountY) * extFrac * Math.min(1.12, projRatio);
              const valanceH = activeAwningValance === 'wave' ? 18 : 14;

              // Number of fabric stripes across width
              const stripeCount = Math.max(8, Math.min(18, Math.round(dispW / 32)));
              const stripes = Array.from({ length: stripeCount }, (_, i) => i);

              // Articulated folding arm coordinates (left & right)
              const armMountLX = backLeftX + 18;
              const armMountRX = backRightX - 18;
              const armFrontLX = frontLeftX + 20;
              const armFrontRX = frontRightX - 20;
              const elbowLX = (armMountLX + armFrontLX) / 2 + 8 * (1 - extFrac * 0.5);
              const elbowRX = (armMountRX + armFrontRX) / 2 - 8 * (1 - extFrac * 0.5);
              const elbowY = mountY + (frontY - mountY) * 0.52 + 12 * extFrac + 18 * (1 - extFrac);

              // Ground shadow cast by extended canopy
              const shadowDropX = 12 * extFrac;
              const shadowY = 236;

              // Wave valance path along front bar
              const waveCount = 12;
              const segW = (frontRightX - frontLeftX) / waveCount;
              let valancePath = `M ${frontLeftX} ${frontY} L ${frontRightX} ${frontY} `;
              if (activeAwningValance === 'wave') {
                valancePath += `L ${frontRightX} ${frontY + valanceH - 5}`;
                for (let i = waveCount - 1; i >= 0; i--) {
                  const x1 = frontLeftX + i * segW;
                  const xm = x1 + segW / 2;
                  valancePath += ` Q ${xm} ${frontY + valanceH + 4} ${x1} ${frontY + valanceH - 5}`;
                }
                valancePath += ' Z';
              } else {
                valancePath += `L ${frontRightX} ${frontY + valanceH} L ${frontLeftX} ${frontY + valanceH} Z`;
              }

              return (
                <>
                  <defs>
                    <linearGradient id="awningSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={awSkyTop} />
                      <stop offset="100%" stopColor={awSkyBot} />
                    </linearGradient>
                    <linearGradient id="awningCanopyShade" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={canopyLight} stopOpacity="0.18" />
                      <stop offset="100%" stopColor={canopyShadow} stopOpacity="0.28" />
                    </linearGradient>
                    <clipPath id="awningCanopyClip">
                      <polygon
                        points={`${backLeftX},${mountY} ${backRightX},${mountY} ${frontRightX},${frontY} ${frontLeftX},${frontY}`}
                      />
                    </clipPath>
                    <clipPath id="awningValanceClip">
                      <path d={valancePath} />
                    </clipPath>
                  </defs>

                  {/* Sky Background */}
                  <rect x="0" y="0" width={canvasW} height="236" fill="url(#awningSky)" />
                  {/* Distant Ground / Terrace Deck */}
                  <rect x="0" y="236" width={canvasW} height="49" fill={lightMode === 'malam' ? '#2A2D34' : '#CFC8BD'} />
                  <line x1="0" y1="236" x2={canvasW} y2="236" stroke="#9D968A" strokeWidth="1" />
                  {/* Sidewalk paving lines */}
                  <path d="M 60 236 L 20 285 M 160 236 L 145 285 M 260 236 L 275 285 M 360 236 L 400 285" stroke={lightMode === 'malam' ? '#393E47' : '#BCB4A7'} strokeWidth="1" opacity="0.65" />

                  {/* Building Storefront Wall */}
                  <rect x="52" y="22" width="316" height="214" fill={wallTone} stroke="#8B8378" strokeWidth="1" />
                  {/* Subtle roof parapet trim */}
                  <rect x="46" y="16" width="328" height="10" rx="1" fill={lightMode === 'malam' ? '#34363C' : '#D2C8B8'} stroke="#8B8378" strokeWidth="0.8" />
                  {/* Upper facade texture lines */}
                  {[40, 56, 72].map((ly) => (
                    <line key={ly} x1="56" y1={ly} x2="364" y2={ly} stroke="#000" strokeOpacity="0.04" strokeWidth="1" />
                  ))}

                  {/* Cafe / Shop Window & Door Frame behind awning */}
                  <rect x="92" y="114" width="236" height="122" fill="#3B3A38" rx="2" />
                  {/* Left window pane */}
                  <rect x="98" y="120" width="76" height="86" fill={glassColor} opacity={lightMode === 'malam' ? 0.85 : 0.78} />
                  <line x1="98" y1="163" x2="174" y2="163" stroke="#3B3A38" strokeWidth="2.5" />
                  {/* Right window pane */}
                  <rect x="246" y="120" width="76" height="86" fill={glassColor} opacity={lightMode === 'malam' ? 0.85 : 0.78} />
                  <line x1="246" y1="163" x2="322" y2="163" stroke="#3B3A38" strokeWidth="2.5" />
                  {/* Center Glass Entry Door */}
                  <rect x="180" y="120" width="60" height="112" fill={glassColor} opacity={lightMode === 'malam' ? 0.92 : 0.72} />
                  <line x1="210" y1="120" x2="210" y2="232" stroke="#3B3A38" strokeWidth="2" />
                  <rect x="204" y="172" width="3" height="16" rx="1" fill="#D4D8E1" />
                  <rect x="213" y="172" width="3" height="16" rx="1" fill="#D4D8E1" />

                  {/* Under-canopy cast shadow on storefront wall */}
                  <polygon
                    points={`${backLeftX},${mountY + 4} ${backRightX},${mountY + 4} ${backRightX},${frontY + 26 * extFrac} ${backLeftX},${frontY + 26 * extFrac}`}
                    fill="#141921"
                    opacity={0.14 + 0.14 * extFrac}
                  />

                  {/* Ground shadow on patio */}
                  <polygon
                    points={`${frontLeftX},${shadowY} ${frontRightX},${shadowY} ${frontRightX + shadowDropX},${shadowY + 22 * extFrac} ${frontLeftX + shadowDropX},${shadowY + 22 * extFrac}`}
                    fill="#141921"
                    opacity={0.1 + 0.12 * extFrac}
                  />

                  {/* Articulated Folding Scissor Arms (underneath canopy) */}
                  <g opacity={0.95}>
                    {/* Left Arm */}
                    <line x1={armMountLX} y1={mountY + 6} x2={elbowLX} y2={elbowY} stroke="#B8C0CC" strokeWidth="5" strokeLinecap="round" />
                    <line x1={armMountLX} y1={mountY + 6} x2={elbowLX} y2={elbowY} stroke="#5F6773" strokeWidth="1.2" strokeLinecap="round" />
                    <line x1={elbowLX} y1={elbowY} x2={armFrontLX} y2={frontY + 1} stroke="#CBD2DC" strokeWidth="4.2" strokeLinecap="round" />
                    <circle cx={elbowLX} cy={elbowY} r="3.4" fill="#3B424C" stroke="#E2E5EC" strokeWidth="0.9" />
                    {/* Right Arm */}
                    <line x1={armMountRX} y1={mountY + 6} x2={elbowRX} y2={elbowY} stroke="#B8C0CC" strokeWidth="5" strokeLinecap="round" />
                    <line x1={armMountRX} y1={mountY + 6} x2={elbowRX} y2={elbowY} stroke="#5F6773" strokeWidth="1.2" strokeLinecap="round" />
                    <line x1={elbowRX} y1={elbowY} x2={armFrontRX} y2={frontY + 1} stroke="#CBD2DC" strokeWidth="4.2" strokeLinecap="round" />
                    <circle cx={elbowRX} cy={elbowY} r="3.4" fill="#3B424C" stroke="#E2E5EC" strokeWidth="0.9" />
                  </g>

                  {/* Canopy Underside lip for 3D thickness */}
                  <polygon
                    points={`${frontLeftX},${frontY - 2} ${frontRightX},${frontY - 2} ${frontRightX},${frontY + 4} ${frontLeftX},${frontY + 4}`}
                    fill={canopyShadow}
                  />

                  {/* Main Sloped Canopy Surface */}
                  <polygon
                    points={`${backLeftX},${mountY} ${backRightX},${mountY} ${frontRightX},${frontY} ${frontLeftX},${frontY}`}
                    fill={canopyBaseColor}
                    stroke={canopyShadow}
                    strokeWidth="0.8"
                  />

                  {/* Optional Striped Pattern across sloped canopy */}
                  {activeAwningStriped && (
                    <g clipPath="url(#awningCanopyClip)">
                      {stripes.map((idx) => {
                        if (idx % 2 === 1) return null;
                        const t0 = idx / stripeCount;
                        const t1 = (idx + 1) / stripeCount;
                        const bx0 = backLeftX + (backRightX - backLeftX) * t0;
                        const bx1 = backLeftX + (backRightX - backLeftX) * t1;
                        const fx0 = frontLeftX + (frontRightX - frontLeftX) * t0;
                        const fx1 = frontLeftX + (frontRightX - frontLeftX) * t1;
                        return (
                          <polygon
                            key={idx}
                            points={`${bx0},${mountY} ${bx1},${mountY} ${fx1},${frontY} ${fx0},${frontY}`}
                            fill="#F8FAFC"
                            opacity="0.88"
                          />
                        );
                      })}
                    </g>
                  )}

                  {/* Shading gradient overlay on canopy */}
                  <polygon
                    points={`${backLeftX},${mountY} ${backRightX},${mountY} ${frontRightX},${frontY} ${frontLeftX},${frontY}`}
                    fill="url(#awningCanopyShade)"
                  />

                  {/* Subtle front roller bar */}
                  <line
                    x1={frontLeftX}
                    y1={frontY}
                    x2={frontRightX}
                    y2={frontY}
                    stroke={canopyDark}
                    strokeWidth="2.5"
                  />

                  {/* Valance Flap (Gelombang / Lurus) */}
                  <path d={valancePath} fill={canopyDark} stroke={canopyShadow} strokeWidth="0.8" />
                  {activeAwningStriped && (
                    <g clipPath="url(#awningValanceClip)">
                      {stripes.map((idx) => {
                        if (idx % 2 === 1) return null;
                        const x0 = frontLeftX + (frontRightX - frontLeftX) * (idx / stripeCount);
                        const w = (frontRightX - frontLeftX) / stripeCount;
                        return (
                          <rect
                            key={idx}
                            x={x0}
                            y={frontY}
                            width={w}
                            height={valanceH + 6}
                            fill="#E2E8F0"
                            opacity="0.88"
                          />
                        );
                      })}
                    </g>
                  )}
                  {/* Decorative trim border along valance bottom */}
                  <path
                    d={valancePath}
                    fill="none"
                    stroke="#F8FAFC"
                    strokeOpacity="0.65"
                    strokeWidth="1.2"
                  />

                  {/* Top Wall Mount Roller Bar / Optional Aluminum Cover Box (Flassing) */}
                  {awningHasBoxCover ? (
                    <g>
                      <rect
                        x={backLeftX - 8}
                        y={mountY - 12}
                        width={backRightX - backLeftX + 16}
                        height="15"
                        rx="3"
                        fill="#3B424C"
                        stroke="#1F252E"
                        strokeWidth="1"
                      />
                      <rect
                        x={backLeftX - 6}
                        y={mountY - 10}
                        width={backRightX - backLeftX + 12}
                        height="3.5"
                        rx="1"
                        fill="#64748B"
                        opacity="0.55"
                      />
                      {/* End caps */}
                      <rect x={backLeftX - 10} y={mountY - 12} width="4" height="15" rx="1" fill="#1F252E" />
                      <rect x={backRightX + 6} y={mountY - 12} width="4" height="15" rx="1" fill="#1F252E" />
                    </g>
                  ) : (
                    <rect
                      x={backLeftX - 3}
                      y={mountY - 6}
                      width={backRightX - backLeftX + 6}
                      height="8"
                      rx="3"
                      fill="#4B5563"
                      stroke="#1F2937"
                      strokeWidth="0.9"
                    />
                  )}

                  {/* Motor indicator badge when motorized */}
                  {awningIsMotorized && (
                    <g>
                      <rect x={backRightX - 38} y={mountY - 29} width="42" height="14" rx="3" fill="#1E5C53" />
                      <text
                        x={backRightX - 17}
                        y={mountY - 19}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="7.5"
                        fontWeight="700"
                        fontFamily="ui-monospace, monospace"
                      >
                        MOTOR
                      </text>
                    </g>
                  )}

                  {/* Dimension Callout */}
                  <g>
                    <line
                      x1={frontLeftX}
                      y1="262"
                      x2={frontRightX}
                      y2="262"
                      stroke="#141921"
                      strokeWidth="1"
                      strokeOpacity="0.55"
                    />
                    <line x1={frontLeftX} y1="257" x2={frontLeftX} y2="267" stroke="#141921" strokeWidth="1" strokeOpacity="0.55" />
                    <line x1={frontRightX} y1="257" x2={frontRightX} y2="267" stroke="#141921" strokeWidth="1" strokeOpacity="0.55" />
                    <rect x={canvasW / 2 - 58} y="253" width="116" height="18" rx="4" fill="#FFFFFF" fillOpacity="0.92" stroke="#D4D8E1" strokeWidth="0.8" />
                    <text
                      x={canvasW / 2}
                      y="265"
                      textAnchor="middle"
                      fill="#141921"
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="ui-monospace, monospace"
                    >
                      L {dispW} × P {dispP} cm
                    </text>
                  </g>
                </>
              );
            })()}
          </svg>
    </>
  );
}

export interface HnhSceneProps {
  canvasW: number;
  canvasH: number;
  safeW: number;
  activeHnhShape: "straight" | "l_type" | "u_type";
  baseColor: string;
  hnhHasMeshTop?: boolean;
  hnhHasPipes?: boolean;
  hnhSideDepthCm?: number;
  openness: number;
  lightMode: DayLight;
  wallAmbient: number;
}

export function HnhScene({
  canvasW,
  canvasH,
  safeW,
  activeHnhShape,
  baseColor,
  hnhHasMeshTop,
  hnhHasPipes,
  hnhSideDepthCm,
  openness,
  lightMode,
  wallAmbient,
}: HnhSceneProps) {
  return (
    <>
          /* Dedicated Hospital & Hotel Track (H&H) 3D Perspective Room Divider SVG Scene */
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full h-auto block"
            style={{ filter: `brightness(${wallAmbient})` }}
            role="img"
            aria-label={`Simulasi rel H&H model ${activeHnhShape} lebar ${safeW} cm`}
          >
            {(() => {
              const isU = activeHnhShape === 'u_type';
              const isL = activeHnhShape === 'l_type';
              const ceilY = 26;
              const trackY = hnhHasPipes ? 74 : 38;
              const floorY = 248;
              const curBottomY = floorY - 10;

              const fx1 = isU ? 82 : isL ? 72 : 52;
              const fx2 = isU ? 338 : isL ? 302 : 368;
              const bx1 = 128;
              const bx2 = 292;
              const backY = trackY - 14;

              const drawRatio = Math.max(0.18, Math.min(1, 1 - openness / 100));
              const curtainSpan = (fx2 - fx1) * drawRatio;
              const curtainX1 = fx1;
              const curtainX2 = fx1 + curtainSpan;
              const folds = Math.max(4, Math.round(curtainSpan / 13));
              const foldW = curtainSpan / folds;

              const fabLight = shadeColor(baseColor, 22);
              const fabDark = shadeColor(baseColor, -26);
              const meshH = hnhHasMeshTop ? 34 : 0;

              const sideLabel =
                hnhSideDepthCm && hnhSideDepthCm > 0 ? `Sisi ${hnhSideDepthCm} cm` : '';
              const roomWall =
                lightMode === 'malam'
                  ? '#1E2733'
                  : lightMode === 'sore'
                  ? '#EFE4D6'
                  : '#F2F5F7';
              const floorColor =
                lightMode === 'malam'
                  ? '#141B23'
                  : lightMode === 'sore'
                  ? '#D8C8B4'
                  : '#E2E7EA';

              return (
                <>
                  <defs>
                    <linearGradient id="hnhCeil" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={lightMode === 'malam' ? '#253140' : '#FFFFFF'} />
                      <stop offset="100%" stopColor={lightMode === 'malam' ? '#1B2430' : '#E9EEF2'} />
                    </linearGradient>
                    <linearGradient id="hnhFabFold" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={fabDark} />
                      <stop offset="42%" stopColor={fabLight} />
                      <stop offset="75%" stopColor={baseColor} />
                      <stop offset="100%" stopColor={fabDark} />
                    </linearGradient>
                    <pattern id="hnhMeshPat" width="5" height="5" patternUnits="userSpaceOnUse">
                      <path
                        d="M 0 0 L 5 5 M 5 0 L 0 5"
                        stroke={shadeColor(baseColor, -35)}
                        strokeWidth={0.55}
                        opacity={0.55}
                      />
                    </pattern>
                  </defs>

                  <rect x={0} y={0} width={canvasW} height={ceilY + 26} fill="url(#hnhCeil)" />
                  <rect x={0} y={ceilY + 26} width={canvasW} height={floorY - ceilY - 26} fill={roomWall} />
                  <rect x={0} y={floorY} width={canvasW} height={canvasH - floorY} fill={floorColor} />
                  <line x1={0} y1={floorY} x2={canvasW} y2={floorY} stroke="#CBD5E1" strokeWidth={1} />

                  {[85, 165, 255, 335].map((gx) => (
                    <line
                      key={gx}
                      x1={gx}
                      y1={0}
                      x2={canvasW / 2 + (gx - canvasW / 2) * 0.72}
                      y2={ceilY + 26}
                      stroke="#CBD5E1"
                      strokeWidth={0.6}
                      opacity={lightMode === 'malam' ? 0.15 : 0.45}
                    />
                  ))}

                  {/* Hospital bed silhouette behind divider */}
                  <g opacity={lightMode === 'malam' ? 0.35 : 0.65}>
                    <rect x={156} y={196} width={108} height={38} rx={4} fill="#FFFFFF" stroke="#CBD5E1" />
                    <rect x={162} y={188} width={32} height={11} rx={3} fill="#E2E8F0" />
                    <line x1={164} y1={234} x2={164} y2={248} stroke="#94A3B8" strokeWidth={3} />
                    <line x1={256} y1={234} x2={256} y2={248} stroke="#94A3B8" strokeWidth={3} />
                    <rect x={282} y={206} width={22} height={42} rx={2} fill="#CBD5E1" />
                  </g>

                  {isU && (
                    <g>
                      {hnhHasPipes && (
                        <>
                          <line x1={bx1} y1={ceilY - 4} x2={bx1} y2={backY} stroke="#B8C2CC" strokeWidth={3} />
                          <circle cx={bx1} cy={ceilY - 4} r={3.5} fill="#94A3B8" />
                        </>
                      )}
                      <polygon
                        points={`${fx1},${trackY + 4} ${bx1},${backY + 4} ${bx1},${curBottomY - 18} ${fx1},${curBottomY}`}
                        fill={shadeColor(baseColor, -14)}
                        opacity={0.78}
                      />
                      {hnhHasMeshTop && (
                        <polygon
                          points={`${fx1},${trackY + 4} ${bx1},${backY + 4} ${bx1},${backY + 4 + meshH * 0.72} ${fx1},${trackY + 4 + meshH}`}
                          fill="url(#hnhMeshPat)"
                        />
                      )}
                      <line x1={bx1} y1={backY} x2={fx1 + 14} y2={trackY} stroke="#D8DEE6" strokeWidth={5.5} strokeLinecap="round" />
                      <line x1={bx1} y1={backY} x2={fx1 + 14} y2={trackY} stroke="#FFFFFF" strokeWidth={2} />
                    </g>
                  )}

                  {(isL || isU) && (
                    <g>
                      {hnhHasPipes && (
                        <>
                          <line x1={bx2} y1={ceilY - 4} x2={bx2} y2={backY} stroke="#B8C2CC" strokeWidth={3} />
                          <circle cx={bx2} cy={ceilY - 4} r={3.5} fill="#94A3B8" />
                        </>
                      )}
                      <polygon
                        points={`${fx2},${trackY + 4} ${bx2},${backY + 4} ${bx2},${curBottomY - 18} ${fx2},${curBottomY}`}
                        fill={shadeColor(baseColor, -18)}
                        opacity={0.82}
                      />
                      {hnhHasMeshTop && (
                        <polygon
                          points={`${fx2},${trackY + 4} ${bx2},${backY + 4} ${bx2},${backY + 4 + meshH * 0.72} ${fx2},${trackY + 4 + meshH}`}
                          fill="url(#hnhMeshPat)"
                        />
                      )}
                      <line x1={bx2} y1={backY} x2={fx2 - 14} y2={trackY} stroke="#D8DEE6" strokeWidth={5.5} strokeLinecap="round" />
                      <line x1={bx2} y1={backY} x2={fx2 - 14} y2={trackY} stroke="#FFFFFF" strokeWidth={2} />
                    </g>
                  )}

                  {hnhHasPipes && (
                    <g>
                      {[0, 0.33, 0.67, 1].map((t, i) => {
                        const px = fx1 + (fx2 - fx1) * t;
                        return (
                          <g key={i}>
                            <line x1={px} y1={ceilY - 2} x2={px} y2={trackY} stroke="#AEB8C4" strokeWidth={3.2} />
                            <line x1={px - 0.6} y1={ceilY - 2} x2={px - 0.6} y2={trackY} stroke="#FFFFFF" strokeWidth={0.9} opacity={0.7} />
                            <rect x={px - 5} y={ceilY - 5} width={10} height={4} rx={1} fill="#94A3B8" />
                            <rect x={px - 4} y={trackY - 5} width={8} height={5} rx={1} fill="#94A3B8" />
                          </g>
                        );
                      })}
                    </g>
                  )}

                  <rect x={fx1 - 2} y={trackY - 3.5} width={fx2 - fx1 + 4} height={7} rx={3} fill="#DCE2E8" stroke="#94A3B8" strokeWidth={0.8} />
                  <line x1={fx1} y1={trackY - 1.2} x2={fx2} y2={trackY - 1.2} stroke="#FFFFFF" strokeWidth={1.6} />

                  {Array.from({ length: Math.max(4, Math.floor((fx2 - fx1) / 14)) }).map((_, i) => {
                    const cx = fx1 + 8 + i * 14;
                    if (cx > fx2 - 6) return null;
                    return <circle key={i} cx={cx} cy={trackY + 4.5} r={1.8} fill="#64748B" />;
                  })}

                  <g>
                    {Array.from({ length: folds }).map((_, idx) => {
                      const x = curtainX1 + idx * foldW;
                      return (
                        <g key={idx}>
                          <rect
                            x={x}
                            y={trackY + 6 + meshH}
                            width={foldW + 0.6}
                            height={curBottomY - (trackY + 6 + meshH)}
                            fill="url(#hnhFabFold)"
                          />
                          {hnhHasMeshTop ? (
                            <>
                              <rect x={x} y={trackY + 6} width={foldW + 0.6} height={meshH} fill={shadeColor(baseColor, 26)} opacity={0.45} />
                              <rect x={x} y={trackY + 6} width={foldW + 0.6} height={meshH} fill="url(#hnhMeshPat)" />
                            </>
                          ) : (
                            <rect x={x} y={trackY + 6} width={foldW + 0.6} height={12} fill="url(#hnhFabFold)" />
                          )}
                          <line x1={x + foldW * 0.5} y1={trackY + 6} x2={x + foldW * 0.5} y2={trackY + 13} stroke={fabDark} strokeWidth={0.9} opacity={0.55} />
                        </g>
                      );
                    })}
                    {hnhHasMeshTop && (
                      <line x1={curtainX1} y1={trackY + 6 + meshH} x2={curtainX2} y2={trackY + 6 + meshH} stroke={shadeColor(baseColor, -22)} strokeWidth={1.3} opacity={0.65} />
                    )}
                    <rect x={curtainX1} y={curBottomY + 2} width={curtainSpan} height={5} rx={2} fill="#000000" opacity={0.09} />
                  </g>

                  <g transform="translate(14, 14)">
                    <rect x={0} y={0} width={78} height={54} rx={5} fill="#FFFFFF" opacity={0.92} stroke="#DCE2E8" />
                    <text x={39} y={11} textAnchor="middle" fontSize={7.5} fontWeight={700} fill="#1E5C53">
                      DENAH {activeHnhShape === 'u_type' ? 'U' : activeHnhShape === 'l_type' ? 'L' : 'LURUS'}
                    </text>
                    {isU ? (
                      <path d="M 20 20 L 20 38 Q 20 44 26 44 L 52 44 Q 58 44 58 38 L 58 20" fill="none" stroke="#1E5C53" strokeWidth={2.8} strokeLinecap="round" />
                    ) : isL ? (
                      <path d="M 20 40 L 50 40 Q 58 40 58 32 L 58 20" fill="none" stroke="#1E5C53" strokeWidth={2.8} strokeLinecap="round" />
                    ) : (
                      <line x1={16} y1={34} x2={62} y2={34} stroke="#1E5C53" strokeWidth={2.8} strokeLinecap="round" />
                    )}
                    <rect x={16} y={18} width={5} height={4} fill="#EAB308" opacity={isU ? 1 : 0} />
                    <rect x={56} y={18} width={5} height={4} fill="#EAB308" opacity={isU || isL ? 1 : 0} />
                  </g>

                  <g>
                    <rect x={canvasW / 2 - 74} y={floorY + 11} width={148} height={16} rx={4} fill="#FFFFFF" stroke="#E2E5EC" />
                    <text x={canvasW / 2} y={floorY + 22} textAnchor="middle" fontSize={9} fontWeight={600} fill="#141921" fontFamily="monospace">
                      L {safeW} cm{sideLabel ? ` · ${sideLabel}` : ''}
                    </text>
                  </g>
                </>
              );
            })()}
          </svg>
    </>
  );
}

export interface JipprollSceneProps {
  canvasW: number;
  canvasH: number;
  safeW: number;
  safeH: number;
  activeJipprollModel: "110" | "120";
  baseColor: string;
  jipprollIsMotorized?: boolean;
  openness: number;
  lightMode: DayLight;
  wallAmbient: number;
}

export function JipprollScene({
  canvasW,
  canvasH,
  safeW,
  safeH,
  activeJipprollModel,
  baseColor,
  jipprollIsMotorized,
  openness,
  lightMode,
  wallAmbient,
}: JipprollSceneProps) {
  return (
    <>
          /* Dedicated Jipproll Framed Roller Blinds SVG Scene (Top Cassette + Full Perimeter Frame) */
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full h-auto block"
            style={{ filter: `brightness(${wallAmbient})` }}
            role="img"
            aria-label={`Simulasi Jipproll ${activeJipprollModel} lebar ${safeW} kali tinggi ${safeH} cm`}
          >
            {(() => {
              const aspect = Math.min(2.15, Math.max(0.85, safeW / Math.max(100, safeH)));
              const maxFrameW = 318;
              const maxFrameH = 192;
              let frameW = maxFrameW;
              let frameH = frameW / aspect;
              if (frameH > maxFrameH) {
                frameH = maxFrameH;
                frameW = frameH * aspect;
              }
              const fx = (canvasW - frameW) / 2;
              const fy = 40 + (maxFrameH - frameH) / 2;

              const is120 = activeJipprollModel === '120';
              const boxH = is120 ? 22 : 18;
              const sideW = is120 ? 11 : 9;
              const bottomFrameH = is120 ? 9 : 7;

              const innerX = fx + sideW;
              const innerY = fy + boxH;
              const innerW = frameW - sideW * 2;
              const innerH = frameH - boxH - bottomFrameH;

              const closeRatio = Math.max(0, Math.min(1, 1 - openness / 100));
              const fabricH = Math.max(10, innerH * closeRatio);
              const railH = 11;
              const fabricBodyH = Math.max(0, fabricH - railH);

              const skyTop =
                lightMode === 'malam'
                  ? '#111827'
                  : lightMode === 'sore'
                  ? '#EB9460'
                  : '#9AD0F5';
              const skyBottom =
                lightMode === 'malam'
                  ? '#263348'
                  : lightMode === 'sore'
                  ? '#FCE0B2'
                  : '#EAF6FD';

              const fabDark = shadeColor(baseColor, -24);
              const fabLight = shadeColor(baseColor, 16);

              return (
                <>
                  <defs>
                    <linearGradient id="jippSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={skyTop} />
                      <stop offset="100%" stopColor={skyBottom} />
                    </linearGradient>
                    <linearGradient id="jippBox" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#464D52" />
                      <stop offset="45%" stopColor="#2F3539" />
                      <stop offset="100%" stopColor="#1F2427" />
                    </linearGradient>
                    <linearGradient id="jippSideL" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#202528" />
                      <stop offset="55%" stopColor="#3B4247" />
                      <stop offset="100%" stopColor="#252B2F" />
                    </linearGradient>
                    <linearGradient id="jippFabric" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={fabDark} />
                      <stop offset="12%" stopColor={baseColor} />
                      <stop offset="50%" stopColor={fabLight} />
                      <stop offset="88%" stopColor={baseColor} />
                      <stop offset="100%" stopColor={fabDark} />
                    </linearGradient>
                    <clipPath id="jippOpenClip">
                      <rect x={innerX} y={innerY} width={innerW} height={innerH} />
                    </clipPath>
                  </defs>

                  {/* Soft architectural shadow behind perimeter frame */}
                  <rect
                    x={fx - 2}
                    y={fy + 4}
                    width={frameW + 4}
                    height={frameH + 6}
                    rx={2}
                    fill="#000000"
                    opacity={0.14}
                  />

                  {/* Wall recess / window opening behind Jipproll */}
                  <g clipPath="url(#jippOpenClip)">
                    <rect x={innerX} y={innerY} width={innerW} height={innerH} fill="url(#jippSky)" />
                    {/* Subtle distant exterior horizon / greenery */}
                    <path
                      d={`M ${innerX} ${innerY + innerH * 0.78} Q ${innerX + innerW * 0.3} ${innerY + innerH * 0.72} ${innerX + innerW * 0.6} ${innerY + innerH * 0.79} T ${innerX + innerW} ${innerY + innerH * 0.74} L ${innerX + innerW} ${innerY + innerH} L ${innerX} ${innerY + innerH} Z`}
                      fill={lightMode === 'malam' ? '#1A2634' : lightMode === 'sore' ? '#6D685A' : '#8BA98D'}
                      opacity={0.55}
                    />
                    <rect
                      x={innerX}
                      y={innerY + innerH * 0.85}
                      width={innerW}
                      height={innerH * 0.15}
                      fill={lightMode === 'malam' ? '#151D26' : '#C8C5BC'}
                      opacity={0.45}
                    />
                    {/* Faint glass diagonal sheen */}
                    <polygon
                      points={`${innerX + innerW * 0.12},${innerY} ${innerX + innerW * 0.32},${innerY} ${innerX + innerW * 0.08},${innerY + innerH} ${innerX},${innerY + innerH}`}
                      fill="#FFFFFF"
                      opacity={lightMode === 'malam' ? 0.05 : 0.18}
                    />
                    {/* Interior window mullion hint */}
                    <line
                      x1={innerX + innerW * 0.5}
                      y1={innerY}
                      x2={innerX + innerW * 0.5}
                      y2={innerY + innerH}
                      stroke={lightMode === 'malam' ? '#364152' : '#FFFFFF'}
                      strokeWidth={1.2}
                      opacity={0.45}
                    />

                    {/* Taut Roller Fabric Sheet rolling cleanly inside perimeter frame */}
                    <g>
                      <rect
                        x={innerX}
                        y={innerY}
                        width={innerW}
                        height={fabricBodyH}
                        fill="url(#jippFabric)"
                      />
                      {/* Subtle woven horizontal texture */}
                      {Array.from({ length: Math.max(0, Math.floor(fabricBodyH / 10)) }).map(
                        (_, idx) => (
                          <line
                            key={idx}
                            x1={innerX}
                            y1={innerY + (idx + 1) * 10}
                            x2={innerX + innerW}
                            y2={innerY + (idx + 1) * 10}
                            stroke="#FFFFFF"
                            strokeWidth={0.45}
                            opacity={0.07}
                          />
                        )
                      )}
                      {/* Side sealed guide seam highlights */}
                      <rect
                        x={innerX}
                        y={innerY}
                        width={2.5}
                        height={fabricH}
                        fill="#111518"
                        opacity={0.35}
                      />
                      <rect
                        x={innerX + innerW - 2.5}
                        y={innerY}
                        width={2.5}
                        height={fabricH}
                        fill="#111518"
                        opacity={0.35}
                      />
                      {/* Bottom weighted horizontal bar (roller hem bar) */}
                      <rect
                        x={innerX}
                        y={innerY + fabricBodyH}
                        width={innerW}
                        height={railH}
                        fill="url(#jippBox)"
                      />
                      <line
                        x1={innerX}
                        y1={innerY + fabricBodyH + 1}
                        x2={innerX + innerW}
                        y2={innerY + fabricBodyH + 1}
                        stroke="#6C757D"
                        strokeWidth={0.9}
                        opacity={0.6}
                      />
                      <line
                        x1={innerX}
                        y1={innerY + fabricH}
                        x2={innerX + innerW}
                        y2={innerY + fabricH}
                        stroke="#000000"
                        strokeWidth={1.2}
                        opacity={0.35}
                      />
                    </g>
                  </g>

                  {/* Full Perimeter Aluminum Frame (matches SharpPoint Jipproll Page 5 photo) */}
                  {/* Left Side Channel */}
                  <rect x={fx} y={fy + boxH} width={sideW} height={frameH - boxH} fill="url(#jippSideL)" />
                  <line
                    x1={fx + sideW - 1}
                    y1={fy + boxH}
                    x2={fx + sideW - 1}
                    y2={fy + frameH - bottomFrameH}
                    stroke="#111518"
                    strokeWidth={1}
                  />
                  {/* Right Side Channel */}
                  <rect
                    x={fx + frameW - sideW}
                    y={fy + boxH}
                    width={sideW}
                    height={frameH - boxH}
                    fill="url(#jippSideL)"
                  />
                  <line
                    x1={fx + frameW - sideW + 1}
                    y1={fy + boxH}
                    x2={fx + frameW - sideW + 1}
                    y2={fy + frameH - bottomFrameH}
                    stroke="#111518"
                    strokeWidth={1}
                  />
                  {/* Bottom Frame Sill */}
                  <rect
                    x={fx}
                    y={fy + frameH - bottomFrameH}
                    width={frameW}
                    height={bottomFrameH}
                    fill="url(#jippBox)"
                  />
                  <line
                    x1={fx}
                    y1={fy + frameH - bottomFrameH + 0.8}
                    x2={fx + frameW}
                    y2={fy + frameH - bottomFrameH + 0.8}
                    stroke="#7B848B"
                    strokeWidth={0.8}
                    opacity={0.6}
                  />
                  {/* Top Cassette Box (wider slight overhang lip like brochure) */}
                  <rect
                    x={fx - 3}
                    y={fy}
                    width={frameW + 6}
                    height={boxH}
                    rx={1.5}
                    fill="url(#jippBox)"
                  />
                  <rect
                    x={fx - 4}
                    y={fy - 1}
                    width={frameW + 8}
                    height={3.5}
                    rx={1}
                    fill="#555E64"
                  />
                  <line
                    x1={fx - 2}
                    y1={fy + boxH - 1.5}
                    x2={fx + frameW + 2}
                    y2={fy + boxH - 1.5}
                    stroke="#101315"
                    strokeWidth={1.2}
                  />

                  {/* Manual Stick or Motorized indicator */}
                  {jipprollIsMotorized ? (
                    <g transform={`translate(${fx + frameW - 44}, ${fy + 5})`}>
                      <rect x={0} y={0} width={34} height={11} rx={2.5} fill="#1E5C53" />
                      <text
                        x={17}
                        y={8}
                        textAnchor="middle"
                        fontSize={6.5}
                        fontWeight={700}
                        fill="#FFFFFF"
                        letterSpacing="0.04em"
                      >
                        MOTOR
                      </text>
                    </g>
                  ) : (
                    activeJipprollModel === '110' && (
                      <g>
                        {/* Manual pull stick rod beside right channel */}
                        <line
                          x1={fx + frameW + 9}
                          y1={fy + boxH + 2}
                          x2={fx + frameW + 9}
                          y2={fy + Math.min(frameH - 6, boxH + 78)}
                          stroke="#4A5258"
                          strokeWidth={2.2}
                          strokeLinecap="round"
                        />
                        <circle
                          cx={fx + frameW + 9}
                          cy={fy + Math.min(frameH - 6, boxH + 78)}
                          r={3}
                          fill="#2B3035"
                        />
                        <text
                          x={fx + frameW + 9}
                          y={fy + Math.min(frameH - 6, boxH + 78) + 12}
                          textAnchor="middle"
                          fontSize={7.5}
                          fontWeight={600}
                          fill="#525B6B"
                        >
                          Stick
                        </text>
                      </g>
                    )
                  )}

                  {/* Dimension Labels */}
                  <text
                    x={canvasW / 2}
                    y={fy - 10}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={600}
                    fill="#1E5C53"
                  >
                    JIPPROLL {activeJipprollModel} · FRAME KELILING {is120 ? '120 MM' : '110 MM'}
                  </text>

                  {/* Width callout bottom */}
                  <g>
                    <line
                      x1={fx}
                      y1={fy + frameH + 16}
                      x2={fx + frameW}
                      y2={fy + frameH + 16}
                      stroke="#525B6B"
                      strokeWidth={0.9}
                    />
                    <line
                      x1={fx}
                      y1={fy + frameH + 12}
                      x2={fx}
                      y2={fy + frameH + 20}
                      stroke="#525B6B"
                      strokeWidth={0.9}
                    />
                    <line
                      x1={fx + frameW}
                      y1={fy + frameH + 12}
                      x2={fx + frameW}
                      y2={fy + frameH + 20}
                      stroke="#525B6B"
                      strokeWidth={0.9}
                    />
                    <rect
                      x={canvasW / 2 - 28}
                      y={fy + frameH + 9}
                      width={56}
                      height={13}
                      rx={3}
                      fill="#FFFFFF"
                      stroke="#E2E5EC"
                    />
                    <text
                      x={canvasW / 2}
                      y={fy + frameH + 18.5}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={600}
                      fill="#141921"
                      fontFamily="monospace"
                    >
                      L {safeW} cm
                    </text>
                  </g>

                  {/* Height callout left */}
                  <g>
                    <line
                      x1={fx - 14}
                      y1={fy}
                      x2={fx - 14}
                      y2={fy + frameH}
                      stroke="#525B6B"
                      strokeWidth={0.9}
                    />
                    <line
                      x1={fx - 18}
                      y1={fy}
                      x2={fx - 10}
                      y2={fy}
                      stroke="#525B6B"
                      strokeWidth={0.9}
                    />
                    <line
                      x1={fx - 18}
                      y1={fy + frameH}
                      x2={fx - 10}
                      y2={fy + frameH}
                      stroke="#525B6B"
                      strokeWidth={0.9}
                    />
                    <text
                      x={fx - 21}
                      y={fy + frameH / 2}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={600}
                      fill="#141921"
                      fontFamily="monospace"
                      transform={`rotate(-90, ${fx - 21}, ${fy + frameH / 2})`}
                    >
                      T {safeH} cm
                    </text>
                  </g>
                </>
              );
            })()}
          </svg>
    </>
  );
}

export interface SkylightSceneProps {
  canvasW: number;
  canvasH: number;
  widthCm: number;
  heightCm: number;
  safeW: number;
  safeH: number;
  activeSkylightModel: "flat" | "roman";
  baseColor: string;
  skylightBackingCount?: number;
  skylightIsMotorized?: boolean;
  openness: number;
  lightMode: DayLight;
  wallAmbient: number;
}

export function SkylightScene({
  canvasW,
  canvasH,
  widthCm,
  heightCm,
  safeW,
  safeH,
  activeSkylightModel,
  baseColor,
  skylightBackingCount,
  skylightIsMotorized,
  openness,
  lightMode,
  wallAmbient,
}: SkylightSceneProps) {
  return (
    <>
          /* Dedicated Perspective Glass Roof / Skylight Atrium SVG Scene */
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full h-auto block"
            style={{ filter: `brightness(${wallAmbient})` }}
            role="img"
            aria-label={`Simulasi ${
              activeSkylightModel === 'roman' ? 'Skylight Roman' : 'Skylight Flat'
            } lebar ${safeW} kali panjang ${safeH} cm`}
          >
            {(() => {
              const skyTop =
                lightMode === 'malam'
                  ? '#101A2C'
                  : lightMode === 'sore'
                  ? '#F49D6E'
                  : '#6CB4EE';
              const skyBottom =
                lightMode === 'malam'
                  ? '#243550'
                  : lightMode === 'sore'
                  ? '#FDE1B6'
                  : '#DCF0FA';
              const isRoman = activeSkylightModel === 'roman';
              // Perspective trapezoid fitted cleanly to canvasW=420 x canvasH=285
              const backY = 30;
              const frontY = 186;
              const backL = 96;
              const backR = 324;
              const frontL = 26;
              const frontR = 394;
              const interp = (t: number) => ({
                y: backY + (frontY - backY) * t,
                l: backL + (frontL - backL) * t,
                r: backR + (frontR - backR) * t,
              });
              // openness: 0 = full shade covering roof (tEnd=1), 100 = retracted near rear motor beam (tEnd=0.1)
              const tEnd = Math.max(0.1, 1 - (openness / 100) * 0.9);
              const shadeEnd = interp(tEnd);
              const swags = isRoman
                ? Math.max(3, Math.min(8, skylightBackingCount ? skylightBackingCount - 1 : 5))
                : 0;
              const fabricShadeDark = shadeColor(baseColor, -26);
              const fabricShadeLight = shadeColor(baseColor, 20);
              const beamColor = '#28303B';
              const rafterColor = '#465161';

              return (
                <>
                  <defs>
                    <linearGradient id="skyRoofGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={skyTop} />
                      <stop offset="100%" stopColor={skyBottom} />
                    </linearGradient>
                    <linearGradient id="skyFabricGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={fabricShadeDark} stopOpacity="0.96" />
                      <stop offset="45%" stopColor={baseColor} stopOpacity="0.92" />
                      <stop offset="100%" stopColor={fabricShadeLight} stopOpacity="0.95" />
                    </linearGradient>
                    <linearGradient id="atriumWallGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ECEEF1" />
                      <stop offset="100%" stopColor="#D7DCE3" />
                    </linearGradient>
                  </defs>

                  {/* Interior room backdrop / walls below glass ceiling */}
                  <rect x="0" y="0" width={canvasW} height={canvasH} fill="url(#atriumWallGrad)" />
                  {/* Lower atrium wall & window band */}
                  <polygon points={`0,186 ${canvasW},186 ${canvasW},${canvasH} 0,${canvasH}`} fill="#CBD2DC" />
                  <polygon points="26,186 394,186 404,264 16,264" fill="#E7ECEF" />
                  <rect x="38" y="202" width="104" height="50" fill="#BBD5E8" stroke="#465161" strokeWidth="2" opacity="0.72" />
                  <rect x="158" y="202" width="104" height="50" fill="#BBD5E8" stroke="#465161" strokeWidth="2" opacity="0.72" />
                  <rect x="278" y="202" width="104" height="50" fill="#BBD5E8" stroke="#465161" strokeWidth="2" opacity="0.72" />
                  {/* Soft floor strip */}
                  <rect x="0" y="264" width={canvasW} height="21" fill="#B6BEC8" />

                  {/* Overhead glass roof opening */}
                  <polygon
                    points={`${backL},${backY} ${backR},${backY} ${frontR},${frontY} ${frontL},${frontY}`}
                    fill="url(#skyRoofGrad)"
                  />

                  {/* Sun glare / night stars */}
                  {lightMode === 'malam' ? (
                    <>
                      <circle cx="168" cy="68" r="1.3" fill="#FFFFFF" opacity="0.85" />
                      <circle cx="248" cy="88" r="1.1" fill="#FFFFFF" opacity="0.7" />
                      <circle cx="136" cy="118" r="1.0" fill="#FFFFFF" opacity="0.65" />
                      <circle cx="288" cy="62" r="1.4" fill="#FFFFFF" opacity="0.8" />
                    </>
                  ) : (
                    <>
                      <circle
                        cx={lightMode === 'sore' ? 286 : 240}
                        cy={lightMode === 'sore' ? 116 : 68}
                        r={lightMode === 'sore' ? 22 : 17}
                        fill="#FFF6D6"
                        opacity="0.72"
                      />
                      <polygon
                        points={`${backL + 44},${backY} ${backL + 92},${backY} ${frontL + 120},${frontY} ${frontL + 56},${frontY}`}
                        fill="#FFFFFF"
                        opacity="0.16"
                      />
                    </>
                  )}

                  {/* Structural skylight cross rafters (mullions) */}
                  {[0.25, 0.5, 0.75].map((t) => {
                    const p = interp(t);
                    return (
                      <line
                        key={`rafter-h-${t}`}
                        x1={p.l}
                        y1={p.y}
                        x2={p.r}
                        y2={p.y}
                        stroke="#64748B"
                        strokeWidth="2"
                        opacity="0.55"
                      />
                    );
                  })}
                  <line
                    x1={(backL + backR) / 2}
                    y1={backY}
                    x2={(frontL + frontR) / 2}
                    y2={frontY}
                    stroke="#64748B"
                    strokeWidth="2.4"
                    opacity="0.55"
                  />

                  {/* Steel outer ceiling beams */}
                  <polygon points={`${backL - 12},${backY - 10} ${backR + 12},${backY - 10} ${backR},${backY} ${backL},${backY}`} fill={beamColor} />
                  <polygon points={`${backL - 12},${backY - 10} ${backL},${backY} ${frontL},${frontY} ${frontL - 14},${frontY}`} fill={rafterColor} />
                  <polygon points={`${backR + 12},${backY - 10} ${frontR + 14},${frontY} ${frontR},${frontY} ${backR},${backY}`} fill={rafterColor} />
                  <rect x={frontL - 14} y={frontY} width={frontR - frontL + 28} height="10" fill={beamColor} />

                  {/* Double wire sling tension tracks along left & right edges */}
                  <line x1={backL + 5} y1={backY + 3} x2={frontL + 8} y2={frontY - 2} stroke="#CBD5E1" strokeWidth="1.4" />
                  <line x1={backR - 5} y1={backY + 3} x2={frontR - 8} y2={frontY - 2} stroke="#CBD5E1" strokeWidth="1.4" />
                  {isRoman && (
                    <line
                      x1={(backL + backR) / 2}
                      y1={backY + 3}
                      x2={(frontL + frontR) / 2}
                      y2={frontY - 2}
                      stroke="#CBD5E1"
                      strokeWidth="1"
                      strokeDasharray="4 3"
                    />
                  )}

                  {/* Shading fabric: Flat vs Roman */}
                  {isRoman ? (
                    <g>
                      {Array.from({ length: swags }).map((_, i) => {
                        const t0 = (i / swags) * tEnd;
                        const t1 = ((i + 1) / swags) * tEnd;
                        const p0 = interp(t0);
                        const p1 = interp(t1);
                        const sag = 6 + (t1 - t0) * 86;
                        const midY = (p0.y + p1.y) / 2 + sag;
                        const midL = (p0.l + p1.l) / 2;
                        const midR = (p0.r + p1.r) / 2;
                        return (
                          <g key={`swag-${i}`}>
                            <path
                              d={`M ${p0.l + 3} ${p0.y + 2} L ${p0.r - 3} ${p0.y + 2} L ${p1.r - 3} ${p1.y + 2} Q ${(p1.l + p1.r) / 2} ${midY + 5} ${p1.l + 3} ${p1.y + 2} Z`}
                              fill={i % 2 === 0 ? baseColor : shadeColor(baseColor, -12)}
                              fillOpacity="0.93"
                              stroke={fabricShadeDark}
                              strokeWidth="0.65"
                            />
                            <path
                              d={`M ${midL + 6} ${midY - 5} Q ${(midL + midR) / 2} ${midY + 3} ${midR - 6} ${midY - 5}`}
                              fill="none"
                              stroke={fabricShadeLight}
                              strokeWidth="0.9"
                              opacity="0.35"
                            />
                            <line
                              x1={p1.l + 3}
                              y1={p1.y + 2}
                              x2={p1.r - 3}
                              y2={p1.y + 2}
                              stroke="#E2E8F0"
                              strokeWidth={2 + t1 * 1.4}
                              strokeLinecap="round"
                            />
                            <circle cx={p1.l + 5} cy={p1.y + 2} r="1.9" fill="#475569" />
                            <circle cx={p1.r - 5} cy={p1.y + 2} r="1.9" fill="#475569" />
                          </g>
                        );
                      })}
                    </g>
                  ) : (
                    <g>
                      <polygon
                        points={`${backL + 4},${backY + 3} ${backR - 4},${backY + 3} ${shadeEnd.r - 5},${shadeEnd.y + 2} ${shadeEnd.l + 5},${shadeEnd.y + 2}`}
                        fill="url(#skyFabricGrad)"
                        stroke={fabricShadeDark}
                        strokeWidth="0.7"
                      />
                      {[0.25, 0.5, 0.75].map((u) => {
                        const bx = backL + 4 + (backR - backL - 8) * u;
                        const fx = shadeEnd.l + 5 + (shadeEnd.r - shadeEnd.l - 10) * u;
                        return (
                          <line
                            key={`rib-${u}`}
                            x1={bx}
                            y1={backY + 3}
                            x2={fx}
                            y2={shadeEnd.y + 2}
                            stroke={fabricShadeLight}
                            strokeWidth="0.8"
                            opacity="0.28"
                          />
                        );
                      })}
                      <rect
                        x={shadeEnd.l + 2}
                        y={shadeEnd.y - 2}
                        width={shadeEnd.r - shadeEnd.l - 4}
                        height={6 + tEnd * 2.5}
                        rx="1.8"
                        fill="#334155"
                      />
                      <rect
                        x={shadeEnd.l + 4}
                        y={shadeEnd.y - 1}
                        width={shadeEnd.r - shadeEnd.l - 8}
                        height="1.8"
                        rx="0.9"
                        fill="#94A3B8"
                        opacity="0.7"
                      />
                    </g>
                  )}

                  {/* Rear motorized roller tube & brackets */}
                  <rect x={backL - 4} y={backY - 2} width={backR - backL + 8} height="8" rx="3.5" fill="#1E293B" />
                  <rect x={backL - 2} y={backY - 1} width={backR - backL + 4} height="2.4" rx="1.2" fill="#64748B" opacity="0.65" />
                  {skylightIsMotorized ? (
                    <g>
                      <rect x={backR - 4} y={backY - 3} width="15" height="11" rx="2" fill="#0F172A" />
                      <circle cx={backR + 3.5} cy={backY + 2.5} r="1.9" fill="#22C55E" />
                      <g transform="translate(384, 210)">
                        <rect x="0" y="0" width="16" height="30" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="0.9" />
                        <circle cx="8" cy="7.5" r="2.1" fill="#22C55E" />
                        <circle cx="8" cy="15" r="2" fill="#CBD5E1" />
                        <circle cx="8" cy="22.5" r="2" fill="#94A3B8" />
                      </g>
                    </g>
                  ) : (
                    <g>
                      <rect x={backR - 2} y={backY - 2.5} width="12" height="10" rx="2" fill="#475569" />
                      <line x1={backR + 4} y1={backY + 7.5} x2={backR + 4} y2={backY + 22} stroke="#334155" strokeWidth="1.8" />
                      <circle cx={backR + 4} cy={backY + 23} r="2.5" fill="#E2E8F0" stroke="#334155" strokeWidth="0.9" />
                    </g>
                  )}

                  {/* Dimension label at bottom */}
                  <text
                    x={canvasW / 2}
                    y={278}
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    L {widthCm} cm × P {heightCm} cm · {isRoman ? 'Roman' : 'Flat'} · {openness}% Terbuka
                  </text>
                </>
              );
            })()}
          </svg>
    </>
  );
}

export interface PvcStripSceneProps {
  canvasW: number;
  canvasH: number;
  safeW: number;
  safeH: number;
  activePvcStripModel: "reguler" | "magnetic";
  openFrac: number;
  pvcStripCount?: number;
  pvcStripIncludeCoverPlate?: boolean;
  pvcStripIncludeBottomCover?: boolean;
  coldRoomOn: boolean;
  stripTint: PvcStripTint;
  openness: number;
  wallAmbient: number;
}

export function PvcStripScene({
  canvasW,
  canvasH,
  safeW,
  safeH,
  activePvcStripModel,
  openFrac,
  pvcStripCount,
  pvcStripIncludeCoverPlate,
  pvcStripIncludeBottomCover,
  coldRoomOn,
  stripTint,
  openness,
  wallAmbient,
}: PvcStripSceneProps) {
  return (
    <>
          /* Dedicated Cold Room / Refrigerated Storage Doorway SVG Scene */
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full h-auto block"
            style={{ filter: `brightness(${wallAmbient})` }}
            role="img"
            aria-label={`Simulasi PVC Strip Curtain ${
              activePvcStripModel === 'magnetic' ? 'Magnetic 35cm' : 'Reguler 20cm'
            } pada pintu ruang pendingin ${safeW} kali ${safeH} cm`}
          >
            {(() => {
              const floorY = 236;
              const maxDoorW = 240;
              const maxDoorH = 186;
              const dRatio = safeW / safeH;
              let doorW = maxDoorW;
              let doorH = doorW / dRatio;
              if (doorH > maxDoorH) {
                doorH = maxDoorH;
                doorW = doorH * dRatio;
              }
              doorW = Math.max(96, doorW);
              doorH = Math.max(116, doorH);
              const doorX = (canvasW - doorW) / 2;
              const doorY = floorY - doorH;

              const strips = Math.max(
                2,
                Math.min(
                  18,
                  pvcStripCount ||
                    (activePvcStripModel === 'magnetic'
                      ? Math.max(1, Math.ceil(safeW / 35))
                      : Math.max(1, Math.ceil(safeW / 15)))
                )
              );
              const isMag = activePvcStripModel === 'magnetic';
              const tintHex =
                stripTint === 'cool_blue'
                  ? '#B9E2F5'
                  : stripTint === 'amber'
                  ? '#F4D19B'
                  : '#EDF6F9';
              const tintOpacity =
                stripTint === 'amber' ? 0.34 : stripTint === 'cool_blue' ? 0.3 : 0.25;

              const railH = isMag ? 9 : pvcStripIncludeCoverPlate ? 16 : 9;
              const stripTopY = doorY + (isMag ? 8 : pvcStripIncludeCoverPlate ? 12 : 8);
              const stripH = floorY - stripTopY - 1;
              const midIdx = (strips - 1) / 2;

              return (
                <>
                  <defs>
                    <linearGradient id="crWallGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E6EAEE" />
                      <stop offset="100%" stopColor="#CFD6DF" />
                    </linearGradient>
                    <linearGradient id="crInteriorGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={coldRoomOn ? '#D5EBF5' : '#DFE5EB'} />
                      <stop offset="65%" stopColor={coldRoomOn ? '#B6D9EA' : '#C7D0DA'} />
                      <stop offset="100%" stopColor={coldRoomOn ? '#96C5DC' : '#B2BDC9'} />
                    </linearGradient>
                    <linearGradient id="crFloorGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9DA7B2" />
                      <stop offset="100%" stopColor="#7C8794" />
                    </linearGradient>
                    <linearGradient id="crSteelGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F1F5F9" />
                      <stop offset="45%" stopColor="#CBD5E1" />
                      <stop offset="100%" stopColor="#64748B" />
                    </linearGradient>
                  </defs>

                  {/* Insulated Cold-Room Exterior Sandwich Panels */}
                  <rect x="0" y="0" width={canvasW} height={floorY} fill="url(#crWallGrad)" />
                  {[48, 96, 324, 372].map((sx, idx) => (
                    <line
                      key={`cr-seam-${idx}`}
                      x1={sx}
                      y1="0"
                      x2={sx}
                      y2={floorY}
                      stroke="#B8C2CC"
                      strokeWidth="0.9"
                    />
                  ))}

                  {/* Industrial Epoxy Floor */}
                  <rect x="0" y={floorY} width={canvasW} height={canvasH - floorY} fill="url(#crFloorGrad)" />
                  {/* Subtle safety threshold line */}
                  <line x1={doorX - 18} y1={floorY + 3} x2={doorX + doorW + 18} y2={floorY + 3} stroke="#EAB308" strokeWidth="2.2" strokeOpacity="0.82" />

                  {/* Cold-Room Interior visible through PVC strips */}
                  <rect x={doorX} y={doorY} width={doorW} height={doorH} fill="url(#crInteriorGrad)" />
                  {/* Interior shelving rack silhouette & stacked boxes */}
                  <g opacity="0.46">
                    <line x1={doorX + doorW * 0.14} y1={doorY + 26} x2={doorX + doorW * 0.14} y2={floorY - 4} stroke="#475569" strokeWidth="2" />
                    <line x1={doorX + doorW * 0.44} y1={doorY + 26} x2={doorX + doorW * 0.44} y2={floorY - 4} stroke="#475569" strokeWidth="2" />
                    <line x1={doorX + doorW * 0.72} y1={doorY + 26} x2={doorX + doorW * 0.72} y2={floorY - 4} stroke="#475569" strokeWidth="1.8" />
                    {[0.36, 0.56, 0.76].map((r, rIdx) => (
                      <line
                        key={`sh-r-${rIdx}`}
                        x1={doorX + doorW * 0.1}
                        y1={doorY + doorH * r}
                        x2={doorX + doorW * 0.88}
                        y2={doorY + doorH * r}
                        stroke="#475569"
                        strokeWidth="1.6"
                      />
                    ))}
                    <rect x={doorX + doorW * 0.18} y={doorY + doorH * 0.36 - 18} width={doorW * 0.18} height="18" fill="#8EA2B5" />
                    <rect x={doorX + doorW * 0.48} y={doorY + doorH * 0.56 - 20} width={doorW * 0.19} height="20" fill="#7C94AB" />
                    <rect x={doorX + doorW * 0.19} y={doorY + doorH * 0.76 - 22} width={doorW * 0.2} height="22" fill="#95ABC0" />
                    {/* Overhead evaporator cold unit */}
                    <rect x={doorX + doorW * 0.26} y={doorY + 12} width={doorW * 0.48} height="16" rx="2" fill="#64748B" />
                    <circle cx={doorX + doorW * 0.38} cy={doorY + 20} r="4.5" fill="#CBD5E1" />
                    <circle cx={doorX + doorW * 0.62} cy={doorY + 20} r="4.5" fill="#CBD5E1" />
                  </g>

                  {/* Soft chilled mist contained inside doorway */}
                  {coldRoomOn && (
                    <g>
                      <rect
                        x={doorX + 2}
                        y={doorY + doorH * 0.58}
                        width={doorW - 4}
                        height={doorH * 0.42}
                        fill="#E0F2FE"
                        fillOpacity="0.24"
                      />
                      {/* Cold air escaping floor only when strips pushed open */}
                      {openness > 15 && (
                        <ellipse
                          cx={doorX + doorW / 2}
                          cy={floorY + 12}
                          rx={Math.min(doorW * 0.55, 22 + openness * 0.9)}
                          ry={Math.min(18, 4 + openness * 0.14)}
                          fill="#BAE6FD"
                          fillOpacity={0.28 + openFrac * 0.22}
                        />
                      )}
                    </g>
                  )}

                  {/* Brushed Aluminum Cold-Room Door Frame */}
                  <rect
                    x={doorX - 7}
                    y={doorY - 7}
                    width={doorW + 14}
                    height={doorH + 7}
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="7"
                  />
                  <rect
                    x={doorX - 4}
                    y={doorY - 4}
                    width={doorW + 8}
                    height={doorH + 4}
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="1.6"
                  />

                  {/* Wall thermometer gauge next to cold-room door */}
                  <g>
                    <rect x={doorX - 36} y={doorY + 34} width="22" height="32" rx="3" fill="#1E293B" stroke="#475569" strokeWidth="1" />
                    <text x={doorX - 25} y={doorY + 46} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" fill={coldRoomOn ? '#38BDF8' : '#CBD5E1'} fontWeight="700">
                      {coldRoomOn ? '-4°C' : '24°C'}
                    </text>
                    <text x={doorX - 25} y={doorY + 56} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="4.8" fill="#94A3B8">
                      {coldRoomOn ? 'CHILL' : 'NORM'}
                    </text>
                  </g>

                  {/* === PVC STRIPS: Reguler (overlapping 20cm) vs Magnetic (35cm edge seal) === */}
                  {Array.from({ length: strips }).map((_, i) => {
                    const distFromCenter = i - midIdx;
                    const absCenter = Math.abs(distFromCenter);
                    // Simulate someone/trolley parting the middle strips horizontally
                    const partStrength = Math.max(0, 1 - absCenter / Math.max(1.8, strips * 0.36));
                    const shiftPx =
                      openFrac * partStrength * (distFromCenter < 0 ? -1 : 1) * (doorW * 0.24);
                    const overlapFactor = isMag ? 1.0 : 1.24;
                    const pitch = doorW / strips;
                    const sw = pitch * overlapFactor;
                    const baseX = doorX + i * pitch - (sw - pitch) / 2;
                    const sx = baseX + (openFrac > 0 ? shiftPx * 0.3 : 0);
                    const bx = baseX + shiftPx;

                    return (
                      <g key={`pvc-strip-${i}`}>
                        {/* Slightly splayed trapezoid simulating flexible PVC hanging / parting */}
                        <polygon
                          points={`${sx},${stripTopY} ${sx + sw},${stripTopY} ${bx + sw},${stripTopY + stripH} ${bx},${stripTopY + stripH}`}
                          fill={tintHex}
                          fillOpacity={tintOpacity}
                          stroke={isMag ? '#475569' : '#94A3B8'}
                          strokeWidth={isMag ? 0.4 : 0.65}
                          strokeOpacity={isMag ? 0.45 : 0.6}
                        />
                        {/* Diagonal glossy plastic highlight */}
                        <polygon
                          points={`${sx + sw * 0.16},${stripTopY} ${sx + sw * 0.42},${stripTopY} ${bx + sw * 0.28},${stripTopY + stripH} ${bx + sw * 0.08},${stripTopY + stripH}`}
                          fill="#FFFFFF"
                          fillOpacity="0.34"
                        />

                        {isMag ? (
                          <>
                            {/* Side dark magnetic sealing edges */}
                            <line
                              x1={sx + 1}
                              y1={stripTopY}
                              x2={bx + 1}
                              y2={stripTopY + stripH}
                              stroke="#475569"
                              strokeWidth="2.4"
                            />
                            <line
                              x1={sx + sw - 1}
                              y1={stripTopY}
                              x2={bx + sw - 1}
                              y2={stripTopY + stripH}
                              stroke="#475569"
                              strokeWidth="2.4"
                            />
                            {/* Slat Hanger Stainless Steel plate at top */}
                            <rect
                              x={sx + 2}
                              y={stripTopY}
                              width={Math.max(4, sw - 4)}
                              height="8"
                              rx="0.6"
                              fill="#94A3B8"
                              stroke="#475569"
                              strokeWidth="0.5"
                            />
                            {/* Weighted Bottom Cover plate ("Welcome") */}
                            {pvcStripIncludeBottomCover !== false && (
                              <g>
                                <rect
                                  x={bx + 1}
                                  y={stripTopY + stripH - 12}
                                  width={Math.max(6, sw - 2)}
                                  height="12"
                                  rx="0.6"
                                  fill="#8C96A4"
                                  stroke="#475569"
                                  strokeWidth="0.6"
                                />
                                {sw >= 24 && (
                                  <text
                                    x={bx + sw / 2}
                                    y={stripTopY + stripH - 4}
                                    textAnchor="middle"
                                    fontFamily="Inter, sans-serif"
                                    fontSize="5.4"
                                    fontWeight="600"
                                    fill="#E2E8F0"
                                    letterSpacing="0.3"
                                  >
                                    Welcome
                                  </text>
                                )}
                              </g>
                            )}
                          </>
                        ) : (
                          /* Reguler Stainless Steel Clasp 202 plate with 2 rivets */
                          <g>
                            <rect
                              x={sx + 1}
                              y={stripTopY}
                              width={Math.max(4, sw - 2)}
                              height="9"
                              rx="0.5"
                              fill="#CBD5E1"
                              stroke="#64748B"
                              strokeWidth="0.5"
                            />
                            <circle cx={sx + sw * 0.35} cy={stripTopY + 4.5} r="1" fill="#475569" />
                            <circle cx={sx + sw * 0.65} cy={stripTopY + 4.5} r="1" fill="#475569" />
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Top Track / Head Rail Stainless Steel + Optional Cover Plate */}
                  <rect
                    x={doorX - 3}
                    y={doorY - 2}
                    width={doorW + 6}
                    height={railH}
                    rx="1"
                    fill="url(#crSteelGrad)"
                    stroke="#475569"
                    strokeWidth="0.7"
                  />
                  {!isMag && pvcStripIncludeCoverPlate && (
                    <line
                      x1={doorX - 2}
                      y1={doorY + railH - 4}
                      x2={doorX + doorW + 2}
                      y2={doorY + railH - 4}
                      stroke="#64748B"
                      strokeWidth="0.7"
                    />
                  )}

                  {/* Status badge on floor */}
                  <g>
                    <rect
                      x="10"
                      y={canvasH - 26}
                      width={coldRoomOn ? 148 : 112}
                      height="18"
                      rx="4"
                      fill="#141921"
                      fillOpacity="0.78"
                    />
                    <text
                      x="18"
                      y={canvasH - 13.5}
                      fontFamily="Inter, sans-serif"
                      fontSize="9.5"
                      fontWeight="500"
                      fill="#F8FAFC"
                    >
                      {coldRoomOn
                        ? openness <= 15
                          ? 'Suhu dingin terjaga rapat'
                          : 'Tirai tersingkap · suhu keluar'
                        : 'Mode normal · tanpa pendingin'}
                    </text>
                  </g>

                  {/* Architectural Dimension Callouts */}
                  <g fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#1E293B">
                    <line x1={doorX} y1="18" x2={doorX + doorW} y2="18" stroke="#475569" strokeWidth="1" />
                    <line x1={doorX} y1="13" x2={doorX} y2="23" stroke="#475569" strokeWidth="1" />
                    <line x1={doorX + doorW} y1="13" x2={doorX + doorW} y2="23" stroke="#475569" strokeWidth="1" />
                    <text x={doorX + doorW / 2} y="13" textAnchor="middle" fontWeight="600">
                      L {safeW} cm
                    </text>

                    <line x1={doorX + doorW + 20} y1={doorY} x2={doorX + doorW + 20} y2={floorY} stroke="#475569" strokeWidth="1" />
                    <line x1={doorX + doorW + 15} y1={doorY} x2={doorX + doorW + 25} y2={doorY} stroke="#475569" strokeWidth="1" />
                    <line x1={doorX + doorW + 15} y1={floorY} x2={doorX + doorW + 25} y2={floorY} stroke="#475569" strokeWidth="1" />
                    <text x={doorX + doorW + 27} y={doorY + doorH / 2 + 3} textAnchor="start" fontWeight="600">
                      T {safeH}
                    </text>
                  </g>
                </>
              );
            })()}
          </svg>
    </>
  );
}
