import { AlertTriangle, Check, Search } from "lucide-react";
import {
  BusinessSettings,
  CalculationResult,
  MonsoonAnchorId,
  MonsoonBottomGuideId,
  MonsoonHandCrankStickId,
  MonsoonTubeId,
  MonsoonWireId,
  RollerMatrixRow,
  RollerOutdoorMotorOption,
  RollerOutdoorOperation,
  RollerSystemId,
  VenetianColorCombo,
  VenetianMotorOption,
  VenetianVariant,
  VerticalMatrixRow,
  VerticalMotorOption,
  VerticalSlatSize,
  VerticalSystemId,
  WoodenMotorOption,
  ZebraFamilyId,
  ZebraMatrixRow,
  ZebraSystemId,
} from "../../types/gorden";
import { formatNumber, formatRupiah } from "../../utils/calculator";
import {
  MONSOON_ADDONS,
  MONSOON_ANCHORS,
  MONSOON_BOTTOM_GUIDES,
  MONSOON_HAND_CRANK_STICKS,
  MONSOON_TUBES,
  MONSOON_WIRES,
} from "../../data/monsoonMatrix";
import {
  OUTDOOR_ROLLER_SYSTEM_IDS,
  ROLLER_OUTDOOR_MOTOR_INSTALL_NETTO,
  ROLLER_OUTDOOR_MOTOR_OPTIONS,
  SHARPPOINT_SYSTEMS,
  applyDiscount,
  getOutdoorRollerRows,
  getRollerMatrixRow,
  getRollerSystem,
  isSergeFerrariRow,
} from "../../data/rollerMatrix";
import {
  VERTICAL_ADDONS,
  VERTICAL_SYSTEMS,
  getVerticalMatrixRow,
  getVerticalSystem,
} from "../../data/verticalMatrix";
import {
  SHARPPOINT_VENETIAN_VARIANTS,
  VENETIAN_ADDONS,
  VENETIAN_GROUPS,
  getVenetianGroup,
} from "../../data/venetianMatrix";
import {
  SHARPPOINT_WOODEN_VARIANTS,
  WOODEN_ADDONS,
} from "../../data/woodenMatrix";
import { ZEBRA_FAMILIES, ZebraFamilySpec, getZebraSystem } from "../../data/zebraMatrix";
import { CalculatorDraft } from "./types";

export interface InteriorMatrixFormsProps {
  draft: CalculatorDraft;
  onChangeDraft: (patch: Partial<CalculatorDraft>) => void;
  settings: BusinessSettings;
  calc: CalculationResult;
  isRollerMode: boolean;
  isRollerOutdoorMode: boolean;
  isVerticalMode: boolean;
  isVenetianMode: boolean;
  isWoodenMode: boolean;
  isZebraMode: boolean;
  matrixSearch: string;
  setMatrixSearch: (v: string) => void;
  verticalSearch: string;
  setVerticalSearch: (v: string) => void;
  showSemiOutdoor: boolean;
  setShowSemiOutdoor: (v: boolean) => void;
  filteredRollerRows: RollerMatrixRow[];
  selectedRollerRow: RollerMatrixRow;
  filteredVerticalRows: VerticalMatrixRow[];
  selectedVerticalRow: VerticalMatrixRow;
  venetianVariantsInGroup: VenetianVariant[];
  selectedVenetianVariant: VenetianVariant;
  selectedWoodenVariant: (typeof SHARPPOINT_WOODEN_VARIANTS)[number];
  selectedZebraFamily: ZebraFamilySpec;
  zebraRowsInFamily: ZebraMatrixRow[];
  selectedZebraRow: ZebraMatrixRow;
  effectiveZebraSystemId: ZebraSystemId;
}

