import {
  CatalogItem,
  CurtainStyle,
  ZebraFamilyId,
} from "../../types/gorden";
import {
  DayLight,
  MonsoonVisualModel,
  OutdoorWeather,
  VenetianComboPattern,
  shadeColor,
} from "./types";

export interface MonsoonOutdoorSceneProps {
  canvasW: number;
  canvasH: number;
  safeW: number;
  safeH: number;
  activeMonsoonModel: MonsoonVisualModel;
  activeOutdoorOp: "manual_crank" | "motorized";
  baseColor: string;
  isRollerOutdoor?: boolean;
  monsoonBackingCount?: number;
  openFrac: number;
  openness: number;
  product: CatalogItem;
  lightMode: DayLight;
  weatherMode: OutdoorWeather;
  wallAmbient: number;
  wallHex: string;
}

export function MonsoonOutdoorScene({
  canvasW,
  canvasH,
  safeW,
  safeH,
  activeMonsoonModel,
  activeOutdoorOp,
  baseColor,
  isRollerOutdoor,
  monsoonBackingCount,
  openFrac,
  openness,
  product,
  lightMode,
  weatherMode,
  wallAmbient,
  wallHex,
}: MonsoonOutdoorSceneProps) {
  return (
    <>
          {/* Dedicated Outdoor Terrace / Patio Scene (Monsoon Clear PVC & Roller Outdoor Serge Ferrari) */}
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full h-auto block"
            style={{ filter: `brightness(${wallAmbient})` }}
            role="img"
            aria-label={
              isRollerOutdoor
                ? `Simulasi Roller Blinds Outdoor Serge Ferrari pada teras ${safeW} kali ${safeH} cm`
                : `Simulasi outdoor Monsoon Blinds Model ${
                    activeMonsoonModel === 'roman' ? 'Roman' : 'Roller'
                  } pada teras ${safeW} kali ${safeH} cm`
            }
          >
            {(() => {
              const isOutdoorRoller = Boolean(isRollerOutdoor);
              const effectiveModel: MonsoonVisualModel = isOutdoorRoller
                ? 'roller'
                : activeMonsoonModel;
              const isRain = weatherMode === 'hujan';
              const outdoorSky =
                lightMode === 'malam'
                  ? ['#16202E', '#2A394C']
                  : lightMode === 'sore'
                  ? isRain
                    ? ['#5F6C7B', '#B7A295']
                    : ['#E0AC7E', '#F4D8B6']
                  : isRain
                  ? ['#7F94A8', '#BDCCD9']
                  : ['#9FC9E5', '#DCEEF8'];

              const deckTopY = 232;
              const openMaxW = 316;
              const openMaxH = 194;
              const oRatio = safeW / safeH;
              let openW = openMaxW;
              let openH = openW / oRatio;
              if (openH > openMaxH) {
                openH = openMaxH;
                openW = openH * oRatio;
              }
              openW = Math.max(116, openW);
              openH = Math.max(112, openH);

              const openX = (canvasW - openW) / 2;
              const openY = deckTopY - openH;
              const beamTopY = Math.max(24, openY - 22);
              const beamH = openY - beamTopY;
              const colW = 34;

              // Brochure hardware count matching width
              const lwPositions =
                effectiveModel === 'roman'
                  ? safeW > 350
                    ? [0.06, 0.5, 0.94]
                    : [0.06, 0.94]
                  : [0.045, 0.955];
              const pulleyPositions =
                safeW > 350
                  ? [0.09, 0.36, 0.64, 0.91]
                  : safeW > 150
                  ? [0.09, 0.5, 0.91]
                  : [0.11, 0.89];

              const trimW = Math.max(5, Math.min(8, openW * 0.036));
              const blindTopY = openY + (effectiveModel === 'roller' ? 14 : 9);
              const maxDrop = Math.max(30, openH - (effectiveModel === 'roller' ? 18 : 13));
              // At 100% open leave a compact stack (~9% Roman folds, ~2% Roller)
              const currentDrop =
                effectiveModel === 'roman'
                  ? Math.max(18, maxDrop * (1 - openFrac * 0.88))
                  : Math.max(6, maxDrop * (1 - openFrac * 0.96));
              const bottomBarY = blindTopY + currentDrop;

              const barCount = Math.max(2, Math.min(7, monsoonBackingCount || 4));
              const nominalSegH = maxDrop / (barCount + 1);
              // Roman bar positions: bars stack tightly under the head beam as blind rises
              const romanBars = Array.from({ length: barCount }).map((_, idx) => {
                const fullY = blindTopY + nominalSegH * (idx + 1);
                const compressedStackY = blindTopY + 3.2 * (idx + 1);
                const y = Math.min(bottomBarY - 3, Math.max(compressedStackY, fullY - (maxDrop - currentDrop) * 0.92));
                return { idx, y };
              });

              const rainDrops = [
                [0.06, 0.08], [0.14, 0.25], [0.22, 0.12], [0.31, 0.38], [0.39, 0.06],
                [0.47, 0.28], [0.55, 0.15], [0.64, 0.41], [0.73, 0.1], [0.82, 0.32],
                [0.91, 0.18], [0.1, 0.56], [0.19, 0.72], [0.28, 0.62], [0.36, 0.82],
                [0.44, 0.54], [0.52, 0.76], [0.61, 0.6], [0.69, 0.84], [0.78, 0.52],
                [0.86, 0.7], [0.95, 0.64], [0.04, 0.88], [0.26, 0.46], [0.58, 0.36],
                [0.88, 0.88], [0.16, 0.42], [0.49, 0.9], [0.76, 0.24], [0.66, 0.72],
              ];
              const pvcDroplets = [
                [0.18, 0.22], [0.24, 0.48], [0.35, 0.31], [0.46, 0.62], [0.53, 0.2],
                [0.62, 0.54], [0.71, 0.38], [0.79, 0.68], [0.31, 0.77], [0.66, 0.82],
                [0.42, 0.16], [0.84, 0.44], [0.14, 0.66], [0.58, 0.41],
              ];
              const wallDark = shadeColor(wallHex, -22);
              const wallEdge = shadeColor(wallHex, -36);
              const trimDark = shadeColor(baseColor, -34);

              return (
                <>
                  <defs>
                    <linearGradient id="msSkyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={outdoorSky[0]} />
                      <stop offset="100%" stopColor={outdoorSky[1]} />
                    </linearGradient>
                    <linearGradient id="msLawnGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={lightMode === 'malam' ? '#243B2B' : isRain ? '#4E6B4B' : '#6A935A'} />
                      <stop offset="100%" stopColor={lightMode === 'malam' ? '#1A2D20' : isRain ? '#3E573B' : '#537846'} />
                    </linearGradient>
                    <linearGradient id="msDeckGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#DBD5CC" />
                      <stop offset="100%" stopColor="#C4BDB2" />
                    </linearGradient>
                    <linearGradient id="msTubeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E2E8F0" />
                      <stop offset="35%" stopColor="#F8FAFC" />
                      <stop offset="70%" stopColor="#94A3B8" />
                      <stop offset="100%" stopColor="#475569" />
                    </linearGradient>
                    <linearGradient id="msPvcSheen" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
                      <stop offset="48%" stopColor="#E0F2FE" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.28" />
                    </linearGradient>
                    <clipPath id="msOpeningClip">
                      <rect x={openX} y={openY} width={openW} height={openH} />
                    </clipPath>
                    <clipPath id="msPvcClip">
                      <rect x={openX + 1} y={blindTopY} width={Math.max(1, openW - 2)} height={Math.max(1, currentDrop)} />
                    </clipPath>
                    <pattern id="sfMeshPattern" width="4" height="4" patternUnits="userSpaceOnUse">
                      <path d="M 0 2 L 4 2 M 2 0 L 2 4" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="0.6" />
                      <path d="M 0 0 L 4 0 M 0 0 L 0 4" stroke="#000000" strokeOpacity="0.14" strokeWidth="0.5" />
                    </pattern>
                  </defs>

                  {/* Outdoor sky & garden behind terrace */}
                  <rect x="0" y="0" width={canvasW} height={deckTopY} fill="url(#msSkyGrad)" />
                  {/* Distant treeline / garden hedge outside */}
                  <path
                    d={`M 0 ${deckTopY - 22} Q 45 ${deckTopY - 46} 95 ${deckTopY - 26} Q 150 ${deckTopY - 52} 210 ${deckTopY - 30} Q 275 ${deckTopY - 54} 330 ${deckTopY - 28} Q 380 ${deckTopY - 44} ${canvasW} ${deckTopY - 24} L ${canvasW} ${deckTopY} L 0 ${deckTopY} Z`}
                    fill={lightMode === 'malam' ? '#1E3326' : isRain ? '#5B7662' : '#7AA072'}
                    opacity="0.72"
                  />
                  {/* Outdoor lawn & wet stepping stones beyond terrace edge */}
                  <rect x="0" y={deckTopY - 20} width={canvasW} height="22" fill="url(#msLawnGrad)" />
                  <rect x="0" y={deckTopY - 2} width={canvasW} height="4" fill="#9E988E" />

                  {/* Slanted outdoor wind-driven rain behind opening (tampias hujan dari luar) */}
                  {isRain && (
                    <g clipPath="url(#msOpeningClip)" stroke="#E2EFF7" strokeLinecap="round">
                      {rainDrops.map(([rx, ry], idx) => {
                        const x1 = openX + openW * rx;
                        const y1 = openY + openH * ry;
                        return (
                          <line
                            key={`ms-rain-${idx}`}
                            x1={x1}
                            y1={y1}
                            x2={x1 - 7}
                            y2={y1 + 16}
                            strokeWidth={idx % 3 === 0 ? '1.3' : '0.9'}
                            strokeOpacity={idx % 2 === 0 ? '0.62' : '0.42'}
                          />
                        );
                      })}
                      {/* Slight wind-gust mist arcs outside */}
                      <path
                        d={`M ${openX + openW * 0.25} ${openY + openH * 0.34} q -18 4 -34 1`}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.28"
                        strokeWidth="1.2"
                      />
                      <path
                        d={`M ${openX + openW * 0.82} ${openY + openH * 0.62} q -22 5 -40 1`}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.24"
                        strokeWidth="1.1"
                      />
                    </g>
                  )}

                  {/* Terrace floor deck (foreground inside area, protected from rain) */}
                  <rect x="0" y={deckTopY} width={canvasW} height={canvasH - deckTopY} fill="url(#msDeckGrad)" />
                  {/* Subtle outdoor tile perspective joints */}
                  <line x1="0" y1={deckTopY + 18} x2={canvasW} y2={deckTopY + 18} stroke="#B0A89B" strokeWidth="0.8" />
                  <line x1="0" y1={deckTopY + 38} x2={canvasW} y2={deckTopY + 38} stroke="#B0A89B" strokeWidth="0.8" />
                  {[60, 140, 210, 280, 360].map((tx, idx) => (
                    <line
                      key={`tile-${idx}`}
                      x1={tx}
                      y1={deckTopY}
                      x2={tx + (tx - 210) * 0.24}
                      y2={canvasH}
                      stroke="#B0A89B"
                      strokeWidth="0.7"
                      strokeOpacity="0.75"
                    />
                  ))}

                  {/* Wet splash zone on floor only when raining AND blind raised significantly */}
                  {isRain && openness > 35 && (
                    <rect
                      x={openX + 4}
                      y={deckTopY + 1}
                      width={openW - 8}
                      height={Math.min(18, (openness - 35) * 0.26)}
                      fill="#607D94"
                      fillOpacity="0.22"
                    />
                  )}

                  {/* Rain splash ripples on outer concrete kerb */}
                  {isRain && (
                    <g fill="none" stroke="#E2F1FA" strokeOpacity="0.65" strokeWidth="0.9">
                      <ellipse cx={openX + openW * 0.2} cy={deckTopY - 1} rx="6" ry="1.4" />
                      <ellipse cx={openX + openW * 0.56} cy={deckTopY - 1} rx="7" ry="1.5" />
                      <ellipse cx={openX + openW * 0.84} cy={deckTopY - 1} rx="5" ry="1.3" />
                    </g>
                  )}

                  {/* Exterior structural walls / columns flanking terrace opening */}
                  <rect x="0" y="0" width={openX} height={deckTopY} fill={wallHex} />
                  <rect x={openX - colW} y={openY} width={colW} height={deckTopY - openY} fill={wallDark} />
                  <line x1={openX} y1={openY} x2={openX} y2={deckTopY} stroke={wallEdge} strokeWidth="1.5" />

                  <rect x={openX + openW} y="0" width={canvasW - (openX + openW)} height={deckTopY} fill={wallHex} />
                  <rect x={openX + openW} y={openY} width={colW} height={deckTopY - openY} fill={wallDark} />
                  <line x1={openX + openW} y1={openY} x2={openX + openW} y2={deckTopY} stroke={wallEdge} strokeWidth="1.5" />

                  {/* Overhead terrace roof beam / canopy soffit */}
                  <rect x="0" y="0" width={canvasW} height={beamTopY} fill={shadeColor(wallHex, -12)} />
                  <rect x={openX - colW} y={beamTopY} width={openW + colW * 2} height={beamH} fill="#47515E" />
                  <rect x={openX - colW - 6} y={beamTopY - 5} width={openW + colW * 2 + 12} height="7" rx="1" fill="#333C47" />
                  {/* Subtle underside soffit shadow */}
                  <rect x={openX} y={openY} width={openW} height="6" fill="#0F172A" fillOpacity="0.22" />

                  {/* FIXED TAUT STAINLESS WIRE SLING (Kawat Sling / LW) — always anchored beam to floor */}
                  <g>
                    {lwPositions.map((pos, idx) => {
                      const wx = openX + openW * pos;
                      return (
                        <g key={`sling-${idx}`}>
                          {/* Top anchor bracket (Siku L / Bracket Wire) */}
                          <rect x={wx - 4} y={openY - 1} width="8" height="4" rx="0.8" fill="#64748B" />
                          <circle cx={wx} cy={openY + 4} r="2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.7" />
                          {/* Tensioned stainless steel cable all the way to terrace floor */}
                          <line
                            x1={wx}
                            y1={openY + 4}
                            x2={wx}
                            y2={deckTopY + 1}
                            stroke="#475569"
                            strokeWidth="2.2"
                            strokeOpacity="0.45"
                          />
                          <line
                            x1={wx}
                            y1={openY + 4}
                            x2={wx}
                            y2={deckTopY + 1}
                            stroke="#E2E8F0"
                            strokeWidth="1.2"
                          />
                          {/* Bottom floor anchor eye-bolt / turnbuckle */}
                          <rect x={wx - 2.4} y={deckTopY - 8} width="4.8" height="6" rx="1" fill="#CBD5E1" stroke="#475569" strokeWidth="0.7" />
                          <rect x={wx - 4.5} y={deckTopY - 2} width="9" height="3.2" rx="0.8" fill="#64748B" />
                          <circle cx={wx} cy={deckTopY - 10} r="1.7" fill="#E2E8F0" stroke="#475569" strokeWidth="0.6" />
                        </g>
                      );
                    })}
                  </g>

                  {/* === OUTDOOR BLIND BODY: Roman Model vs Roller Model (Clear PVC / Serge Ferrari) === */}
                  {effectiveModel === 'roman' ? (
                    <g>
                      {/* Top Siku L beam strip */}
                      <rect
                        x={openX - 2}
                        y={openY}
                        width={openW + 4}
                        height="8"
                        rx="1"
                        fill="#475569"
                        stroke="#1E293B"
                        strokeWidth="0.6"
                      />
                      {/* Stainless Pully lift cords running behind/along sheet to bottom bar */}
                      {pulleyPositions.map((pos, idx) => {
                        const px = openX + openW * pos;
                        return (
                          <g key={`pulley-cord-${idx}`}>
                            <line
                              x1={px}
                              y1={openY + 7}
                              x2={px}
                              y2={bottomBarY + 2}
                              stroke="#E2E8F0"
                              strokeWidth="0.9"
                              strokeDasharray="3 1.5"
                              strokeOpacity="0.85"
                            />
                            {/* Overhead pulley housing (P) */}
                            <rect x={px - 3.5} y={openY + 2} width="7" height="6" rx="1" fill="#CBD5E1" stroke="#475569" strokeWidth="0.6" />
                            <circle cx={px} cy={openY + 5} r="1.8" fill="#475569" />
                          </g>
                        );
                      })}

                      {/* Clear PVC Korea transparent sheet */}
                      <rect
                        x={openX + 1}
                        y={blindTopY}
                        width={openW - 2}
                        height={currentDrop}
                        fill="#EEF7FC"
                        fillOpacity="0.28"
                      />
                      <rect
                        x={openX + 1}
                        y={blindTopY}
                        width={openW - 2}
                        height={currentDrop}
                        fill="url(#msPvcSheen)"
                        clipPath="url(#msPvcClip)"
                      />
                      {/* Glossy diagonal reflections on Clear PVC */}
                      <g clipPath="url(#msPvcClip)">
                        <polygon
                          points={`${openX + openW * 0.12},${blindTopY} ${openX + openW * 0.28},${blindTopY} ${openX + openW * 0.14},${bottomBarY} ${openX + openW * 0.02},${bottomBarY}`}
                          fill="#FFFFFF"
                          opacity="0.34"
                        />
                        <polygon
                          points={`${openX + openW * 0.54},${blindTopY} ${openX + openW * 0.62},${blindTopY} ${openX + openW * 0.5},${bottomBarY} ${openX + openW * 0.43},${bottomBarY}`}
                          fill="#FFFFFF"
                          opacity="0.22"
                        />
                        {/* Rain beads clinging to outer Clear PVC when raining */}
                        {isRain &&
                          pvcDroplets.map(([dx, dy], idx) => {
                            const cx = openX + openW * dx;
                            const cy = blindTopY + currentDrop * dy;
                            return (
                              <circle
                                key={`ms-drop-rm-${idx}`}
                                cx={cx}
                                cy={cy}
                                r={idx % 3 === 0 ? 1.7 : 1.15}
                                fill="#FFFFFF"
                                fillOpacity="0.72"
                                stroke="#64748B"
                                strokeWidth="0.3"
                                strokeOpacity="0.35"
                              />
                            );
                          })}
                      </g>

                      {/* Roman horizontal accordion fold billows when lifted */}
                      {openFrac > 0.08 &&
                        romanBars.map(({ idx, y }, arrIdx) => {
                          const prevY = arrIdx === 0 ? blindTopY : romanBars[arrIdx - 1].y;
                          const segGap = y - prevY;
                          if (segGap > nominalSegH * 0.85) return null;
                          const billowDepth = Math.min(7, (1 - segGap / nominalSegH) * 8);
                          return (
                            <path
                              key={`ms-fold-${idx}`}
                              d={`M ${openX + 2} ${prevY + 1} Q ${openX + openW / 2} ${y + billowDepth} ${openX + openW - 2} ${prevY + 1}`}
                              fill="none"
                              stroke="#FFFFFF"
                              strokeOpacity="0.48"
                              strokeWidth="1.2"
                            />
                          );
                        })}

                      {/* Left & Right Dickson acrylic anti-UV side trim */}
                      <rect x={openX + 1} y={blindTopY} width={trimW} height={currentDrop} fill={baseColor} fillOpacity="0.92" />
                      <rect x={openX + openW - 1 - trimW} y={blindTopY} width={trimW} height={currentDrop} fill={baseColor} fillOpacity="0.92" />
                      <line x1={openX + 1 + trimW} y1={blindTopY} x2={openX + 1 + trimW} y2={bottomBarY} stroke={trimDark} strokeWidth="0.6" strokeOpacity="0.5" />
                      <line x1={openX + openW - 1 - trimW} y1={blindTopY} x2={openX + openW - 1 - trimW} y2={bottomBarY} stroke={trimDark} strokeWidth="0.6" strokeOpacity="0.5" />

                      {/* Horizontal Backing Bars (BR) + stainless Ring U/W/D riding on the kawat sling */}
                      {romanBars.map(({ idx, y }) => (
                        <g key={`ms-br-${idx}`}>
                          <rect
                            x={openX + 1}
                            y={y - 1.7}
                            width={openW - 2}
                            height="3.4"
                            fill="#CBD5E1"
                            stroke="#475569"
                            strokeWidth="0.45"
                          />
                          <line
                            x1={openX + 2}
                            y1={y - 0.6}
                            x2={openX + openW - 2}
                            y2={y - 0.6}
                            stroke="#FFFFFF"
                            strokeOpacity="0.75"
                            strokeWidth="0.7"
                          />
                          {/* Stainless Ring U/W/D at every Backing Bar × Line Wire intersection */}
                          {lwPositions.map((pos, wIdx) => (
                            <circle
                              key={`ring-${idx}-${wIdx}`}
                              cx={openX + openW * pos}
                              cy={y}
                              r="2.4"
                              fill="#F1F5F9"
                              stroke="#334155"
                              strokeWidth="0.9"
                            />
                          ))}
                        </g>
                      ))}

                      {/* Bottom heavy Backing Bar + Dickson hem + wire guide rings */}
                      <rect
                        x={openX + 1}
                        y={bottomBarY - 3}
                        width={openW - 2}
                        height="4.5"
                        fill={baseColor}
                      />
                      <rect
                        x={openX + 0.5}
                        y={bottomBarY + 1}
                        width={openW - 1}
                        height="4.5"
                        rx="0.8"
                        fill="#CBD5E1"
                        stroke="#475569"
                        strokeWidth="0.6"
                      />
                      {lwPositions.map((pos, wIdx) => (
                        <circle
                          key={`bring-${wIdx}`}
                          cx={openX + openW * pos}
                          cy={bottomBarY + 3.2}
                          r="2.8"
                          fill="#F8FAFC"
                          stroke="#334155"
                          strokeWidth="1"
                        />
                      ))}

                      {/* Subtle vertical hoist pull-cord on right column */}
                      <line
                        x1={openX + openW - 3}
                        y1={openY + 6}
                        x2={openX + openW - 3}
                        y2={Math.min(deckTopY - 26, openY + openH * 0.62)}
                        stroke="#F1F5F9"
                        strokeWidth="1.4"
                      />
                      <circle
                        cx={openX + openW - 3}
                        cy={Math.min(deckTopY - 24, openY + openH * 0.62 + 2)}
                        r="2.5"
                        fill="#475569"
                      />
                    </g>
                  ) : (
                    <g>
                      {/* ROLLER MODEL: Serge Ferrari solar-screen mesh OR Monsoon 0.6mm Clear PVC */}
                      {isOutdoorRoller ? (
                        <>
                          <rect
                            x={openX + 1}
                            y={blindTopY}
                            width={openW - 2}
                            height={currentDrop}
                            fill={baseColor}
                            fillOpacity={product.opacityLevel === 'Blackout' ? 0.94 : 0.78}
                          />
                          <rect
                            x={openX + 1}
                            y={blindTopY}
                            width={openW - 2}
                            height={currentDrop}
                            fill="url(#sfMeshPattern)"
                            clipPath="url(#msPvcClip)"
                          />
                          {/* Subtle reinforced vertical side hems */}
                          <rect x={openX + 1} y={blindTopY} width={Math.max(3, trimW * 0.65)} height={currentDrop} fill={shadeColor(baseColor, -22)} fillOpacity="0.88" />
                          <rect x={openX + openW - 1 - Math.max(3, trimW * 0.65)} y={blindTopY} width={Math.max(3, trimW * 0.65)} height={currentDrop} fill={shadeColor(baseColor, -22)} fillOpacity="0.88" />
                          {/* Rain sheen on Serge Ferrari mesh when raining */}
                          {isRain && (
                            <rect
                              x={openX + 1}
                              y={blindTopY}
                              width={openW - 2}
                              height={currentDrop}
                              fill="url(#msPvcSheen)"
                              fillOpacity="0.35"
                              clipPath="url(#msPvcClip)"
                            />
                          )}
                        </>
                      ) : (
                        <>
                          <rect
                            x={openX + 1}
                            y={blindTopY}
                            width={openW - 2}
                            height={currentDrop}
                            fill="#EEF7FC"
                            fillOpacity="0.26"
                          />
                          <rect
                            x={openX + 1}
                            y={blindTopY}
                            width={openW - 2}
                            height={currentDrop}
                            fill="url(#msPvcSheen)"
                            clipPath="url(#msPvcClip)"
                          />
                          {/* Glossy diagonal reflections & rain droplets */}
                          <g clipPath="url(#msPvcClip)">
                            <polygon
                              points={`${openX + openW * 0.14},${blindTopY} ${openX + openW * 0.3},${blindTopY} ${openX + openW * 0.16},${bottomBarY} ${openX + openW * 0.04},${bottomBarY}`}
                              fill="#FFFFFF"
                              opacity="0.34"
                            />
                            <polygon
                              points={`${openX + openW * 0.58},${blindTopY} ${openX + openW * 0.66},${blindTopY} ${openX + openW * 0.54},${bottomBarY} ${openX + openW * 0.47},${bottomBarY}`}
                              fill="#FFFFFF"
                              opacity="0.22"
                            />
                            {isRain &&
                              pvcDroplets.map(([dx, dy], idx) => {
                                const cx = openX + openW * dx;
                                const cy = blindTopY + currentDrop * dy;
                                return (
                                  <circle
                                    key={`ms-drop-rl-${idx}`}
                                    cx={cx}
                                    cy={cy}
                                    r={idx % 3 === 0 ? 1.7 : 1.15}
                                    fill="#FFFFFF"
                                    fillOpacity="0.72"
                                    stroke="#64748B"
                                    strokeWidth="0.3"
                                    strokeOpacity="0.35"
                                  />
                                );
                              })}
                          </g>

                          {/* Side Dickson acrylic trims */}
                          <rect x={openX + 1} y={blindTopY} width={trimW} height={currentDrop} fill={baseColor} fillOpacity="0.92" />
                          <rect x={openX + openW - 1 - trimW} y={blindTopY} width={trimW} height={currentDrop} fill={baseColor} fillOpacity="0.92" />
                          <line x1={openX + 1 + trimW} y1={blindTopY} x2={openX + 1 + trimW} y2={bottomBarY} stroke={trimDark} strokeWidth="0.6" strokeOpacity="0.5" />
                          <line x1={openX + openW - 1 - trimW} y1={blindTopY} x2={openX + openW - 1 - trimW} y2={bottomBarY} stroke={trimDark} strokeWidth="0.6" strokeOpacity="0.5" />
                        </>
                      )}

                      {/* Bottom heavy weight bar + side stainless eye-rings clamped to guide wire */}
                      <rect
                        x={openX + 0.5}
                        y={bottomBarY}
                        width={openW - 1}
                        height="6"
                        rx="1.2"
                        fill="#CBD5E1"
                        stroke="#475569"
                        strokeWidth="0.65"
                      />
                      <line
                        x1={openX + 2}
                        y1={bottomBarY + 2}
                        x2={openX + openW - 2}
                        y2={bottomBarY + 2}
                        stroke="#FFFFFF"
                        strokeOpacity="0.8"
                        strokeWidth="0.8"
                      />
                      {lwPositions.map((pos, wIdx) => (
                        <circle
                          key={`rl-ring-${wIdx}`}
                          cx={openX + openW * pos}
                          cy={bottomBarY + 3}
                          r="3.2"
                          fill="#F8FAFC"
                          stroke="#334155"
                          strokeWidth="1.05"
                        />
                      ))}

                      {/* Exposed heavy-duty Roller Tube + wrapped fabric thickness */}
                      <rect
                        x={openX - 2}
                        y={openY + 1}
                        width={openW + 4}
                        height={11 + openFrac * 3.5}
                        rx="5.5"
                        fill={isOutdoorRoller ? shadeColor(baseColor, -10) : 'url(#msTubeGrad)'}
                        stroke="#475569"
                        strokeWidth="0.7"
                      />
                      {/* End mounting brackets + operation hardware */}
                      <rect x={openX - 4} y={openY} width="6" height="14" rx="1" fill="#334155" />
                      <rect x={openX + openW - 2} y={openY} width="6" height="14" rx="1" fill="#334155" />
                      {isOutdoorRoller && activeOutdoorOp === 'manual_crank' ? (
                        <g>
                          {/* Hand Crank Control Unit gearbox */}
                          <rect x={openX + openW - 1} y={openY + 1} width="9" height="15" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.8" />
                          <circle cx={openX + openW + 3.5} cy={openY + 8.5} r="2.8" fill="#94A3B8" stroke="#334155" strokeWidth="0.6" />
                          {/* Eye hook + hanging stainless Hand Crank stick */}
                          <line x1={openX + openW + 3.5} y1={openY + 16} x2={openX + openW + 3.5} y2={Math.min(deckTopY - 34, openY + openH * 0.56)} stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
                          <line x1={openX + openW + 3.5} y1={openY + 16} x2={openX + openW + 3.5} y2={Math.min(deckTopY - 34, openY + openH * 0.56)} stroke="#64748B" strokeWidth="0.8" />
                          {/* Crank handle L-bend */}
                          <path
                            d={`M ${openX + openW + 3.5} ${Math.min(deckTopY - 34, openY + openH * 0.56)} L ${openX + openW + 10} ${Math.min(deckTopY - 28, openY + openH * 0.56 + 6)} L ${openX + openW + 10} ${Math.min(deckTopY - 12, openY + openH * 0.56 + 22)}`}
                            fill="none"
                            stroke="#94A3B8"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </g>
                      ) : isOutdoorRoller && activeOutdoorOp === 'motorized' ? (
                        <g>
                          {/* Tubular Motor cap & subtle power lead into roof beam */}
                          <rect x={openX + openW + 1} y={openY + 2} width="8" height="12" rx="1.5" fill="#1E293B" stroke="#0F172A" strokeWidth="0.7" />
                          <circle cx={openX + openW + 5} cy={openY + 8} r="1.6" fill="#22C55E" />
                          <path
                            d={`M ${openX + openW + 5} ${openY + 2} Q ${openX + openW + 9} ${openY - 4} ${openX + openW + 14} ${openY - 4}`}
                            fill="none"
                            stroke="#1E293B"
                            strokeWidth="1.4"
                          />
                          {/* Compact wall/handheld Remote Control icon on right facade */}
                          <g transform={`translate(${Math.min(canvasW - 30, openX + openW + 8)}, ${Math.max(openY + 46, deckTopY - 82)})`}>
                            <rect x="0" y="0" width="16" height="32" rx="3" fill="#F8FAFC" stroke="#334155" strokeWidth="1" />
                            <rect x="3" y="4" width="10" height="4" rx="1" fill="#1E5C53" fillOpacity="0.85" />
                            <polygon points="8,12 5,16 11,16" fill="#334155" />
                            <rect x="5" y="18" width="6" height="2.4" rx="0.6" fill="#64748B" />
                            <polygon points="8,27 5,23 11,23" fill="#334155" />
                          </g>
                        </g>
                      ) : (
                        <>
                          {/* Beaded Chain XL loop on right side */}
                          <line
                            x1={openX + openW + 2}
                            y1={openY + 12}
                            x2={openX + openW + 2}
                            y2={Math.min(deckTopY - 30, openY + openH * 0.6)}
                            stroke="#CBD5E1"
                            strokeWidth="1.8"
                            strokeDasharray="2 2"
                          />
                          <line
                            x1={openX + openW + 5}
                            y1={openY + 12}
                            x2={openX + openW + 5}
                            y2={Math.min(deckTopY - 30, openY + openH * 0.6)}
                            stroke="#94A3B8"
                            strokeWidth="1.6"
                            strokeDasharray="2 2"
                          />
                        </>
                      )}
                    </g>
                  )}

                  {/* Weather status badge subtly tucked on lower-left terrace deck */}
                  <g>
                    <rect
                      x="10"
                      y={canvasH - 26}
                      width={isRain ? 132 : 98}
                      height="18"
                      rx="4"
                      fill="#141921"
                      fillOpacity="0.72"
                    />
                    <text
                      x="18"
                      y={canvasH - 13.5}
                      fontFamily="Inter, sans-serif"
                      fontSize="9.5"
                      fontWeight="500"
                      fill="#F8FAFC"
                    >
                      {isRain
                        ? openness <= 35
                          ? 'Tampias hujan tertahan'
                          : 'Sebagian terbuka · rawan tampias'
                        : 'Cuaca cerah · outdoor'}
                    </text>
                  </g>

                  {/* Architectural Dimension Callouts */}
                  <g fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#F8FAFC">
                    <line x1={openX} y1="15" x2={openX + openW} y2="15" stroke="#E2E8F0" strokeWidth="1" />
                    <line x1={openX} y1="10" x2={openX} y2="20" stroke="#E2E8F0" strokeWidth="1" />
                    <line x1={openX + openW} y1="10" x2={openX + openW} y2="20" stroke="#E2E8F0" strokeWidth="1" />
                    <rect x={openX + openW / 2 - 34} y="3" width="68" height="14" rx="3" fill="#141921" fillOpacity="0.65" />
                    <text x={openX + openW / 2} y="13.5" textAnchor="middle" fontWeight="600">
                      L {safeW} cm
                    </text>
                  </g>
                  <g fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#1E293B">
                    <line x1={openX + openW + 12} y1={openY} x2={openX + openW + 12} y2={deckTopY} stroke="#334155" strokeWidth="1" />
                    <line x1={openX + openW + 8} y1={openY} x2={openX + openW + 16} y2={openY} stroke="#334155" strokeWidth="1" />
                    <line x1={openX + openW + 8} y1={deckTopY} x2={openX + openW + 16} y2={deckTopY} stroke="#334155" strokeWidth="1" />
                    <text x={openX + openW + 18} y={openY + openH / 2 + 3} textAnchor="start" fontWeight="600">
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

export interface InteriorSceneProps {
  canvasW: number;
  canvasH: number;
  safeW: number;
  safeH: number;
  winX: number;
  winY: number;
  winW: number;
  winH: number;
  covX: number;
  covY: number;
  covW: number;
  covH: number;
  skyFill: string[];
  wallAmbient: number;
  wallHex: string;
  lightMode: DayLight;
  openness: number;
  openFrac: number;
  panelW: number;
  foldCount: number;
  baseColor: string;
  darkFold: string;
  lightFold: string;
  sheerHex: string;
  product: CatalogItem;
  curtainStyle: CurtainStyle;
  includeSheer: boolean;
  includeRail: boolean;
  includeBoxCover: boolean;
  isCurtain: boolean;
  isVertical: boolean;
  isVenetian: boolean;
  isZebraCategory: boolean;
  isHorizontalBlind: boolean;
  effectiveZebraFamily: ZebraFamilyId;
  fabricOpenFrac: number;
  closedFactor: number;
  tiltDir: number;
  slatTilt: number;
  slatWidthMm?: number;
  slatLight: string;
  slatMid: string;
  slatDark: string;
  slatDeep: string;
  tapeColor: string;
  venetianColorCount: number;
  venetianPattern: VenetianComboPattern;
  slatPalette: string[];
  paletteShades: { hex: string; light: string; dark: string; deep: string; edge: string }[];
}

export function InteriorScene({
  canvasW,
  canvasH,
  safeW,
  safeH,
  winX,
  winY,
  winW,
  winH,
  covX,
  covY,
  covW,
  covH,
  skyFill,
  wallAmbient,
  wallHex,
  lightMode,
  openness,
  openFrac,
  panelW,
  foldCount,
  baseColor,
  darkFold,
  lightFold,
  sheerHex,
  product,
  curtainStyle,
  includeSheer,
  includeRail,
  includeBoxCover,
  isCurtain,
  isVertical,
  isVenetian,
  isZebraCategory,
  isHorizontalBlind,
  effectiveZebraFamily,
  fabricOpenFrac,
  closedFactor,
  tiltDir,
  slatTilt,
  slatWidthMm,
  slatLight,
  slatMid,
  slatDark,
  slatDeep,
  tapeColor,
  venetianColorCount,
  venetianPattern,
  slatPalette,
  paletteShades,
}: InteriorSceneProps) {
  // Proportional zoom viewBox so both narrow portrait and wide windows fill the frame generously
  const contentLeft = Math.max(0, covX - 18);
  const contentRight = Math.min(canvasW, Math.max(covX + covW + 14, winX + winW + 58));
  const contentW = contentRight - contentLeft;
  const vbW = Math.max(288, Math.min(canvasW, contentW + 20));
  const vbX = Math.max(0, Math.min(canvasW - vbW, (contentLeft + contentRight - vbW) / 2));

  return (
    <>
        <svg
          viewBox={`${vbX} 0 ${vbW} ${canvasH}`}
          className="w-full h-auto block"
          style={{ filter: `brightness(${wallAmbient})` }}
          role="img"
          aria-label={`Simulasi ${product.name} pada jendela ${safeW} kali ${safeH} cm`}
        >
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={skyFill[0]} />
              <stop offset="100%" stopColor={skyFill[1]} />
            </linearGradient>
            <linearGradient id="curtainFoldGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={darkFold} />
              <stop offset="38%" stopColor={lightFold} />
              <stop offset="70%" stopColor={baseColor} />
              <stop offset="100%" stopColor={darkFold} />
            </linearGradient>
            <linearGradient id="sheerGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={sheerHex} stopOpacity="0.65" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor={sheerHex} stopOpacity="0.72" />
            </linearGradient>
            {/* Vertical blind vane shading depending on tilt direction */}
            <linearGradient id="vaneGradLeft" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={slatDark} />
              <stop offset="42%" stopColor={slatMid} />
              <stop offset="100%" stopColor={slatLight} />
            </linearGradient>
            <linearGradient id="vaneGradRight" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={slatLight} />
              <stop offset="58%" stopColor={slatMid} />
              <stop offset="100%" stopColor={slatDark} />
            </linearGradient>
            {/* Horizontal slat shading per color slot depending on tilt direction (down = privacy, up = anti-glare) */}
            {paletteShades.map((s, idx) => (
              <g key={`slat-grad-${idx}`}>
                <linearGradient id={`slatGradDown-${idx}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.light} />
                  <stop offset="55%" stopColor={s.hex} />
                  <stop offset="100%" stopColor={s.dark} />
                </linearGradient>
                <linearGradient id={`slatGradUp-${idx}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.dark} />
                  <stop offset="52%" stopColor={s.hex} />
                  <stop offset="100%" stopColor={s.light} />
                </linearGradient>
              </g>
            ))}
            {/* Soft curved shading for Venus sheer vanes & Ares folded panels */}
            <linearGradient id="venusVaneGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={slatLight} stopOpacity="0.96" />
              <stop offset="52%" stopColor={baseColor} stopOpacity="0.94" />
              <stop offset="100%" stopColor={slatDark} stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id="aresPanelGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={slatLight} />
              <stop offset="68%" stopColor={baseColor} />
              <stop offset="100%" stopColor={slatDark} />
            </linearGradient>
            <pattern id="zebraSheerMesh" width="6" height="6" patternUnits="userSpaceOnUse">
              <line x1="0" y1="3" x2="6" y2="3" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="0.7" />
              <line x1="3" y1="0" x2="3" y2="6" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="0.5" />
            </pattern>
            <clipPath id="winGlassClip">
              <rect x={winX + 4} y={winY + 4} width={winW - 8} height={winH - 8} />
            </clipPath>
            <clipPath id="rollerDropClip">
              <rect
                x={covX + 1}
                y={covY + (includeBoxCover ? 13 : 8)}
                width={Math.max(1, covW - 2)}
                height={Math.max(2, Math.max(12, covH - (includeBoxCover ? 13 : 8)) * (1 - openFrac * 0.985))}
              />
            </clipPath>
          </defs>

          {/* Subtle architectural floor baseboard */}
          <rect x="0" y={canvasH - 22} width={canvasW} height="22" fill="#E3E1DC" />
          <line x1="0" y1={canvasH - 22} x2={canvasW} y2={canvasH - 22} stroke="#C8C4BC" strokeWidth="1" />

          {/* Window outer frame & glass */}
          <rect
            x={winX}
            y={winY}
            width={winW}
            height={winH}
            fill="#FFFFFF"
            stroke="#596069"
            strokeWidth="2.5"
          />
          <rect x={winX + 4} y={winY + 4} width={winW - 8} height={winH - 8} fill="url(#skyGrad)" />

          {/* Simple mullion grid */}
          <line
            x1={winX + winW / 2}
            y1={winY + 4}
            x2={winX + winW / 2}
            y2={winY + winH - 4}
            stroke="#596069"
            strokeWidth="2"
          />
          <line
            x1={winX + 4}
            y1={winY + winH * 0.62}
            x2={winX + winW - 4}
            y2={winY + winH * 0.62}
            stroke="#596069"
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />

          {/* Daylight diagonal sheen */}
          {lightMode !== 'malam' && (
            <polygon
              points={`${winX + 12},${winY + 4} ${winX + 54},${winY + 4} ${winX + 26},${winY + winH - 4} ${winX + 4},${winY + winH - 4}`}
              fill="#FFFFFF"
              opacity="0.22"
            />
          )}

          {/* Soft drop shadow behind covering */}
          {isCurtain ? (
            <g>
              {/* Sheer / Vitrase layer behind main curtain */}
              {(includeSheer || product.category === 'vitrase') && (
                <g>
                  {Array.from({ length: Math.max(8, Math.round(covW / 14)) }).map((_, i, arr) => {
                    const fw = covW / arr.length;
                    return (
                      <rect
                        key={`sh-${i}`}
                        x={covX + i * fw}
                        y={covY + 4}
                        width={fw + 0.5}
                        height={covH - 6}
                        fill="url(#sheerGrad)"
                        opacity={product.category === 'vitrase' ? 0.85 : 0.72}
                      />
                    );
                  })}
                </g>
              )}

              {/* Main curtain panels (left & right) */}
              {product.category === 'gorden' && (
                <g>
                  {/* Left panel */}
                  <rect
                    x={covX + 2}
                    y={covY + 4}
                    width={panelW}
                    height={covH - 4}
                    fill="rgba(0,0,0,0.12)"
                  />
                  {Array.from({ length: foldCount }).map((_, i) => {
                    const fw = panelW / foldCount;
                    return (
                      <rect
                        key={`lp-${i}`}
                        x={covX + i * fw}
                        y={covY}
                        width={fw + 0.5}
                        height={covH}
                        rx={curtainStyle === 'ripple' ? 2 : 0}
                        fill="url(#curtainFoldGrad)"
                      />
                    );
                  })}
                  {/* Right panel */}
                  <rect
                    x={covX + covW - panelW - 2}
                    y={covY + 4}
                    width={panelW}
                    height={covH - 4}
                    fill="rgba(0,0,0,0.12)"
                  />
                  {Array.from({ length: foldCount }).map((_, i) => {
                    const fw = panelW / foldCount;
                    return (
                      <rect
                        key={`rp-${i}`}
                        x={covX + covW - panelW + i * fw}
                        y={covY}
                        width={fw + 0.5}
                        height={covH}
                        rx={curtainStyle === 'ripple' ? 2 : 0}
                        fill="url(#curtainFoldGrad)"
                      />
                    );
                  })}

                  {/* Smokering rings */}
                  {curtainStyle === 'smokering' && includeRail && (
                    <g fill="#2C323B" stroke="#C5CBD4" strokeWidth="1">
                      {Array.from({ length: Math.min(foldCount, 8) }).map((_, i) => {
                        const fw = panelW / Math.min(foldCount, 8);
                        return (
                          <g key={`rg-${i}`}>
                            <circle cx={covX + fw * i + fw / 2} cy={covY + 6} r="3" />
                            <circle
                              cx={covX + covW - panelW + fw * i + fw / 2}
                              cy={covY + 6}
                              r="3"
                            />
                          </g>
                        );
                      })}
                    </g>
                  )}
                </g>
              )}

              {/* Curtain rail / rod */}
              {includeRail && (
                <g>
                  <line
                    x1={covX - 10}
                    y1={covY + 1}
                    x2={covX + covW + 10}
                    y2={covY + 1}
                    stroke="#2B313B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <circle cx={covX - 12} cy={covY + 1} r="4.5" fill="#1F242B" />
                  <circle cx={covX + covW + 12} cy={covY + 1} r="4.5" fill="#1F242B" />
                </g>
              )}
            </g>
          ) : product.category === 'vertical' ? (
            <g>
              {(() => {
                const count = Math.max(8, Math.round(covW / 12));
                const covered = Math.max(10, covW * (1 - openFrac * 0.92));
                const pitch = covered / count;
                // Each vane rotates around its center vertical axis.
                // 1.12 factor creates realistic slight overlap at ±90°.
                const minVaneW = Math.min(2, pitch * 0.8);
                const vaneFaceW = Math.max(minVaneW, pitch * 1.12 * closedFactor);
                const vaneFill =
                  Math.abs(slatTilt) <= 4
                    ? slatDeep
                    : tiltDir < 0
                    ? 'url(#vaneGradLeft)'
                    : 'url(#vaneGradRight)';
                const shadowShift = tiltDir * 2.2;
                const bottomY = covY + covH - 2;
                return (
                  <g>
                    {/* Subtle directional shadow across window glass behind closed/angled vanes */}
                    {lightMode !== 'malam' && closedFactor > 0.15 && (
                      <rect
                        x={covX}
                        y={covY + 7}
                        width={covered}
                        height={covH - 8}
                        fill="#0F172A"
                        fillOpacity={closedFactor * 0.1}
                      />
                    )}
                    {/* Bottom link chain connecting vane bases */}
                    <line
                      x1={covX + pitch / 2}
                      y1={bottomY - 6}
                      x2={covX + covered - pitch / 2}
                      y2={bottomY - 6}
                      stroke="#CBD2DC"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    {/* Rotating vertical vanes */}
                    {Array.from({ length: count }).map((_, i) => {
                      const cx = covX + i * pitch + pitch / 2;
                      const vx = cx - vaneFaceW / 2;
                      const spineX = tiltDir < 0 ? vx : vx + vaneFaceW - 1.1;
                      return (
                        <g key={`vb-${i}`}>
                          {/* Vane cast shadow */}
                          {lightMode !== 'malam' && closedFactor > 0.25 && (
                            <rect
                              x={vx + shadowShift}
                              y={covY + 8}
                              width={vaneFaceW}
                              height={covH - 9}
                              fill="#0F172A"
                              fillOpacity={0.09}
                            />
                          )}
                          {/* Rotating vane body */}
                          <rect
                            x={vx}
                            y={covY + 7}
                            width={vaneFaceW}
                            height={covH - 9}
                            fill={vaneFill}
                            stroke={slatDeep}
                            strokeOpacity={0.35}
                            strokeWidth="0.4"
                          />
                          {/* Leading edge highlight/shadow showing rotation direction */}
                          {closedFactor > 0.18 && (
                            <rect
                              x={spineX}
                              y={covY + 7}
                              width="1.1"
                              height={covH - 9}
                              fill={tiltDir < 0 ? slatDeep : slatLight}
                              fillOpacity={0.55}
                            />
                          )}
                          {/* Subtle bottom weight clip */}
                          <rect
                            x={cx - Math.max(1.2, vaneFaceW * 0.25)}
                            y={bottomY - 7}
                            width={Math.max(2.4, vaneFaceW * 0.5)}
                            height="3"
                            rx="0.5"
                            fill="#E6E8EC"
                            fillOpacity={0.75}
                          />
                        </g>
                      );
                    })}
                    {/* Wand / control cord on the right edge of stack */}
                    <line
                      x1={covX + covW - 4}
                      y1={covY + 6}
                      x2={covX + covW - 4}
                      y2={covY + Math.min(covH - 12, covH * 0.68)}
                      stroke="#E2E5EC"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <line
                      x1={covX + covW - 4}
                      y1={covY + 6}
                      x2={covX + covW - 4}
                      y2={covY + Math.min(covH - 12, covH * 0.68)}
                      stroke="#8C939E"
                      strokeWidth="0.6"
                    />
                    {/* Top vertical headrail track */}
                    <rect
                      x={covX - 1}
                      y={covY}
                      width={covW + 2}
                      height="8"
                      rx="1"
                      fill="#E3E6EC"
                      stroke="#7D8591"
                      strokeWidth="0.9"
                    />
                    <line
                      x1={covX + 2}
                      y1={covY + 5}
                      x2={covX + covW - 2}
                      y2={covY + 5}
                      stroke="#9DA4AF"
                      strokeWidth="0.8"
                    />
                  </g>
                );
              })()}
            </g>
          ) : product.category === 'wooden' || product.category === 'venetian' ? (
            <g>
              {(() => {
                const isWood = product.category === 'wooden';
                const minBlindH = isWood ? 11 : 8;
                const blindH = Math.max(minBlindH, covH * (1 - openFrac * 0.94));
                const slatStep = isWood
                  ? slatWidthMm === 27
                    ? 6.5
                    : slatWidthMm === 35
                    ? 7.8
                    : 9.2
                  : slatWidthMm === 50
                  ? 8.5
                  : 5.8;
                const startY = covY + (isWood ? 11 : 9);
                const innerH = Math.max(3, blindH - 3);
                const slatCount = Math.max(1, Math.floor(innerH / slatStep));
                // Horizontal slat thickness reflects cosine/sine rotation:
                // 1.12 overlap factor seals tightly at ±90°.
                const minEdge = isWood ? 2.1 : 1.3;
                const slatFaceH = Math.min(innerH, Math.max(minEdge, slatStep * 1.12 * closedFactor));
                const getSlatColorIdx = (i: number): number => {
                  if (!isVenetian || venetianColorCount <= 1) return 0;
                  if (venetianPattern === 'selang') {
                    return i % venetianColorCount;
                  }
                  // Block pattern matching SharpPoint brochure samples
                  return Math.min(
                    venetianColorCount - 1,
                    Math.floor((i * venetianColorCount) / slatCount)
                  );
                };
                // Cloth string tapes for Wooden (WPS), sleek ladder cords for Venetian
                const cordPositions =
                  covW > 180 ? [0.16, 0.5, 0.84] : [0.16, 0.84];
                return (
                  <g>
                    {/* Soft ambient shading on glass behind closed slats */}
                    {lightMode !== 'malam' && closedFactor > 0.2 && (
                      <rect
                        x={covX + 2}
                        y={startY}
                        width={covW - 4}
                        height={innerH}
                        fill="#0F172A"
                        fillOpacity={closedFactor * 0.14}
                      />
                    )}
                    {/* Rotating horizontal slats */}
                    {Array.from({ length: slatCount }).map((_, i) => {
                      const cIdx = getSlatColorIdx(i);
                      const shade = paletteShades[cIdx] || paletteShades[0];
                      const slatFill =
                        Math.abs(slatTilt) <= 4
                          ? shade.edge
                          : tiltDir < 0
                          ? `url(#slatGradDown-${cIdx})`
                          : `url(#slatGradUp-${cIdx})`;
                      const edgeLipFill = tiltDir < 0 ? shade.deep : shade.light;
                      const cy = startY + i * slatStep + slatStep / 2;
                      const sy = cy - slatFaceH / 2;
                      const lipY = tiltDir < 0 ? sy + slatFaceH - 1 : sy;
                      return (
                        <g key={`sl-${i}`}>
                          {/* Subtle slat cast shadow downward when closed/angled */}
                          {lightMode !== 'malam' && closedFactor > 0.25 && (
                            <rect
                              x={covX + 2}
                              y={sy + (tiltDir < 0 ? 1.4 : -0.8)}
                              width={covW - 4}
                              height={slatFaceH}
                              fill="#0F172A"
                              fillOpacity={0.08}
                            />
                          )}
                          <rect
                            x={covX + 2}
                            y={sy}
                            width={covW - 4}
                            height={slatFaceH}
                            rx={isWood ? 0.4 : 0.2}
                            fill={slatFill}
                          />
                          {/* Crisp front edge lip makes up vs down tilt unmistakable */}
                          {closedFactor > 0.2 && (
                            <rect
                              x={covX + 2}
                              y={lipY}
                              width={covW - 4}
                              height={isWood ? 1.15 : 0.85}
                              fill={edgeLipFill}
                              fillOpacity={tiltDir < 0 ? 0.65 : 0.48}
                            />
                          )}
                          {/* Subtle wood grain line on thick wooden slats */}
                          {isWood && slatFaceH >= 4.2 && (
                            <line
                              x1={covX + 4}
                              y1={cy + (tiltDir < 0 ? -0.4 : 0.4)}
                              x2={covX + covW - 4}
                              y2={cy + (tiltDir < 0 ? -0.4 : 0.4)}
                              stroke={shade.deep}
                              strokeOpacity={0.16}
                              strokeWidth="0.6"
                            />
                          )}
                        </g>
                      );
                    })}
                    {/* Ladder cords / Wooden cloth string tapes */}
                    {cordPositions.map((pos, idx) =>
                      isWood ? (
                        <rect
                          key={`cord-${idx}`}
                          x={covX + covW * pos - 1.7}
                          y={covY + 8}
                          width="3.4"
                          height={innerH + 4}
                          fill={tapeColor}
                          fillOpacity="0.65"
                        />
                      ) : (
                        <line
                          key={`cord-${idx}`}
                          x1={covX + covW * pos}
                          y1={covY + 8}
                          x2={covX + covW * pos}
                          y2={covY + 8 + innerH + 4}
                          stroke="#3B2F28"
                          strokeOpacity="0.48"
                          strokeWidth="1.1"
                        />
                      )
                    )}
                    {/* Tilt wand / draw cord on right side */}
                    <line
                      x1={covX + covW - 6}
                      y1={covY + 9}
                      x2={covX + covW - 6}
                      y2={covY + Math.min(covH - 12, innerH + 16)}
                      stroke={isWood ? shadeColor(baseColor, -18) : '#CBD2DC'}
                      strokeWidth={isWood ? 1.8 : 1.1}
                    />
                    <rect
                      x={covX + covW - 7.8}
                      y={covY + Math.min(covH - 14, innerH + 14)}
                      width="3.6"
                      height="6"
                      rx="1.2"
                      fill={isWood ? shadeColor(baseColor, -32) : '#E2E5EC'}
                    />
                    {/* Bottom rail matched to bottom-most slat color */}
                    <rect
                      x={covX + 1}
                      y={startY + innerH}
                      width={covW - 2}
                      height={isWood ? 6 : 4.5}
                      rx="0.5"
                      fill={shadeColor(
                        isVenetian && venetianColorCount > 1 && venetianPattern === 'blok'
                          ? slatPalette[slatPalette.length - 1]
                          : baseColor,
                        -24
                      )}
                      stroke={slatDeep}
                      strokeOpacity="0.35"
                      strokeWidth="0.5"
                    />
                    {/* Valance top */}
                    <rect
                      x={covX - 1.5}
                      y={covY}
                      width={covW + 3}
                      height={isWood ? 11.5 : 9.5}
                      rx="1"
                      fill={shadeColor(baseColor, -14)}
                      stroke={slatDeep}
                      strokeOpacity="0.35"
                      strokeWidth="0.6"
                    />
                  </g>
                );
              })()}
            </g>
          ) : (
            /* Roller & Zebra / Venus / Ares blinds */
            <g>
              {(() => {
                const rollerBaseY = covY + (includeBoxCover ? 13 : 8);
                const maxDrop = Math.max(12, covH - (includeBoxCover ? 13 : 8));
                const dropH = Math.max(2, maxDrop * (1 - openFrac * 0.985));
                const isZebra = product.category === 'zebra';
                const solidOpacity = product.opacityLevel === 'Sunscreen' ? 0.84 : 0.96;
                return (
                  <g>
                    {!isZebra ? (
                      <rect
                        x={covX + 1}
                        y={rollerBaseY}
                        width={covW - 2}
                        height={dropH}
                        fill={baseColor}
                        opacity={product.opacityLevel === 'Sunscreen' ? 0.82 : 0.96}
                      />
                    ) : effectiveZebraFamily === 'zebra' ? (
                      /* Dual-layer Zebra sliding alignment mechanism */
                      <g clipPath="url(#rollerDropClip)">
                        {(() => {
                          const band = 11;
                          const period = band * 2;
                          const rowCount = Math.ceil(dropH / period) + 3;
                          const frontOffsetY = (1 - fabricOpenFrac) * band;
                          return (
                            <>
                              {/* Subtle sheer veil backing visible when aligned */}
                              <rect
                                x={covX + 1}
                                y={rollerBaseY}
                                width={covW - 2}
                                height={dropH}
                                fill="url(#zebraSheerMesh)"
                              />
                              {/* Rear layer solid stripes (stationary) */}
                              {Array.from({ length: rowCount }).map((_, i) => (
                                <rect
                                  key={`zb-back-${i}`}
                                  x={covX + 1}
                                  y={rollerBaseY + (i - 1) * period}
                                  width={covW - 2}
                                  height={band}
                                  fill={shadeColor(baseColor, -10)}
                                  fillOpacity={solidOpacity * 0.92}
                                />
                              ))}
                              {/* Front layer sliding solid stripes */}
                              {Array.from({ length: rowCount }).map((_, i) => (
                                <g key={`zb-front-${i}`}>
                                  <rect
                                    x={covX + 1}
                                    y={rollerBaseY + (i - 1) * period + frontOffsetY}
                                    width={covW - 2}
                                    height={band}
                                    fill={baseColor}
                                    fillOpacity={solidOpacity}
                                  />
                                  <line
                                    x1={covX + 1}
                                    y1={rollerBaseY + (i - 1) * period + frontOffsetY + band}
                                    x2={covX + covW - 1}
                                    y2={rollerBaseY + (i - 1) * period + frontOffsetY + band}
                                    stroke={slatDeep}
                                    strokeOpacity={0.28}
                                    strokeWidth="0.7"
                                  />
                                </g>
                              ))}
                            </>
                          );
                        })()}
                      </g>
                    ) : effectiveZebraFamily === 'venus' ? (
                      /* Triple-layer Venus sheer horizontal vane tilting mechanism */
                      <g clipPath="url(#rollerDropClip)">
                        {(() => {
                          const step = 18;
                          const count = Math.ceil(dropH / step) + 1;
                          const vaneH = Math.max(2.6, step * (0.98 - fabricOpenFrac * 0.8));
                          const veilOpacity = 0.4 - fabricOpenFrac * 0.22;
                          return (
                            <>
                              {/* Outer & inner sheer veil */}
                              <rect
                                x={covX + 1}
                                y={rollerBaseY}
                                width={covW - 2}
                                height={dropH}
                                fill="#FFFFFF"
                                fillOpacity={veilOpacity}
                              />
                              <rect
                                x={covX + 1}
                                y={rollerBaseY}
                                width={covW - 2}
                                height={dropH}
                                fill="url(#zebraSheerMesh)"
                                opacity={0.45}
                              />
                              {/* Tilting suspended fabric vanes */}
                              {Array.from({ length: count }).map((_, i) => {
                                const cy = rollerBaseY + i * step + step / 2;
                                const vy = cy - vaneH / 2;
                                return (
                                  <g key={`vn-vane-${i}`}>
                                    <rect
                                      x={covX + 1}
                                      y={vy}
                                      width={covW - 2}
                                      height={vaneH}
                                      fill="url(#venusVaneGrad)"
                                      opacity={0.94}
                                    />
                                    <line
                                      x1={covX + 1}
                                      y1={vy + vaneH}
                                      x2={covX + covW - 1}
                                      y2={vy + vaneH}
                                      stroke={slatDark}
                                      strokeOpacity={0.32}
                                      strokeWidth="0.7"
                                    />
                                  </g>
                                );
                              })}
                            </>
                          );
                        })()}
                      </g>
                    ) : (
                      /* Ares Blinds folded horizontal panel mechanism (Posisi Tertutup -> Posisi Terbuka) */
                      <g clipPath="url(#rollerDropClip)">
                        {(() => {
                          const panelStep = 28;
                          const count = Math.ceil(dropH / panelStep) + 1;
                          const panelH = Math.max(
                            7.5,
                            panelStep * (0.95 - fabricOpenFrac * 0.62)
                          );
                          const sheerOpacity = 0.28 - fabricOpenFrac * 0.14;
                          return (
                            <>
                              {/* Sheer backing visible when Ares panels fold open */}
                              <rect
                                x={covX + 1}
                                y={rollerBaseY}
                                width={covW - 2}
                                height={dropH}
                                fill="#FFFFFF"
                                fillOpacity={sheerOpacity}
                              />
                              <rect
                                x={covX + 1}
                                y={rollerBaseY}
                                width={covW - 2}
                                height={dropH}
                                fill="url(#zebraSheerMesh)"
                                opacity={0.5}
                              />
                              {/* Side lift cords */}
                              <line
                                x1={covX + covW * 0.14}
                                y1={rollerBaseY}
                                x2={covX + covW * 0.14}
                                y2={rollerBaseY + dropH}
                                stroke="#E2E5EC"
                                strokeWidth="1"
                                strokeOpacity="0.6"
                              />
                              <line
                                x1={covX + covW * 0.86}
                                y1={rollerBaseY}
                                x2={covX + covW * 0.86}
                                y2={rollerBaseY + dropH}
                                stroke="#E2E5EC"
                                strokeWidth="1"
                                strokeOpacity="0.6"
                              />
                              {/* Folding / tilting horizontal fabric panels */}
                              {Array.from({ length: count }).map((_, i) => {
                                const py = rollerBaseY + i * panelStep;
                                const creaseY = py + panelH * 0.56;
                                return (
                                  <g key={`ars-panel-${i}`}>
                                    {/* Drop shadow under folded flap */}
                                    {fabricOpenFrac > 0.15 && (
                                      <rect
                                        x={covX + 1}
                                        y={py + panelH}
                                        width={covW - 2}
                                        height={Math.min(5, 1.5 + fabricOpenFrac * 3.5)}
                                        fill="#0F172A"
                                        fillOpacity={0.08 + fabricOpenFrac * 0.1}
                                      />
                                    )}
                                    <rect
                                      x={covX + 1}
                                      y={py}
                                      width={covW - 2}
                                      height={panelH}
                                      fill="url(#aresPanelGrad)"
                                      fillOpacity={solidOpacity}
                                    />
                                    {/* Subtle horizontal fold crease line */}
                                    {fabricOpenFrac > 0.2 && (
                                      <line
                                        x1={covX + 1}
                                        y1={creaseY}
                                        x2={covX + covW - 1}
                                        y2={creaseY}
                                        stroke={slatLight}
                                        strokeOpacity={0.28 + fabricOpenFrac * 0.2}
                                        strokeWidth="0.9"
                                      />
                                    )}
                                    {/* Lower hem lip of folded panel */}
                                    <rect
                                      x={covX + 1}
                                      y={py + panelH - 1.4}
                                      width={covW - 2}
                                      height="1.4"
                                      fill={slatDeep}
                                      fillOpacity={0.55}
                                    />
                                  </g>
                                );
                              })}
                            </>
                          );
                        })()}
                      </g>
                    )}
                    {/* Pull chain */}
                    <line
                      x1={covX + covW - 5}
                      y1={rollerBaseY}
                      x2={covX + covW - 5}
                      y2={covY + Math.min(covH - 12, Math.max(38, dropH + 40))}
                      stroke="#9DA4AF"
                      strokeWidth="1.4"
                      strokeDasharray="2 2"
                    />
                    {/* Bottom weight bar */}
                    <rect
                      x={covX + 1}
                      y={rollerBaseY + dropH}
                      width={covW - 2}
                      height="4.5"
                      fill="#E6E8EC"
                      stroke="#8C939E"
                      strokeWidth="0.6"
                    />
                    {/* Headrail / Cover box */}
                    <rect
                      x={covX - 1}
                      y={covY}
                      width={covW + 2}
                      height={includeBoxCover ? 14 : 9}
                      rx="2"
                      fill={includeBoxCover ? '#FFFFFF' : '#DDE1E7'}
                      stroke="#7D8591"
                      strokeWidth="0.9"
                    />
                  </g>
                );
              })()}
            </g>
          )}

          {/* Architectural Dimension Callouts */}
          <g fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#334155">
            {/* Width line above */}
            <line x1={winX} y1="14" x2={winX + winW} y2="14" stroke="#64748B" strokeWidth="1" />
            <line x1={winX} y1="10" x2={winX} y2="18" stroke="#64748B" strokeWidth="1" />
            <line x1={winX + winW} y1="10" x2={winX + winW} y2="18" stroke="#64748B" strokeWidth="1" />
            <text x={winX + winW / 2} y="10" textAnchor="middle" fontWeight="600">
              L {safeW} cm
            </text>

            {/* Height line on right */}
            <line
              x1={winX + winW + 16}
              y1={winY}
              x2={winX + winW + 16}
              y2={winY + winH}
              stroke="#64748B"
              strokeWidth="1"
            />
            <line x1={winX + winW + 12} y1={winY} x2={winX + winW + 20} y2={winY} stroke="#64748B" strokeWidth="1" />
            <line x1={winX + winW + 12} y1={winY + winH} x2={winX + winW + 20} y2={winY + winH} stroke="#64748B" strokeWidth="1" />
            <text
              x={winX + winW + 22}
              y={winY + winH / 2 + 4}
              textAnchor="start"
              fontWeight="600"
            >
              T {safeH}
            </text>
          </g>
        </svg>
    </>
  );
}