export function InteriorMatrixForms({
  draft,
  onChangeDraft,
  settings,
  calc,
  isRollerMode,
  isRollerOutdoorMode,
  isVerticalMode,
  isVenetianMode,
  isWoodenMode,
  isZebraMode,
  matrixSearch,
  setMatrixSearch,
  verticalSearch,
  setVerticalSearch,
  showSemiOutdoor,
  setShowSemiOutdoor,
  filteredRollerRows,
  selectedRollerRow,
  filteredVerticalRows,
  selectedVerticalRow,
  venetianVariantsInGroup,
  selectedVenetianVariant,
  selectedWoodenVariant,
  selectedZebraFamily,
  zebraRowsInFamily,
  selectedZebraRow,
  effectiveZebraSystemId,
}: InteriorMatrixFormsProps) {
  return (
    <>
                  {isRollerMode ? (
              <div className="space-y-4">
                {/* Quick fabric code search */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#525B6B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={matrixSearch}
                    onChange={(e) => setMatrixSearch(e.target.value)}
                    placeholder="Cari kode kain SharpPoint (misal: 6011, 2600, ECO, S86)..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Fabric Row Picker */}
                <div>
                  <label
                    htmlFor="sp-row-select"
                    className="block text-xs font-medium text-[#525B6B] mb-1.5"
                  >
                    Seri &amp; Baris Bahan ({filteredRollerRows.length})
                  </label>
                  <select
                    id="sp-row-select"
                    value={selectedRollerRow.id}
                    onChange={(e) => {
                      const row = getRollerMatrixRow(e.target.value);
                      onChangeDraft({
                        rollerRowId: row.id,
                        rollerFabricCode: row.codes[0] || '',
                        customFabricColor: null,
                      });
                    }}
                    className="w-full px-3 py-2.5 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                  >
                    {filteredRollerRows.map((row) => (
                      <option key={row.id} value={row.id}>
                        {row.series} — {row.label}
                      </option>
                    ))}
                  </select>

                  {/* Select exact code inside the chosen row */}
                  {selectedRollerRow.codes.length > 1 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#525B6B] mr-1">Kode kain:</span>
                      {selectedRollerRow.codes.map((code) => {
                        const active = (draft.rollerFabricCode || selectedRollerRow.codes[0]) === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => onChangeDraft({ rollerFabricCode: code })}
                            className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded border transition-colors ${
                              active
                                ? 'border-[#1E5C53] bg-[#1E5C53] text-white'
                                : 'border-[#D4D8E1] text-[#334155] hover:border-[#1E5C53]'
                            }`}
                          >
                            {code}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* System Selector Grid */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Pilih Sistem / Mekanisme Roller
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SHARPPOINT_SYSTEMS.map((sys) => {
                      const active = sys.id === draft.rollerSystemId;
                      const sellUnit = applyDiscount(
                        selectedRollerRow.prices[sys.id],
                        settings.rollerClientDiscountPct
                      );
                      const unitTag =
                        selectedRollerRow.isSystemOnly && sys.id === 'windproof'
                          ? '/mL'
                          : selectedRollerRow.isSystemOnly && sys.id === 'fabric_only'
                          ? '/mT'
                          : '/m²';
                      return (
                        <button
                          key={sys.id}
                          type="button"
                          onClick={() => onChangeDraft({ rollerSystemId: sys.id })}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-[#141921] truncate">
                              {sys.shortName}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="font-mono text-[11px] font-medium text-[#141921] tabular-nums mt-0.5">
                            {formatRupiah(sellUnit)}
                            <span className="text-[#525B6B] font-normal">{unitTag}</span>
                          </div>
                          <div className="text-[10px] font-mono text-[#525B6B] mt-0.5">
                            {sys.maxWidthCm && sys.maxHeightCm
                              ? `Maks ${sys.maxWidthCm}×${sys.maxHeightCm} cm`
                              : `Tube ${sys.tubeSpec}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Dimension Limit Warnings */}
                {calc.warnings && calc.warnings.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 space-y-1.5 text-xs text-amber-900">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        {calc.warnings.map((msg, i) => (
                          <div key={i}>{msg}</div>
                        ))}
                      </div>
                    </div>
                    {calc.recommendedSystemId && (
                      <div className="pl-6 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            onChangeDraft({ rollerSystemId: calc.recommendedSystemId! })
                          }
                          className="px-3 py-1 text-xs font-semibold text-amber-950 bg-amber-200/80 hover:bg-amber-300 rounded-md transition-colors"
                        >
                          Ganti otomatis ke {getRollerSystem(calc.recommendedSystemId).shortName}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : isRollerOutdoorMode ? (
              <div className="space-y-4">
                {/* Recommendation Note */}
                <div className="p-3 rounded-lg bg-[#F0F7F6] border border-[#C6E2DE] text-xs text-[#1D3B37] space-y-0.5">
                  <div className="font-semibold text-[#1E5C53]">
                    Rekomendasi: Kain Seri Serge Ferrari + Komponen Outdoor (Hal. 3)
                  </div>
                  <p className="text-[11px] text-[#355A55]">
                    Gunakan kain mesh <strong>Serge Ferrari</strong> (tahan UV, cuaca &amp; tampias hujan) beserta kawat sling stainless dan angkur agar unit stabil saat tertiup angin.
                  </p>
                </div>

                {/* Fabric Picker (Serge Ferrari default) */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-medium text-[#525B6B]">
                      Pilih Kain Outdoor (Serge Ferrari)
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[#525B6B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showSemiOutdoor}
                        onChange={(e) => setShowSemiOutdoor(e.target.checked)}
                        className="accent-[#1E5C53] w-3.5 h-3.5"
                      />
                      <span>Tampilkan Semi Outdoor</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {getOutdoorRollerRows(showSemiOutdoor).map((row) => {
                      const active = selectedRollerRow.id === row.id;
                      const isFerrari = isSergeFerrariRow(row);
                      return (
                        <button
                          key={row.id}
                          type="button"
                          onClick={() =>
                            onChangeDraft({
                              rollerRowId: row.id,
                              rollerFabricCode: row.codes[0] || '',
                              customFabricColor: null,
                            })
                          }
                          className={`p-2.5 rounded-lg border text-left transition-all flex items-center gap-2.5 ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded border border-black/15 shrink-0"
                            style={{ backgroundColor: row.colorHex }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-[#141921] truncate">
                                {row.label}
                              </span>
                              {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                            </div>
                            <div className="text-[11px] text-[#525B6B] flex items-center gap-1.5">
                              <span>{row.opacityLevel}</span>
                              {isFerrari && (
                                <span className="text-[10px] font-medium text-[#1E5C53]">
                                  · Rekomendasi
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono font-medium text-[#141921] tabular-nums">
                              {formatRupiah(
                                applyDiscount(
                                  row.prices[draft.rollerSystemId],
                                  settings.rollerClientDiscountPct
                                )
                              )}
                              /m²
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* System Picker */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Pilih Sistem Roller Outdoor
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {OUTDOOR_ROLLER_SYSTEM_IDS.map((sysId) => {
                      const sys = getRollerSystem(sysId);
                      const active = draft.rollerSystemId === sysId;
                      return (
                        <button
                          key={sysId}
                          type="button"
                          onClick={() => onChangeDraft({ rollerSystemId: sysId })}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="text-xs font-semibold text-[#141921]">{sys.shortName}</div>
                          <div className="text-[10px] text-[#525B6B]">
                            Tube {sys.tubeSpec}
                            {sys.maxWidthCm ? ` · maks ${sys.maxWidthCm}cm` : ''}
                          </div>
                          <div className="text-[11px] font-mono font-medium text-[#1E5C53] tabular-nums mt-0.5">
                            {formatRupiah(
                              applyDiscount(
                                selectedRollerRow.prices[sysId],
                                settings.rollerClientDiscountPct
                              )
                            )}
                            /m²
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Page 3 Outdoor Components */}
                {(() => {
                  const hM = Math.max(0.5, (Number(draft.heightCm) || 200) / 100);
                  const qty = Math.max(1, Math.floor(Number(draft.qty) || 1));
                  const wireMeters = Math.round(2 * hM * qty * 100) / 100;
                  const anchorQty = 2 * qty;
                  const sikuQty = 4 * qty;
                  return (
                    <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E2E5EC] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#141921]">
                          Komponen Outdoor — Kawat Sling &amp; Pengunci (Hal. 3)
                        </span>
                        <span className="text-[11px] font-mono text-[#525B6B]">
                          2 jalur × {formatNumber(hM, 2)} m = {formatNumber(wireMeters, 1)} m¹
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-[#525B6B] mb-1">
                            Wire / Kawat Sling Stainless
                          </label>
                          <select
                            value={draft.monsoonWireId}
                            onChange={(e) =>
                              onChangeDraft({ monsoonWireId: e.target.value as MonsoonWireId })
                            }
                            className="w-full px-2.5 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                          >
                            {MONSOON_WIRES.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.label}
                                {w.pricePerMeter > 0
                                  ? ` (${formatRupiah(
                                      applyDiscount(
                                        w.pricePerMeter,
                                        settings.rollerClientDiscountPct
                                      )
                                    )}/m¹)`
                                  : ''}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-[#525B6B] mb-1">
                            Angkur / Penegang Sling ({anchorQty} pcs)
                          </label>
                          <select
                            value={draft.monsoonAnchorId}
                            onChange={(e) =>
                              onChangeDraft({ monsoonAnchorId: e.target.value as MonsoonAnchorId })
                            }
                            className="w-full px-2.5 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                          >
                            {MONSOON_ANCHORS.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.label}
                                {a.pricePerLine > 0
                                  ? ` (${formatRupiah(
                                      applyDiscount(
                                        a.pricePerLine,
                                        settings.rollerClientDiscountPct
                                      )
                                    )}/jalur)`
                                  : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.monsoonIncludeSikuL}
                            onChange={(e) =>
                              onChangeDraft({ monsoonIncludeSikuL: e.target.checked })
                            }
                            className="mt-0.5 accent-[#1E5C53] w-3.5 h-3.5"
                          />
                          <div className="text-[11px]">
                            <div className="font-semibold text-[#141921]">
                              Siku &ldquo;L&rdquo; SS ({sikuQty} pcs)
                            </div>
                            <div className="text-[#525B6B] font-mono">
                              +
                              {formatRupiah(
                                applyDiscount(
                                  MONSOON_ADDONS.sikuLStainlessPerPcs,
                                  settings.rollerClientDiscountPct
                                )
                              )}
                              /pcs
                            </div>
                          </div>
                        </label>

                        <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.monsoonIncludeBracketIdler}
                            onChange={(e) =>
                              onChangeDraft({ monsoonIncludeBracketIdler: e.target.checked })
                            }
                            className="mt-0.5 accent-[#1E5C53] w-3.5 h-3.5"
                          />
                          <div className="text-[11px]">
                            <div className="font-semibold text-[#141921]">Bracket &amp; Idler 65mm</div>
                            <div className="text-[#525B6B] font-mono">
                              +
                              {formatRupiah(
                                applyDiscount(
                                  MONSOON_ADDONS.mountBracketPerPcs +
                                    MONSOON_ADDONS.bracketIdlerPerPcs +
                                    MONSOON_ADDONS.idlerTube65PerPcs,
                                  settings.rollerClientDiscountPct
                                )
                              )}
                              /set
                            </div>
                          </div>
                        </label>

                        <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.monsoonIncludeCarabiner}
                            onChange={(e) =>
                              onChangeDraft({ monsoonIncludeCarabiner: e.target.checked })
                            }
                            className="mt-0.5 accent-[#1E5C53] w-3.5 h-3.5"
                          />
                          <div className="text-[11px]">
                            <div className="font-semibold text-[#141921]">
                              Carabiner + Ring D ({anchorQty} psg)
                            </div>
                            <div className="text-[#525B6B] font-mono">
                              +
                              {formatRupiah(
                                applyDiscount(
                                  MONSOON_ADDONS.carabinerHookPerPcs + MONSOON_ADDONS.ringDPerPcs,
                                  settings.rollerClientDiscountPct
                                )
                              )}
                              /psg
                            </div>
                          </div>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-[#525B6B] mb-1">
                            Bottom &amp; Side Guide Outdoor
                          </label>
                          <select
                            value={draft.monsoonBottomGuideId}
                            onChange={(e) =>
                              onChangeDraft({
                                monsoonBottomGuideId: e.target.value as MonsoonBottomGuideId,
                              })
                            }
                            className="w-full px-2.5 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                          >
                            {MONSOON_BOTTOM_GUIDES.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-[#525B6B] mb-1">
                            Upgrade Tube Outdoor (opsional)
                          </label>
                          <select
                            value={draft.monsoonTubeId}
                            onChange={(e) =>
                              onChangeDraft({ monsoonTubeId: e.target.value as MonsoonTubeId })
                            }
                            className="w-full px-2.5 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                          >
                            {MONSOON_TUBES.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                                {t.pricePerMeter > 0
                                  ? ` (${formatRupiah(
                                      applyDiscount(
                                        t.pricePerMeter,
                                        settings.rollerClientDiscountPct
                                      )
                                    )}/m¹)`
                                  : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Operation Mode: Manual (Hand Crank Hal. 3) vs Motorized System (Motor + Remote) */}
                      <div className="pt-2 border-t border-[#E2E5EC] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#141921]">
                            Sistem Pengoperasian Roller Outdoor
                          </span>
                          <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                            {(
                              [
                                { id: 'manual_crank', label: 'Manual · Hand Crank' },
                                { id: 'motorized', label: 'Motorized · Remote' },
                              ] as { id: RollerOutdoorOperation; label: string }[]
                            ).map((op) => (
                              <button
                                key={op.id}
                                type="button"
                                onClick={() =>
                                  onChangeDraft({
                                    rollerOutdoorOperation: op.id,
                                    ...(op.id === 'manual_crank'
                                      ? {
                                          monsoonIncludeHandCrankUnit: true,
                                          monsoonHandCrankStick:
                                            draft.monsoonHandCrankStick === 'none'
                                              ? '1.5m'
                                              : draft.monsoonHandCrankStick,
                                        }
                                      : {}),
                                  })
                                }
                                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                                  draft.rollerOutdoorOperation === op.id
                                    ? 'bg-white text-[#141921] shadow-xs'
                                    : 'text-[#525B6B] hover:text-[#141921]'
                                }`}
                              >
                                {op.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {draft.rollerOutdoorOperation === 'manual_crank' ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <label className="flex items-center gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer text-[11px]">
                              <input
                                type="checkbox"
                                checked={draft.monsoonIncludeHandCrankUnit}
                                onChange={(e) =>
                                  onChangeDraft({ monsoonIncludeHandCrankUnit: e.target.checked })
                                }
                                className="accent-[#1E5C53] w-3.5 h-3.5"
                              />
                              <span className="font-semibold text-[#141921]">
                                Hand Crank Control Unit
                              </span>
                              <span className="text-[#525B6B] font-mono ml-auto">
                                +
                                {formatRupiah(
                                  applyDiscount(
                                    MONSOON_ADDONS.handCrankControlUnit,
                                    settings.rollerClientDiscountPct
                                  )
                                )}
                              </span>
                            </label>

                            <select
                              value={draft.monsoonHandCrankStick}
                              onChange={(e) =>
                                onChangeDraft({
                                  monsoonHandCrankStick: e.target.value as MonsoonHandCrankStickId,
                                })
                              }
                              aria-label="Tongkat Hand Crank"
                              className="w-full px-2.5 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                            >
                              {MONSOON_HAND_CRANK_STICKS.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.label}
                                  {s.pricePerPcs > 0
                                    ? ` (${formatRupiah(
                                        applyDiscount(
                                          s.pricePerPcs,
                                          settings.rollerClientDiscountPct
                                        )
                                      )})`
                                    : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {ROLLER_OUTDOOR_MOTOR_OPTIONS.map((m) => {
                                const active = draft.rollerOutdoorMotorOption === m.id;
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() =>
                                      onChangeDraft({ rollerOutdoorMotorOption: m.id })
                                    }
                                    className={`p-2.5 rounded-lg border text-left transition-all ${
                                      active
                                        ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                                        : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="text-xs font-semibold text-[#141921]">
                                        {m.label}
                                      </span>
                                      {active && (
                                        <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />
                                      )}
                                    </div>
                                    <div className="text-[10px] text-[#525B6B] mt-0.5">
                                      {m.note}
                                    </div>
                                    <div className="text-[11px] font-mono font-semibold text-[#1E5C53] tabular-nums mt-1">
                                      +
                                      {formatRupiah(
                                        applyDiscount(
                                          m.pricePerUnit,
                                          settings.rollerMotorizedClientDiscountPct
                                        )
                                      )}
                                      /unit
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                            <label className="flex items-center gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer text-[11px]">
                              <input
                                type="checkbox"
                                checked={draft.rollerOutdoorIncludeMotorInstall}
                                onChange={(e) =>
                                  onChangeDraft({
                                    rollerOutdoorIncludeMotorInstall: e.target.checked,
                                  })
                                }
                                className="accent-[#1E5C53] w-3.5 h-3.5"
                              />
                              <span className="font-semibold text-[#141921]">
                                Biaya Pemasangan Motorized System
                              </span>
                              <span className="text-[#525B6B] font-mono ml-auto">
                                +{formatRupiah(ROLLER_OUTDOOR_MOTOR_INSTALL_NETTO)}/set (netto)
                              </span>
                            </label>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Roller Outdoor Warnings */}
                {calc.warnings && calc.warnings.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      {calc.warnings.map((msg, i) => (
                        <div key={i}>{msg}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : isVerticalMode ? (
              <div className="space-y-4">
                {/* Quick fabric code search */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#525B6B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={verticalSearch}
                    onChange={(e) => setVerticalSearch(e.target.value)}
                    placeholder="Cari kode kain Vertical (misal: 6011, 2600, ECO, S86)..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Fabric Row Picker */}
                <div>
                  <label
                    htmlFor="sv-row-select"
                    className="block text-xs font-medium text-[#525B6B] mb-1.5"
                  >
                    Seri &amp; Baris Bahan ({filteredVerticalRows.length})
                  </label>
                  <select
                    id="sv-row-select"
                    value={selectedVerticalRow.id}
                    onChange={(e) => {
                      const row = getVerticalMatrixRow(e.target.value);
                      onChangeDraft({
                        verticalRowId: row.id,
                        verticalFabricCode: row.codes[0] || '',
                        verticalSystemId:
                          row.isSystemOnly && draft.verticalSystemId === 'fabric_only'
                            ? 'box_og'
                            : draft.verticalSystemId,
                        customFabricColor: null,
                      });
                    }}
                    className="w-full px-3 py-2.5 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                  >
                    {filteredVerticalRows.map((row) => (
                      <option key={row.id} value={row.id}>
                        {row.series} — {row.label}
                      </option>
                    ))}
                  </select>

                  {selectedVerticalRow.codes.length > 1 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#525B6B] mr-1">Kode kain:</span>
                      {selectedVerticalRow.codes.map((code) => {
                        const active =
                          (draft.verticalFabricCode || selectedVerticalRow.codes[0]) === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => onChangeDraft({ verticalFabricCode: code })}
                            className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded border transition-colors ${
                              active
                                ? 'border-[#1E5C53] bg-[#1E5C53] text-white'
                                : 'border-[#D4D8E1] text-[#334155] hover:border-[#1E5C53]'
                            }`}
                          >
                            {code}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* System Selector Grid */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Pilih Sistem Box / Fabric Only
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {VERTICAL_SYSTEMS.map((sys) => {
                      const disabled = Boolean(
                        selectedVerticalRow.isSystemOnly && sys.id === 'fabric_only'
                      );
                      const active = !disabled && sys.id === draft.verticalSystemId;
                      let rawPrice = selectedVerticalRow.prices[sys.id];
                      if (
                        !selectedVerticalRow.isSystemOnly &&
                        sys.id === 'fabric_only' &&
                        draft.verticalSlatSize === '90mm'
                      ) {
                        rawPrice = Math.round(
                          rawPrice * (1 + VERTICAL_ADDONS.slat90MarkupPct / 100)
                        );
                      }
                      const sellUnit = applyDiscount(rawPrice, settings.rollerClientDiscountPct);
                      const unitTag = selectedVerticalRow.isSystemOnly
                        ? '/mL'
                        : sys.id === 'fabric_only'
                        ? '/mT'
                        : '/m²';
                      return (
                        <button
                          key={sys.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => onChangeDraft({ verticalSystemId: sys.id })}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            disabled
                              ? 'border-[#E2E5EC] bg-[#F7F8FA] opacity-50 cursor-not-allowed'
                              : active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-[#141921] truncate">
                              {sys.shortName}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="font-mono text-[11px] font-medium text-[#141921] tabular-nums mt-0.5">
                            {disabled ? (
                              <span className="text-[#525B6B]">Tidak tersedia</span>
                            ) : (
                              <>
                                {formatRupiah(sellUnit)}
                                <span className="text-[#525B6B] font-normal">{unitTag}</span>
                              </>
                            )}
                          </div>
                          <div className="text-[10px] text-[#525B6B] mt-0.5 truncate">
                            {sys.note}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Slat Width Toggle */}
                {!selectedVerticalRow.isSystemOnly && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#E2E5EC]">
                    <div>
                      <span className="block text-xs font-medium text-[#141921]">
                        Ukuran Daun (Slat)
                      </span>
                      <span className="text-[11px] text-[#525B6B]">
                        Fabric Only 90mm +{VERTICAL_ADDONS.slat90MarkupPct}% · Rel lengkung wajib 90mm
                      </span>
                    </div>
                    <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-lg w-fit shrink-0">
                      {(['127mm', '90mm'] as VerticalSlatSize[]).map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => onChangeDraft({ verticalSlatSize: size })}
                          className={`px-3 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap ${
                            draft.verticalSlatSize === size
                              ? 'bg-white text-[#141921] shadow-xs'
                              : 'text-[#525B6B] hover:text-[#141921]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add-ons & Motorized Options (Complete Set only) */}
                {!selectedVerticalRow.isSystemOnly && draft.verticalSystemId !== 'fabric_only' && (
                  <div className="pt-3 border-t border-[#E2E5EC] space-y-3">
                    <span className="block text-xs font-medium text-[#525B6B]">
                      Opsi Tambahan &amp; Rel Khusus (Komplit Set)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={draft.verticalWandControl}
                          onChange={(e) =>
                            onChangeDraft({ verticalWandControl: e.target.checked })
                          }
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4 shrink-0"
                        />
                        <span className="text-[11px] leading-snug">
                          <span className="font-semibold text-[#141921] block">Wand Control</span>
                          <span className="text-[#525B6B] font-mono tabular-nums">
                            +{formatRupiah(
                              applyDiscount(
                                VERTICAL_ADDONS.wandControlPerSet,
                                settings.rollerClientDiscountPct
                              )
                            )}
                            /set
                          </span>
                        </span>
                      </label>

                      <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={draft.verticalSloped}
                          onChange={(e) => onChangeDraft({ verticalSloped: e.target.checked })}
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4 shrink-0"
                        />
                        <span className="text-[11px] leading-snug">
                          <span className="font-semibold text-[#141921] block">Bidang Miring</span>
                          <span className="text-[#525B6B] font-mono tabular-nums">
                            +{formatRupiah(
                              applyDiscount(
                                VERTICAL_ADDONS.slopedPerMeterWidth,
                                settings.rollerClientDiscountPct
                              )
                            )}
                            /m¹
                          </span>
                        </span>
                      </label>

                      <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={draft.verticalCurved}
                          onChange={(e) => onChangeDraft({ verticalCurved: e.target.checked })}
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4 shrink-0"
                        />
                        <span className="text-[11px] leading-snug">
                          <span className="font-semibold text-[#141921] block">Rel Lengkung</span>
                          <span className="text-[#525B6B] font-mono tabular-nums">
                            +{formatRupiah(
                              applyDiscount(
                                VERTICAL_ADDONS.curvedTrackPerMeterWidth,
                                settings.rollerClientDiscountPct
                              )
                            )}
                            /m¹
                          </span>
                        </span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                      <div>
                        <label
                          htmlFor="sv-motor-select"
                          className="block text-[11px] font-medium text-[#525B6B] mb-1"
                        >
                          Sistem Motorized (opsional)
                        </label>
                        <select
                          id="sv-motor-select"
                          value={draft.verticalMotorOption}
                          onChange={(e) => {
                            const val = e.target.value as VerticalMotorOption;
                            onChangeDraft({
                              verticalMotorOption: val,
                              verticalAddRemote: val === 'none' ? false : draft.verticalAddRemote,
                            });
                          }}
                          className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                        >
                          <option value="none">Manual (Tanpa Motor)</option>
                          <option value="novo_rts">
                            Track + Motor Novo Q1-3E RTS (+
                            {formatRupiah(
                              applyDiscount(
                                VERTICAL_ADDONS.motorNovoRts,
                                settings.rollerMotorizedClientDiscountPct
                              )
                            )}
                            )
                          </option>
                          <option value="novo_tuya">
                            Track + Motor Novo Q1-3E RTS + TUYA (+
                            {formatRupiah(
                              applyDiscount(
                                VERTICAL_ADDONS.motorNovoTuya,
                                settings.rollerMotorizedClientDiscountPct
                              )
                            )}
                            )
                          </option>
                        </select>
                      </div>

                      {draft.verticalMotorOption !== 'none' && (
                        <label className="flex items-center gap-2 p-2 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC] h-[38px]">
                          <input
                            type="checkbox"
                            checked={draft.verticalAddRemote}
                            onChange={(e) =>
                              onChangeDraft({ verticalAddRemote: e.target.checked })
                            }
                            className="accent-[#1E5C53] w-4 h-4 shrink-0"
                          />
                          <span className="text-[11px] text-[#141921] truncate">
                            Remote A13 6 Ch (+
                            <span className="font-mono tabular-nums">
                              {formatRupiah(
                                applyDiscount(
                                  VERTICAL_ADDONS.remoteA13,
                                  settings.rollerMotorizedClientDiscountPct
                                )
                              )}
                            </span>
                            )
                          </span>
                        </label>
                      )}
                    </div>
                  </div>
                )}

                {/* Vertical Brochure Rule Warnings */}
                {calc.warnings && calc.warnings.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 space-y-1.5 text-xs text-amber-900">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        {calc.warnings.map((msg, i) => (
                          <div key={i}>{msg}</div>
                        ))}
                      </div>
                    </div>
                    {draft.verticalCurved && draft.verticalSlatSize !== '90mm' && (
                      <div className="pl-6 pt-1">
                        <button
                          type="button"
                          onClick={() => onChangeDraft({ verticalSlatSize: '90mm' })}
                          className="px-3 py-1 text-xs font-semibold text-amber-950 bg-amber-200/80 hover:bg-amber-300 rounded-md transition-colors"
                        >
                          Ubah otomatis ke daun 90mm
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : isVenetianMode ? (
              <div className="space-y-4">
                {/* 6 Venetian Systems / Groups */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Model &amp; Sistem Venetian SharpPoint
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {VENETIAN_GROUPS.map((grp) => {
                      const active = selectedVenetianVariant.groupId === grp.id;
                      const firstVar = SHARPPOINT_VENETIAN_VARIANTS.find(
                        (v) => v.groupId === grp.id
                      );
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => {
                            if (firstVar) {
                              onChangeDraft({
                                venetianVariantId: firstVar.id,
                                customFabricColor: null,
                              });
                            }
                          }}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-[#141921] truncate">
                              {grp.shortName}
                              {grp.isNew && (
                                <span className="ml-1.5 text-[10px] font-semibold text-[#1E5C53] uppercase">
                                  Baru
                                </span>
                              )}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="text-[10px] text-[#525B6B] mt-0.5 truncate">
                            {grp.note}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Slat Type Selector */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Pilih Jenis Daun (Slat)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {venetianVariantsInGroup.map((v) => {
                      const active = v.id === selectedVenetianVariant.id;
                      const sellPrice = applyDiscount(
                        v.pricelistPerM2,
                        settings.rollerClientDiscountPct
                      );
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            onChangeDraft({
                              venetianVariantId: v.id,
                              customFabricColor: null,
                            })
                          }
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-[#141921] truncate">
                              {v.slatName}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="font-mono text-[11px] font-medium text-[#141921] tabular-nums mt-0.5">
                            {formatRupiah(sellPrice)}
                            <span className="text-[#525B6B] font-normal">/m²</span>
                          </div>
                          <div className="text-[10px] text-[#525B6B] mt-0.5">
                            {v.slatWidthMm} mm · {v.opacityLevel}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color combination rule #2 */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#E2E5EC]">
                  <div>
                    <span className="block text-xs font-medium text-[#141921]">
                      Kombinasi Warna Slat
                    </span>
                    <span className="text-[11px] text-[#525B6B]">
                      3 warna/lebih +{VENETIAN_ADDONS.combo3MarkupPct}% · 5 warna/lebih +
                      {VENETIAN_ADDONS.combo5MarkupPct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-lg w-fit shrink-0">
                    {(
                      [
                        { id: 'standard', label: '1–2 Warna' },
                        { id: 'combo_3', label: '3+ (+10%)' },
                        { id: 'combo_5', label: '5+ (+20%)' },
                      ] as { id: VenetianColorCombo; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeDraft({ venetianColorCombo: opt.id })}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          draft.venetianColorCombo === opt.id
                            ? 'bg-white text-[#141921] shadow-xs'
                            : 'text-[#525B6B] hover:text-[#141921]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add-ons & Motorized System */}
                <div className="pt-3 border-t border-[#E2E5EC] space-y-3">
                  <span className="block text-xs font-medium text-[#525B6B]">
                    Opsi Tambahan &amp; Motorized (SharpPoint Venetian)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#E2E5EC]">
                      <div className="text-[11px] leading-snug">
                        <span className="font-semibold text-[#141921] block">
                          Bracket Hold-Down
                        </span>
                        <span className="text-[#525B6B] font-mono tabular-nums">
                          {formatRupiah(
                            applyDiscount(
                              VENETIAN_ADDONS.holdDownBracketPerPcs,
                              settings.rollerClientDiscountPct
                            )
                          )}
                          /pcs
                        </span>
                      </div>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={20}
                        value={draft.venetianHoldDownQty}
                        onChange={(e) =>
                          onChangeDraft({
                            venetianHoldDownQty: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                          })
                        }
                        className="w-16 px-2 py-1.5 text-xs font-mono text-center tabular-nums bg-[#FAFBFC] border border-[#D4D8E1] rounded-md focus:border-[#1E5C53] focus:outline-none"
                        aria-label="Jumlah bracket hold-down"
                      />
                    </div>

                    <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                      <input
                        type="checkbox"
                        checked={draft.venetianSloped}
                        onChange={(e) => onChangeDraft({ venetianSloped: e.target.checked })}
                        className="mt-0.5 accent-[#1E5C53] w-4 h-4 shrink-0"
                      />
                      <span className="text-[11px] leading-snug">
                        <span className="font-semibold text-[#141921] block">
                          Komponen Bidang Miring
                        </span>
                        <span className="text-[#525B6B] font-mono tabular-nums">
                          +{formatRupiah(VENETIAN_ADDONS.slopedComponentPerSetNetto)}/set (netto)
                        </span>
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                    <div>
                      <label
                        htmlFor="vn-motor-select"
                        className="block text-[11px] font-medium text-[#525B6B] mb-1"
                      >
                        Box 50mm Motorized + Motor NOVO
                      </label>
                      <select
                        id="vn-motor-select"
                        value={draft.venetianMotorOption}
                        onChange={(e) => {
                          const val = e.target.value as VenetianMotorOption;
                          onChangeDraft({
                            venetianMotorOption: val,
                            venetianIncludeMotorInstall:
                              val === 'none' ? false : draft.venetianIncludeMotorInstall,
                          });
                        }}
                        className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                      >
                        <option value="none">Manual (Tanpa Motor)</option>
                        <option value="novo_wt">
                          K 35-TP 6/28 WT (+
                          {formatRupiah(
                            applyDiscount(
                              VENETIAN_ADDONS.motorNovoWt,
                              settings.rollerMotorizedClientDiscountPct
                            )
                          )}
                          )
                        </option>
                        <option value="novo_tuya">
                          K 35-TP 6/28 TUYA (+
                          {formatRupiah(
                            applyDiscount(
                              VENETIAN_ADDONS.motorNovoTuya,
                              settings.rollerMotorizedClientDiscountPct
                            )
                          )}
                          )
                        </option>
                      </select>
                    </div>

                    {draft.venetianMotorOption !== 'none' && (
                      <label className="flex items-center gap-2 p-2 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC] h-[38px]">
                        <input
                          type="checkbox"
                          checked={draft.venetianIncludeMotorInstall}
                          onChange={(e) =>
                            onChangeDraft({ venetianIncludeMotorInstall: e.target.checked })
                          }
                          className="accent-[#1E5C53] w-4 h-4 shrink-0"
                        />
                        <span className="text-[11px] text-[#141921] truncate">
                          Pasang Motorized (+
                          <span className="font-mono tabular-nums">
                            {formatRupiah(VENETIAN_ADDONS.motorInstallPerSetNetto)}
                          </span>{' '}
                          netto)
                        </span>
                      </label>
                    )}
                  </div>
                </div>

                {/* Venetian Warnings */}
                {calc.warnings && calc.warnings.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      {calc.warnings.map((msg, i) => (
                        <div key={i}>{msg}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : isWoodenMode ? (
              <div className="space-y-4">
                {/* 3 Wooden PVC Slat Sizes */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Pilih Ukuran Daun Wooden PVC Slat (WPS)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SHARPPOINT_WOODEN_VARIANTS.map((v) => {
                      const active = v.id === selectedWoodenVariant.id;
                      const sellPrice = applyDiscount(
                        v.pricelistPerM2,
                        settings.rollerClientDiscountPct
                      );
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            onChangeDraft({
                              woodenVariantId: v.id,
                              woodenUpgradeBox35:
                                v.slatWidthMm === 27 ? draft.woodenUpgradeBox35 : false,
                              customFabricColor: null,
                            })
                          }
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141921] truncate">
                              <span
                                className="w-2.5 h-2.5 rounded-xs border border-black/15 shrink-0"
                                style={{ backgroundColor: v.colorHex }}
                              />
                              {v.slatName}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="font-mono text-[11px] font-medium text-[#141921] tabular-nums mt-0.5">
                            {formatRupiah(sellPrice)}
                            <span className="text-[#525B6B] font-normal">/m²</span>
                          </div>
                          <div className="text-[10px] text-[#525B6B] mt-0.5">
                            {v.systemLabel}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Upgrade Box 27mm -> 35mm (Manual) */}
                {selectedWoodenVariant.slatWidthMm === 27 &&
                  draft.woodenMotorOption === 'none' && (
                    <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                      <input
                        type="checkbox"
                        checked={draft.woodenUpgradeBox35}
                        onChange={(e) =>
                          onChangeDraft({ woodenUpgradeBox35: e.target.checked })
                        }
                        className="mt-0.5 accent-[#1E5C53] w-4 h-4 shrink-0"
                      />
                      <span className="text-xs leading-snug">
                        <span className="font-semibold text-[#141921] block">
                          Upgrade Box 27mm ke 35mm (Manual / Pull Cord)
                        </span>
                        <span className="text-[#525B6B] font-mono tabular-nums">
                          +{formatRupiah(
                            applyDiscount(
                              WOODEN_ADDONS.upgradeBox27To35PerMeter,
                              settings.rollerClientDiscountPct
                            )
                          )}
                          /m¹ lebar
                        </span>
                      </span>
                    </label>
                  )}

                {/* Motorized System for WPS Blinds */}
                <div className="pt-3 border-t border-[#E2E5EC] space-y-3">
                  <span className="block text-xs font-medium text-[#525B6B]">
                    Sistem Motorized WPS (Box 50mm + NOVO Fullset)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                    <div>
                      <label
                        htmlFor="wd-motor-select"
                        className="block text-[11px] font-medium text-[#525B6B] mb-1"
                      >
                        Box 50mm Motorized + Motor NOVO
                      </label>
                      <select
                        id="wd-motor-select"
                        value={draft.woodenMotorOption}
                        onChange={(e) => {
                          const val = e.target.value as WoodenMotorOption;
                          onChangeDraft({
                            woodenMotorOption: val,
                            woodenUpgradeBox35:
                              val === 'none' ? draft.woodenUpgradeBox35 : false,
                            woodenIncludeMotorInstall:
                              val === 'none' ? false : draft.woodenIncludeMotorInstall,
                          });
                        }}
                        className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                      >
                        <option value="none">Manual (Tanpa Motor)</option>
                        <option value="novo_wt">
                          K 35-TP 6/28 WT (+
                          {formatRupiah(
                            applyDiscount(
                              WOODEN_ADDONS.motorNovoWt,
                              settings.rollerMotorizedClientDiscountPct
                            )
                          )}
                          )
                        </option>
                        <option value="novo_tuya">
                          K 35-TP 6/28 TUYA (+
                          {formatRupiah(
                            applyDiscount(
                              WOODEN_ADDONS.motorNovoTuya,
                              settings.rollerMotorizedClientDiscountPct
                            )
                          )}
                          )
                        </option>
                      </select>
                    </div>

                    {draft.woodenMotorOption !== 'none' && (
                      <label className="flex items-center gap-2 p-2 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC] h-[38px]">
                        <input
                          type="checkbox"
                          checked={draft.woodenIncludeMotorInstall}
                          onChange={(e) =>
                            onChangeDraft({ woodenIncludeMotorInstall: e.target.checked })
                          }
                          className="accent-[#1E5C53] w-4 h-4 shrink-0"
                        />
                        <span className="text-[11px] text-[#141921] truncate">
                          Pasang Motorized (+
                          <span className="font-mono tabular-nums">
                            {formatRupiah(WOODEN_ADDONS.motorInstallPerSetNetto)}
                          </span>{' '}
                          netto)
                        </span>
                      </label>
                    )}
                  </div>
                </div>

                {/* Wooden Warnings */}
                {calc.warnings && calc.warnings.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      {calc.warnings.map((msg, i) => (
                        <div key={i}>{msg}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : isZebraMode ? (
              <div className="space-y-4">
                {/* Family Selector: Zebra / Venus / Ares */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-2">
                    Tipe Produk (SharpPoint Zebra, Venus &amp; Ares)
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {ZEBRA_FAMILIES.map((fam) => {
                      const active = fam.id === draft.zebraFamily;
                      return (
                        <button
                          key={fam.id}
                          type="button"
                          onClick={() =>
                            onChangeDraft({
                              zebraFamily: fam.id,
                              zebraRowId: fam.defaultRowId,
                              zebraSystemId: fam.defaultSystemId,
                              customFabricColor: null,
                            })
                          }
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/6'
                              : 'border-[#E2E5EC] hover:border-[#C2C8D4]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141921]">
                              <span
                                className="w-2.5 h-2.5 rounded-xs border border-black/15 shrink-0"
                                style={{ backgroundColor: fam.accentHex }}
                              />
                              {fam.shortName}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="text-[10px] text-[#525B6B] mt-0.5">
                            {fam.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Series Selector */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-2">
                    Pilih Seri / Bahan ({selectedZebraFamily.name})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
                    {zebraRowsInFamily.map((row) => {
                      const active = row.id === selectedZebraRow.id;
                      const previewSysId =
                        row.prices[effectiveZebraSystemId] !== undefined
                          ? effectiveZebraSystemId
                          : selectedZebraFamily.defaultSystemId;
                      const rawPrice = row.prices[previewSysId] || 0;
                      const sellPrice = applyDiscount(rawPrice, settings.rollerClientDiscountPct);
                      return (
                        <button
                          key={row.id}
                          type="button"
                          onClick={() =>
                            onChangeDraft({
                              zebraRowId: row.id,
                              zebraSystemId:
                                row.prices[draft.zebraSystemId] !== undefined
                                  ? draft.zebraSystemId
                                  : selectedZebraFamily.defaultSystemId,
                              customFabricColor: null,
                            })
                          }
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/6'
                              : 'border-[#E2E5EC] hover:border-[#C2C8D4]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141921] truncate">
                              <span
                                className="w-2.5 h-2.5 rounded-xs border border-black/15 shrink-0"
                                style={{ backgroundColor: row.colorHex }}
                              />
                              <span className="truncate">{row.series}</span>
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-1">
                            <span className="text-[10px] text-[#525B6B]">
                              {row.isSystemOnly ? 'Per meter lebar' : row.opacityLevel}
                            </span>
                            <span className="font-mono text-[11px] font-medium text-[#141921] tabular-nums">
                              {formatRupiah(sellPrice)}
                              <span className="text-[#525B6B] font-normal">
                                {row.isSystemOnly ? '/m¹' : '/m²'}
                              </span>
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* System Selector */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-2">
                    Sistem Box / Finishing ({selectedZebraFamily.name})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedZebraFamily.systems.map((sys) => {
                      const raw = selectedZebraRow.prices[sys.id];
                      if (!raw) return null;
                      const active = sys.id === effectiveZebraSystemId;
                      const sellPrice = applyDiscount(raw, settings.rollerClientDiscountPct);
                      return (
                        <button
                          key={sys.id}
                          type="button"
                          onClick={() => onChangeDraft({ zebraSystemId: sys.id })}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/6'
                              : 'border-[#E2E5EC] hover:border-[#C2C8D4]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#141921]">
                              {sys.name}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="font-mono text-[11px] font-medium text-[#141921] tabular-nums mt-0.5">
                            {formatRupiah(sellPrice)}
                            <span className="text-[#525B6B] font-normal">
                              {selectedZebraRow.isSystemOnly ? '/m¹' : '/m²'}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#525B6B] mt-0.5 leading-snug">
                            {sys.note}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Zebra/Venus/Ares Warnings */}
                {calc.warnings && calc.warnings.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      {calc.warnings.map((msg, i) => (
                        <div key={i}>{msg}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
      ) : null}
    </>
  );
}
