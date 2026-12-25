import { AlertTriangle, Check } from "lucide-react";
import {
  AwningArmId,
  AwningBracketCeilingId,
  AwningOperation,
  AwningValanceStyle,
  BusinessSettings,
  CalculationResult,
  CatalogItem,
  CATEGORY_LABELS,
  CurtainStyle,
  HnhCurvedRailId,
  HnhFabricMode,
  HnhPipeId,
  HnhProfileId,
  HnhTrackShape,
  JipprollModel,
  JipprollOperation,
  JipprollStickId,
  KanopiFrameMaterial,
  KanopiKind,
  KanopiLipatModel,
  KanopiPermanenModel,
  MonsoonAnchorId,
  MonsoonBottomGuideId,
  MonsoonHandCrankStickId,
  MonsoonJointId,
  MonsoonMode,
  MonsoonTubeId,
  MonsoonWireId,
  PvcStripModel,
  PvcStripOverlapId,
  RailType,
  SkylightBottomRailId,
  SkylightInstallArea,
  SkylightModel,
  SkylightRomanOperation,
  SkylightTubeId,
  SkylightWireId,
} from "../../types/gorden";
import { formatNumber, formatRupiah } from "../../utils/calculator";
import { applyDiscount } from "../../data/rollerMatrix";
import {
  MONSOON_ADDONS,
  MONSOON_ANCHORS,
  MONSOON_BOTTOM_GUIDES,
  MONSOON_HAND_CRANK_STICKS,
  MONSOON_JOINTS,
  MONSOON_TUBES,
  MONSOON_WIRES,
  getMonsoonWireLineCount,
  matchMonsoonGridCell,
} from "../../data/monsoonMatrix";
import {
  PVC_STRIP_OVERLAP_OPTIONS,
  PVC_STRIP_PRICES,
  computePvcStripCount,
} from "../../data/pvcStripMatrix";
import {
  SKYLIGHT_BOTTOM_RAILS,
  SKYLIGHT_COMPONENTS,
  SKYLIGHT_CONTROLLERS,
  SKYLIGHT_FABRICS,
  SKYLIGHT_MOTORS,
  SKYLIGHT_TUBES,
  SKYLIGHT_WIRES,
  matchSkylightGridCell,
} from "../../data/skylightMatrix";
import {
  JIPPROLL_CONTROLLERS,
  JIPPROLL_INSTALL_RATE_PER_M2_NETTO,
  JIPPROLL_MODELS,
  JIPPROLL_MOTORS,
  JIPPROLL_STICKS,
  JIPPROLL_TUBE_78_PER_METER,
  JipprollModelSpec,
  getJipprollFabricOptions,
} from "../../data/jipprollMatrix";
import {
  HNH_COMMON_COMPONENTS,
  HNH_PROFILES,
  HNH_PROFILE_LIST,
  HNH_SHAPES,
  getHnhCurvedRailOptions,
  getHnhPipeOptions,
  getRecommendedHnhPipeCount,
} from "../../data/hnhMatrix";
import {
  AWNING_ARMS,
  AWNING_CEILING_BRACKETS,
  AWNING_COMPONENTS,
  AWNING_MOTOR_PACKAGES,
  matchAwningGridCell,
} from "../../data/awningMatrix";
import {
  KANOPI_COMMON,
  KANOPI_FRAME_MATERIALS,
  KANOPI_LIPAT_MODELS,
  KANOPI_PERMANEN_MODELS,
  computeKanopiPermanenVolumeM2,
  getKanopiPermanenModel,
  matchKanopiLipatCell,
} from "../../data/kanopiMatrix";
import { CatalogSwatch } from "../CatalogSwatch";
import { CalculatorDraft } from "./types";

export interface OutdoorMatrixFormsProps {
  draft: CalculatorDraft;
  onChangeDraft: (patch: Partial<CalculatorDraft>) => void;
  settings: BusinessSettings;
  calc: CalculationResult;
  catalog: CatalogItem[];
  selectedProduct: CatalogItem;
  sheerProducts: CatalogItem[];
  selectedSheer: CatalogItem | undefined;
  isCurtain: boolean;
  isBoxAllowed: boolean;
  isMonsoonMode: boolean;
  isPvcStripMode: boolean;
  isSkylightMode: boolean;
  isJipprollMode: boolean;
  isHnhMode: boolean;
  isAwningMode: boolean;
  isKanopiMode: boolean;
  monsoonMatch: ReturnType<typeof matchMonsoonGridCell>;
  pvcStripCount: number;
  skylightBackingCount: number;
  skylightMatch: ReturnType<typeof matchSkylightGridCell>;
  jipprollSpec: JipprollModelSpec;
  jipprollFabricOptions: ReturnType<typeof getJipprollFabricOptions>;
  jipprollTube78Forced: boolean;
  hnhHomeCatalogList: CatalogItem[];
  hnhHomeProduct: CatalogItem | undefined;
  hnhTotalTrackM: number;
  awningMatch: ReturnType<typeof matchAwningGridCell>;
  kanopiLipatMatch: ReturnType<typeof matchKanopiLipatCell>;
  kanopiPermanenModel: ReturnType<typeof getKanopiPermanenModel>;
  kanopiPermanenVol: ReturnType<typeof computeKanopiPermanenVolumeM2>;
}

export function OutdoorMatrixForms({
  draft,
  onChangeDraft,
  settings,
  calc,
  catalog,
  selectedProduct,
  sheerProducts,
  selectedSheer,
  isCurtain,
  isBoxAllowed,
  isMonsoonMode,
  isPvcStripMode,
  isSkylightMode,
  isJipprollMode,
  isHnhMode,
  isAwningMode,
  isKanopiMode,
  monsoonMatch,
  pvcStripCount,
  skylightBackingCount,
  skylightMatch,
  jipprollSpec,
  jipprollFabricOptions,
  jipprollTube78Forced,
  hnhHomeCatalogList,
  hnhHomeProduct,
  hnhTotalTrackM,
  awningMatch,
  kanopiLipatMatch,
  kanopiPermanenModel,
  kanopiPermanenVol,
}: OutdoorMatrixFormsProps) {
  return (
    <>
      {isMonsoonMode ? (
              <div className="space-y-4">
                {/* 3-card Monsoon Type selector */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Pilih Tipe Monsoon Blinds (Outdoor Clear PVC)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {
                          id: 'grid' as MonsoonMode,
                          title: 'Model Roman (Grid)',
                          desc: 'PVC Clear + Backing Bar + Pully + Wire Sling',
                          priceText: `${formatRupiah(
                            applyDiscount(
                              monsoonMatch.row.prices[monsoonMatch.col.id],
                              settings.rollerClientDiscountPct
                            )
                          )}/set`,
                        },
                        {
                          id: 'roller_xl' as MonsoonMode,
                          title: 'Model Roller XL',
                          desc: 'Max 120×250 cm · Chain XL + Spring',
                          priceText: `${formatRupiah(
                            applyDiscount(
                              MONSOON_ADDONS.rollerXlPerM2,
                              settings.rollerClientDiscountPct
                            )
                          )}/m²`,
                        },
                        {
                          id: 'roller_oversize' as MonsoonMode,
                          title: 'Model Roller Oversize',
                          desc: 'Min L 157 cm · Max 200×300 cm',
                          priceText: `${formatRupiah(
                            applyDiscount(
                              MONSOON_ADDONS.rollerOversizePerM2,
                              settings.rollerClientDiscountPct
                            )
                          )}/m²`,
                        },
                      ]
                    ).map((opt) => {
                      const active = draft.monsoonMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            if (opt.id !== 'grid' && draft.monsoonWireId === 'none' && draft.monsoonAnchorId === 'none') {
                              onChangeDraft({
                                monsoonMode: opt.id,
                                monsoonWireId: 'ss_2.0',
                                monsoonAnchorId: 'span_6',
                                monsoonIncludeSikuL: true,
                              });
                            } else {
                              onChangeDraft({ monsoonMode: opt.id });
                            }
                          }}
                          className={`p-3 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className="text-xs font-semibold text-[#141921]">{opt.title}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="text-[11px] text-[#525B6B] mt-0.5">{opt.desc}</div>
                          <div className="font-mono text-xs font-semibold text-[#1E5C53] tabular-nums mt-1.5">
                            {opt.priceText}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Matched grid tier info chip */}
                {draft.monsoonMode === 'grid' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#F7F8FA] border border-[#E2E5EC] text-xs">
                    <div>
                      <span className="text-[#525B6B]">Tier otomatis dari ukuran: </span>
                      <span className="font-semibold text-[#141921]">
                        {monsoonMatch.row.widthLabel} × {monsoonMatch.col.label} ({monsoonMatch.col.heightLabel})
                      </span>
                    </div>
                    <span className="font-mono font-medium text-[#1E5C53] bg-[#1E5C53]/10 px-2 py-0.5 rounded">
                      {monsoonMatch.row.hardwareSpec}
                    </span>
                  </div>
                )}

                {/* Monsoon Accessories */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label
                      htmlFor="ms-tube"
                      className="block text-xs font-medium text-[#525B6B] mb-1"
                    >
                      Tube Tambahan (per m¹ lebar)
                    </label>
                    <select
                      id="ms-tube"
                      value={draft.monsoonTubeId}
                      onChange={(e) =>
                        onChangeDraft({ monsoonTubeId: e.target.value as MonsoonTubeId })
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                    >
                      {MONSOON_TUBES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                          {t.pricePerMeter > 0 ? ` (${formatRupiah(t.pricePerMeter)}/m¹)` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label
                        htmlFor="ms-joint"
                        className="block text-xs font-medium text-[#525B6B] mb-1"
                      >
                        90° Joint Tube
                      </label>
                      <select
                        id="ms-joint"
                        value={draft.monsoonJointId}
                        onChange={(e) =>
                          onChangeDraft({ monsoonJointId: e.target.value as MonsoonJointId })
                        }
                        className="w-full px-2.5 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                      >
                        {MONSOON_JOINTS.map((j) => (
                          <option key={j.id} value={j.id}>
                            {j.label}
                            {j.pricePerPcs > 0 ? ` (${formatRupiah(j.pricePerPcs)})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="ms-joint-qty"
                        className="block text-xs font-medium text-[#525B6B] mb-1"
                      >
                        Qty
                      </label>
                      <input
                        id="ms-joint-qty"
                        type="number"
                        min={1}
                        max={20}
                        disabled={draft.monsoonJointId === 'none'}
                        value={draft.monsoonJointQty}
                        onChange={(e) =>
                          onChangeDraft({
                            monsoonJointQty: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-full px-2.5 py-2 text-xs font-mono tabular-nums bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ms-crank-stick"
                      className="block text-xs font-medium text-[#525B6B] mb-1"
                    >
                      Tongkat Hand Crank (pcs)
                    </label>
                    <select
                      id="ms-crank-stick"
                      value={draft.monsoonHandCrankStick}
                      onChange={(e) =>
                        onChangeDraft({
                          monsoonHandCrankStick: e.target.value as MonsoonHandCrankStickId,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                    >
                      {MONSOON_HAND_CRANK_STICKS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                          {s.pricePerPcs > 0 ? ` (${formatRupiah(s.pricePerPcs)})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2 flex flex-col justify-end">
                    <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                      <input
                        type="checkbox"
                        checked={draft.monsoonIncludeHandCrankUnit}
                        onChange={(e) =>
                          onChangeDraft({ monsoonIncludeHandCrankUnit: e.target.checked })
                        }
                        className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                      />
                      <span className="text-xs">
                        <span className="font-semibold text-[#141921] block">
                          Hand Crank Control Unit
                        </span>
                        <span className="text-[#525B6B] tabular-nums">
                          +{formatRupiah(MONSOON_ADDONS.handCrankControlUnit)}/set (incl. bracket + idler)
                        </span>
                      </span>
                    </label>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                  <input
                    type="checkbox"
                    checked={draft.monsoonIncludeDicksonTrim}
                    onChange={(e) =>
                      onChangeDraft({ monsoonIncludeDicksonTrim: e.target.checked })
                    }
                    className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                  />
                  <span className="text-xs">
                    <span className="font-semibold text-[#141921] block">
                      Tambahan Lis Dickson + Ongkos Kerja
                    </span>
                    <span className="text-[#525B6B] tabular-nums">
                      +{formatRupiah(MONSOON_ADDONS.dicksonTrimPerM2Netto)}/m² (netto) dari luas PVC Clear
                    </span>
                  </span>
                </label>

                {/* Page 3: Komponen Wire / Kawat Sling Stainless */}
                {(() => {
                  const lineCount = getMonsoonWireLineCount(draft.widthCm, draft.monsoonMode);
                  const wireMeters = Math.round(lineCount * (draft.heightCm / 100) * draft.qty * 100) / 100;
                  const sikuQty = lineCount * 2 * draft.qty;
                  return (
                    <div className="p-3.5 rounded-lg bg-[#F7F8FA] border border-[#E2E5EC] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-semibold text-[#141921]">
                            Komponen Wire / Kawat Sling Outdoor (Hal. 3)
                          </h4>
                          <p className="text-[11px] text-[#525B6B]">
                            {draft.monsoonMode === 'grid'
                              ? 'Paket Roman sudah mencakup LW & Siku L standar — pilih hanya bila perlu upgrade/tambahan.'
                              : 'Penahan angin untuk Model Roller — dihitung otomatis dari tinggi & jumlah jalur wire.'}
                          </p>
                        </div>
                        <span className="text-[10.5px] font-mono font-medium text-[#1E5C53] bg-[#1E5C53]/10 px-2 py-0.5 rounded whitespace-nowrap">
                          {lineCount} jalur · {formatNumber(wireMeters, 1)} m¹
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="ms-wire"
                            className="block text-xs font-medium text-[#525B6B] mb-1"
                          >
                            Kawat Sling / Nylon String ({formatNumber(wireMeters, 1)} m¹)
                          </label>
                          <select
                            id="ms-wire"
                            value={draft.monsoonWireId}
                            onChange={(e) =>
                              onChangeDraft({ monsoonWireId: e.target.value as MonsoonWireId })
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                          >
                            {MONSOON_WIRES.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.label}
                                {w.pricePerMeter > 0 ? ` (${formatRupiah(w.pricePerMeter)}/m¹)` : ''}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="ms-anchor"
                            className="block text-xs font-medium text-[#525B6B] mb-1"
                          >
                            Angkur / Pengunci Wire ({lineCount * draft.qty} pcs)
                          </label>
                          <select
                            id="ms-anchor"
                            value={draft.monsoonAnchorId}
                            onChange={(e) =>
                              onChangeDraft({ monsoonAnchorId: e.target.value as MonsoonAnchorId })
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                          >
                            {MONSOON_ANCHORS.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.label}
                                {a.pricePerLine > 0 ? ` (${formatRupiah(a.pricePerLine)}/jalur)` : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer hover:border-[#CBD2DC]">
                          <input
                            type="checkbox"
                            checked={draft.monsoonIncludeSikuL}
                            onChange={(e) =>
                              onChangeDraft({ monsoonIncludeSikuL: e.target.checked })
                            }
                            className="mt-0.5 accent-[#1E5C53] w-3.5 h-3.5"
                          />
                          <span className="text-[11px] leading-snug">
                            <span className="font-semibold text-[#141921] block">
                              Siku &ldquo;L&rdquo; SS ({sikuQty} pcs)
                            </span>
                            <span className="text-[#525B6B] tabular-nums">
                              {formatRupiah(MONSOON_ADDONS.sikuLStainlessPerPcs)}/pcs
                            </span>
                          </span>
                        </label>

                        <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer hover:border-[#CBD2DC]">
                          <input
                            type="checkbox"
                            checked={draft.monsoonIncludeBracketIdler}
                            onChange={(e) =>
                              onChangeDraft({ monsoonIncludeBracketIdler: e.target.checked })
                            }
                            className="mt-0.5 accent-[#1E5C53] w-3.5 h-3.5"
                          />
                          <span className="text-[11px] leading-snug">
                            <span className="font-semibold text-[#141921] block">
                              Bracket &amp; Idler 65mm
                            </span>
                            <span className="text-[#525B6B] tabular-nums">
                              {formatRupiah(
                                MONSOON_ADDONS.mountBracketPerPcs +
                                  MONSOON_ADDONS.bracketIdlerPerPcs +
                                  MONSOON_ADDONS.idlerTube65PerPcs
                              )}
                              /set
                            </span>
                          </span>
                        </label>

                        <label className="flex items-start gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer hover:border-[#CBD2DC]">
                          <input
                            type="checkbox"
                            checked={draft.monsoonIncludeCarabiner}
                            onChange={(e) =>
                              onChangeDraft({ monsoonIncludeCarabiner: e.target.checked })
                            }
                            className="mt-0.5 accent-[#1E5C53] w-3.5 h-3.5"
                          />
                          <span className="text-[11px] leading-snug">
                            <span className="font-semibold text-[#141921] block">
                              Carabiner + Ring D
                            </span>
                            <span className="text-[#525B6B] tabular-nums">
                              {formatRupiah(
                                MONSOON_ADDONS.carabinerHookPerPcs + MONSOON_ADDONS.ringDPerPcs
                              )}
                              /psg ({lineCount * draft.qty})
                            </span>
                          </span>
                        </label>
                      </div>

                      <div>
                        <label
                          htmlFor="ms-bottom-guide"
                          className="block text-xs font-medium text-[#525B6B] mb-1"
                        >
                          Heavy Bottom / Stainless Pipe &amp; Side Guide
                        </label>
                        <select
                          id="ms-bottom-guide"
                          value={draft.monsoonBottomGuideId}
                          onChange={(e) =>
                            onChangeDraft({
                              monsoonBottomGuideId: e.target.value as MonsoonBottomGuideId,
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        >
                          {MONSOON_BOTTOM_GUIDES.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.label}
                              {g.note ? ` — ${g.note}` : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })()}

                {/* Monsoon Warnings */}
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
            ) : isPvcStripMode ? (
              <div className="space-y-4">
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Pilih Tipe PVC Strip Curtain (Pintu Ruang Pendingin)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onChangeDraft({ pvcStripModel: 'reguler' })}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        draft.pvcStripModel === 'reguler'
                          ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                          : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#141921]">
                          Reguler · 20 cm (2,5 mm)
                        </span>
                        {draft.pvcStripModel === 'reguler' && (
                          <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#525B6B] mt-0.5">
                        Head Rail &amp; Clasp SS 202 · sistem overlap
                      </p>
                      <div className="text-[11px] font-mono font-medium text-[#141921] tabular-nums mt-1.5">
                        {formatRupiah(
                          applyDiscount(
                            PVC_STRIP_PRICES.reguler.pvcClearPerMeterHeight,
                            settings.rollerClientDiscountPct
                          )
                        )}
                        /m tinggi ·{' '}
                        {computePvcStripCount(draft.widthCm, 'reguler', draft.pvcStripOverlap)} daun
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onChangeDraft({ pvcStripModel: 'magnetic' })}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        draft.pvcStripModel === 'magnetic'
                          ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                          : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#141921]">
                          Magnetic · 35 cm
                        </span>
                        {draft.pvcStripModel === 'magnetic' && (
                          <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#525B6B] mt-0.5">
                        Top Track SS &amp; Slat Hanger · rapat magnet tepi
                      </p>
                      <div className="text-[11px] font-mono font-medium text-[#141921] tabular-nums mt-1.5">
                        {formatRupiah(
                          applyDiscount(
                            PVC_STRIP_PRICES.magnetic.pvcMagneticPerMeterHeight,
                            settings.rollerClientDiscountPct
                          )
                        )}
                        /m tinggi · {computePvcStripCount(draft.widthCm, 'magnetic')} daun
                      </div>
                    </button>
                  </div>
                </div>

                {/* Overlap option (Reguler only) */}
                {draft.pvcStripModel === 'reguler' && (
                  <div>
                    <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                      Pola Overlap Antar Daun (Lebar Strip 20 cm)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {PVC_STRIP_OVERLAP_OPTIONS.map((opt) => {
                        const active = draft.pvcStripOverlap === opt.id;
                        const count = computePvcStripCount(draft.widthCm, 'reguler', opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeDraft({ pvcStripOverlap: opt.id })}
                            className={`p-2.5 rounded-lg border text-left transition-all ${
                              active
                                ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                                : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                            }`}
                          >
                            <div className="text-xs font-semibold text-[#141921]">{opt.label}</div>
                            <div className="text-[10px] text-[#525B6B] mt-0.5">{opt.note}</div>
                            <div className="text-[11px] font-mono font-medium text-[#1E5C53] tabular-nums mt-1">
                              {count} daun
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Live hardware calculation chip */}
                {(() => {
                  const wM = Math.max(0.2, (Number(draft.widthCm) || 120) / 100);
                  const hM = Math.max(0.5, (Number(draft.heightCm) || 210) / 100);
                  const qty = Math.max(1, Math.floor(Number(draft.qty) || 1));
                  const totalStrips = pvcStripCount * qty;
                  const totalLinearM = Math.round(totalStrips * hM * 100) / 100;
                  return (
                    <div className="p-3 rounded-lg bg-[#F0F7F6] border border-[#C6E2DE] text-xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#1E5C53]">
                          Perhitungan Daun &amp; Hardware Otomatis
                        </span>
                        <span className="font-mono font-semibold text-[#141921] tabular-nums">
                          {totalStrips} daun × {formatNumber(hM, 2)} m ={' '}
                          {formatNumber(totalLinearM, 2)} m¹
                        </span>
                      </div>
                      <p className="text-[11px] text-[#355A55]">
                        {draft.pvcStripModel === 'reguler'
                          ? `Termasuk Head Rail Stainless Steel 202 (${formatNumber(wM * qty, 2)} m) + Stainless Steel Clasp 202 (${totalStrips} pcs).`
                          : `Termasuk Top Track Stainless Steel (${formatNumber(wM * qty, 2)} m) + Slat Hanger Stainless Steel (${totalStrips} pcs).`}
                      </p>
                    </div>
                  );
                })()}

                {/* Optional hardware & assembly */}
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-[#525B6B]">
                    Komponen Tambahan &amp; Perakitan
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {draft.pvcStripModel === 'reguler' ? (
                      <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={draft.pvcStripIncludeCoverPlate}
                          onChange={(e) =>
                            onChangeDraft({ pvcStripIncludeCoverPlate: e.target.checked })
                          }
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                        />
                        <div className="text-xs">
                          <div className="font-semibold text-[#141921]">Cover Plate</div>
                          <div className="text-[11px] text-[#525B6B] font-mono tabular-nums">
                            +
                            {formatRupiah(
                              applyDiscount(
                                PVC_STRIP_PRICES.reguler.coverPlatePerMeterWidth,
                                settings.rollerClientDiscountPct
                              )
                            )}
                            /m lebar
                          </div>
                        </div>
                      </label>
                    ) : (
                      <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={draft.pvcStripIncludeBottomCover}
                          onChange={(e) =>
                            onChangeDraft({ pvcStripIncludeBottomCover: e.target.checked })
                          }
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                        />
                        <div className="text-xs">
                          <div className="font-semibold text-[#141921]">
                            Bottom Cover &ldquo;Welcome&rdquo;
                          </div>
                          <div className="text-[11px] text-[#525B6B] font-mono tabular-nums">
                            +
                            {formatRupiah(
                              applyDiscount(
                                PVC_STRIP_PRICES.magnetic.bottomCoverPerPcs,
                                settings.rollerClientDiscountPct
                              )
                            )}
                            /pcs
                          </div>
                        </div>
                      </label>
                    )}

                    <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer hover:bg-[#FAFBFC]">
                      <input
                        type="checkbox"
                        checked={draft.pvcStripIncludeAssembly}
                        onChange={(e) =>
                          onChangeDraft({ pvcStripIncludeAssembly: e.target.checked })
                        }
                        className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                      />
                      <div className="text-xs">
                        <div className="font-semibold text-[#141921]">Biaya Perakitan</div>
                        <div className="text-[11px] text-[#525B6B] font-mono tabular-nums">
                          +{formatRupiah(PVC_STRIP_PRICES.assemblyPerMeterWidthNetto)}/m lebar (netto)
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                {/* PVC Strip Warnings */}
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
            ) : isSkylightMode ? (
              <div className="space-y-4">
                {/* Model Picker: Flat vs Roman */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Model Skylight (SharpPoint Hal. 16 &amp; 17)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(
                      [
                        {
                          id: 'flat',
                          title: 'Skylight Flat (Hal. 16)',
                          desc: 'Kain tarik datar + sistem motorized · maks. 3,0×6,0 m (2,5×8,0 m)',
                        },
                        {
                          id: 'roman',
                          title: 'Skylight Roman (Hal. 17)',
                          desc: 'Lipatan lengkung Backing Bar SLR · maks. 3,0×13,0 m',
                        },
                      ] as { id: SkylightModel; title: string; desc: string }[]
                    ).map((opt) => {
                      const active = draft.skylightModel === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeDraft({ skylightModel: opt.id })}
                          className={`p-3 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                              : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#141921]">{opt.title}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <p className="text-[11px] text-[#525B6B] mt-0.5">{opt.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Matched System Tier Chip */}
                <div className="p-3 rounded-lg bg-[#F0F7F6] border border-[#C6E2DE] text-xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#1E5C53]">Tier System Only:</span>{' '}
                    <span className="text-[#141921]">
                      {skylightMatch.row.widthLabel} × {skylightMatch.col.label}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-[#141921] tabular-nums">
                    {formatRupiah(
                      applyDiscount(
                        skylightMatch.price ?? skylightMatch.row.prices.l6 ?? 0,
                        settings.rollerClientDiscountPct
                      )
                    )}
                    /set (-{settings.rollerClientDiscountPct}%)
                  </span>
                </div>

                {/* Fabric Picker (Non-Motorized discount) */}
                <div>
                  <label className="block text-xs font-medium text-[#525B6B] mb-1">
                    Pilihan Kain / Fabric Skylight (Diskon Non-Motorized -{settings.rollerClientDiscountPct}%)
                  </label>
                  <select
                    value={draft.skylightFabricId}
                    onChange={(e) => onChangeDraft({ skylightFabricId: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                  >
                    {SKYLIGHT_FABRICS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                        {f.pricePerM2 > 0
                          ? ` (${formatRupiah(
                              applyDiscount(f.pricePerM2, settings.rollerClientDiscountPct)
                            )}/m²)`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Roman Operation & Backing Bar */}
                {draft.skylightModel === 'roman' && (
                  <div className="p-3 rounded-lg border border-[#E2E5EC] bg-[#FAFBFC] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#141921]">
                        Pengoperasian &amp; Backing Bar Skylight Roman
                      </span>
                      <span className="text-[11px] font-mono text-[#1E5C53] font-semibold">
                        {skylightBackingCount} Backing Bar SLR
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'manual_spring', label: 'Manual Spring' },
                          { id: 'motorized', label: 'Motorized System' },
                        ] as { id: SkylightRomanOperation; label: string }[]
                      ).map((op) => (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => onChangeDraft({ skylightRomanOperation: op.id })}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                            draft.skylightRomanOperation === op.id
                              ? 'border-[#1E5C53] bg-[#1E5C53] text-white'
                              : 'border-[#D4D8E1] bg-white text-[#141921]'
                          }`}
                        >
                          {op.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center text-xs">
                      <div>
                        <label className="block text-[11px] text-[#525B6B] mb-1">
                          Jarak Backing Bar (60–100 cm)
                        </label>
                        <input
                          type="number"
                          min={60}
                          max={100}
                          step={5}
                          value={draft.skylightRomanBackingSpacingCm}
                          onChange={(e) =>
                            onChangeDraft({
                              skylightRomanBackingSpacingCm: Math.max(
                                60,
                                Math.min(100, Number(e.target.value) || 80)
                              ),
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-[#D4D8E1] rounded-md font-mono tabular-nums"
                        />
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer pt-4">
                        <input
                          type="checkbox"
                          checked={draft.skylightRomanIncludeHangers}
                          onChange={(e) =>
                            onChangeDraft({ skylightRomanIncludeHangers: e.target.checked })
                          }
                          className="accent-[#1E5C53] w-4 h-4"
                        />
                        <span className="text-[11px] text-[#141921]">
                          Sertakan Backing Bar &amp; Hanger SLR
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Motor & Controller (Motorized System — 20% discount) */}
                {(draft.skylightModel === 'flat' ||
                  draft.skylightRomanOperation === 'motorized') && (
                  <div className="p-3 rounded-lg border border-[#E2E5EC] bg-white space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#141921]">
                        Motor &amp; Controller (Motorized System)
                      </span>
                      <span className="text-[10px] font-medium text-[#1E5C53]">
                        Diskon -{settings.rollerMotorizedClientDiscountPct}%
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] text-[#525B6B] mb-1">
                          Motor Type
                        </label>
                        <select
                          value={draft.skylightMotorId}
                          onChange={(e) => onChangeDraft({ skylightMotorId: e.target.value })}
                          className="w-full px-2.5 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        >
                          {SKYLIGHT_MOTORS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.label}
                              {m.pricePerUnit > 0
                                ? ` (+${formatRupiah(
                                    applyDiscount(
                                      m.pricePerUnit,
                                      settings.rollerMotorizedClientDiscountPct
                                    )
                                  )})`
                                : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#525B6B] mb-1">
                          Controller / Remote
                        </label>
                        <select
                          value={draft.skylightControllerId}
                          onChange={(e) =>
                            onChangeDraft({ skylightControllerId: e.target.value })
                          }
                          className="w-full px-2.5 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        >
                          {SKYLIGHT_CONTROLLERS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                              {c.pricePerPcs > 0
                                ? ` (+${formatRupiah(
                                    applyDiscount(
                                      c.pricePerPcs,
                                      settings.rollerMotorizedClientDiscountPct
                                    )
                                  )})`
                                : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* System Components (Wire, Tube, Bottom Rail, Pulley/Brackets) */}
                <div className="space-y-2.5">
                  <span className="block text-xs font-medium text-[#525B6B]">
                    Komponen Tambahan Skylight (Diskon Non-Motorized -{settings.rollerClientDiscountPct}%)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={draft.skylightWireId}
                      onChange={(e) =>
                        onChangeDraft({ skylightWireId: e.target.value as SkylightWireId })
                      }
                      aria-label="Double Wire Skylight"
                      className="px-2.5 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                    >
                      {SKYLIGHT_WIRES.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.label}
                          {w.pricePerMeter > 0
                            ? ` (${formatRupiah(
                                applyDiscount(w.pricePerMeter, settings.rollerClientDiscountPct)
                              )}/m¹)`
                            : ''}
                        </option>
                      ))}
                    </select>
                    <select
                      value={draft.skylightTubeId}
                      onChange={(e) =>
                        onChangeDraft({ skylightTubeId: e.target.value as SkylightTubeId })
                      }
                      aria-label="Tube Skylight"
                      className="px-2.5 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                    >
                      {SKYLIGHT_TUBES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={draft.skylightBottomRailId}
                      onChange={(e) =>
                        onChangeDraft({
                          skylightBottomRailId: e.target.value as SkylightBottomRailId,
                        })
                      }
                      aria-label="Bottom Rail Skylight"
                      className="px-2.5 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                    >
                      {SKYLIGHT_BOTTOM_RAILS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                    {(
                      [
                        { key: 'skylightIncludePulley', label: 'Directional Pulley' },
                        { key: 'skylightIncludeSideBracket', label: 'Side Bracket (Motor)' },
                        { key: 'skylightIncludeSquareAxle', label: 'Square Axle (Idler)' },
                        { key: 'skylightIncludeBracketLengthen', label: 'Bracket Lengthen' },
                        { key: 'skylightIncludeSquareAxleLengthen', label: 'Axle Lengthen' },
                        { key: 'skylightIncludeBracketTube120', label: 'Bracket Tube 120mm' },
                      ] as const
                    ).map((item) => (
                      <label
                        key={item.key}
                        className="flex items-center gap-1.5 p-2 rounded-lg border border-[#E2E5EC] bg-white cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={draft[item.key]}
                          onChange={(e) =>
                            onChangeDraft({ [item.key]: e.target.checked } as Partial<CalculatorDraft>)
                          }
                          className="accent-[#1E5C53] w-3.5 h-3.5"
                        />
                        <span className="truncate">{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Installation Area (Jakarta / Bodetabek netto) */}
                <div>
                  <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                    Biaya Pemasangan Skylight (Netto — Hal. 16 &amp; 17)
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {(
                      [
                        { id: 'jakarta', label: `Jakarta (${formatRupiah(SKYLIGHT_COMPONENTS.installJakartaPerSetNetto)})` },
                        { id: 'bodetabek', label: `Bodetabek (${formatRupiah(SKYLIGHT_COMPONENTS.installBodetabekPerSetNetto)})` },
                        { id: 'none', label: 'Tanpa Pasang' },
                      ] as { id: SkylightInstallArea; label: string }[]
                    ).map((area) => (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => onChangeDraft({ skylightInstallArea: area.id })}
                        className={`px-2.5 py-2 rounded-lg border font-medium text-[11px] transition-colors ${
                          draft.skylightInstallArea === area.id
                            ? 'border-[#1E5C53] bg-[#1E5C53]/[0.06] text-[#1E5C53]'
                            : 'border-[#E2E5EC] bg-white text-[#525B6B]'
                        }`}
                      >
                        {area.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-[#64748B] mt-1">
                    Belum termasuk steger, konstruksi, sipil, dan instalasi listrik tambahan.
                  </p>
                </div>

                {/* Skylight Warnings */}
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
            ) : isJipprollMode ? (
              <div className="space-y-4 text-xs">
                {/* Model Picker: Jipproll 110 vs 120 */}
                <div>
                  <label className="block font-medium text-[#525B6B] mb-1.5">
                    Pilih Tipe Jipproll (Frame Keliling)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(['110', '120'] as JipprollModel[]).map((mId) => {
                      const sp = JIPPROLL_MODELS[mId];
                      const active = draft.jipprollModel === mId;
                      return (
                        <button
                          key={mId}
                          type="button"
                          onClick={() => onChangeDraft({ jipprollModel: mId })}
                          className={`p-3 rounded-lg border text-left transition-colors ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.06] text-[#141921]'
                              : 'border-[#E2E5EC] bg-white text-[#525B6B] hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="font-semibold text-sm text-[#141921]">
                            {sp.name}
                          </div>
                          <div className="text-[11px] font-mono text-[#1E5C53] mt-0.5 tabular-nums">
                            L×{formatRupiah(applyDiscount(sp.formulaWidthRate, settings.rollerClientDiscountPct))}/m + T×{formatRupiah(applyDiscount(sp.formulaHeightRate, settings.rollerClientDiscountPct))}/m
                          </div>
                          <div className="text-[10px] text-[#525B6B] mt-1">
                            Min {sp.minWidthCm / 100}×{sp.minHeightCm / 100} m ({sp.minVolM2} m²) · Maks {sp.maxWidthCm / 100}×{sp.maxHeightCm / 100} m
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fabric Only Selection (Roller Blinds Matrix + Duralex Jipproll) */}
                <div>
                  <label className="block font-medium text-[#525B6B] mb-1">
                    Kain / Fabric Only (Hal. Roller Blinds · Diskon {settings.rollerClientDiscountPct}%)
                  </label>
                  <select
                    value={draft.jipprollFabricRowId}
                    onChange={(e) => onChangeDraft({ jipprollFabricRowId: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                  >
                    {jipprollFabricOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                        {opt.pricePerM2 > 0
                          ? ` — ${formatRupiah(applyDiscount(opt.pricePerM2, settings.rollerClientDiscountPct))}/m²`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Operation Mode: Manual vs Motorized */}
                <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E2E5EC] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#141921]">Sistem Pengoperasian</span>
                    <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                      {(
                        [
                          { id: 'manual', label: 'Manual' },
                          { id: 'motorized', label: 'Motorized' },
                        ] as { id: JipprollOperation; label: string }[]
                      ).map((op) => (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => onChangeDraft({ jipprollOperation: op.id })}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                            draft.jipprollOperation === op.id
                              ? 'bg-white text-[#141921] shadow-xs'
                              : 'text-[#525B6B]'
                          }`}
                        >
                          {op.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {draft.jipprollOperation === 'manual' ? (
                    jipprollSpec.supportsManualStick ? (
                      <div>
                        <label className="block font-medium text-[#525B6B] mb-1">
                          Stick Manual (Diskon {settings.rollerClientDiscountPct}%)
                        </label>
                        <select
                          value={draft.jipprollStickId}
                          onChange={(e) =>
                            onChangeDraft({ jipprollStickId: e.target.value as JipprollStickId })
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        >
                          {JIPPROLL_STICKS.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                              {s.price > 0
                                ? ` — ${formatRupiah(applyDiscount(s.price, settings.rollerClientDiscountPct))}`
                                : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <p className="text-[11px] text-[#525B6B]">
                        Jipproll 120 tidak mencantumkan opsi stick manual di brosur Hal. 5.
                      </p>
                    )
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-medium text-[#525B6B] mb-1">
                          Motor ({`Diskon ${settings.rollerMotorizedClientDiscountPct}%`})
                        </label>
                        <select
                          value={draft.jipprollMotorId}
                          onChange={(e) => onChangeDraft({ jipprollMotorId: e.target.value })}
                          className="w-full px-2.5 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        >
                          {JIPPROLL_MOTORS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.label}
                              {m.pricePerUnit > 0
                                ? ` — ${formatRupiah(applyDiscount(m.pricePerUnit, settings.rollerMotorizedClientDiscountPct))}`
                                : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-medium text-[#525B6B] mb-1">
                          Remote / Controller ({`Diskon ${settings.rollerMotorizedClientDiscountPct}%`})
                        </label>
                        <select
                          value={draft.jipprollControllerId}
                          onChange={(e) => onChangeDraft({ jipprollControllerId: e.target.value })}
                          className="w-full px-2.5 py-2 text-xs bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        >
                          {JIPPROLL_CONTROLLERS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                              {c.pricePerPcs > 0
                                ? ` — ${formatRupiah(applyDiscount(c.pricePerPcs, settings.rollerMotorizedClientDiscountPct))}`
                                : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tube 78mm Upgrade */}
                <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FAFBFC] border border-[#E2E5EC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.jipprollIncludeTube78 || jipprollTube78Forced}
                    disabled={jipprollTube78Forced}
                    onChange={(e) => onChangeDraft({ jipprollIncludeTube78: e.target.checked })}
                    className="accent-[#1E5C53] w-4 h-4 mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-[#141921] flex flex-wrap items-center gap-1.5">
                      <span>Upgrade 78 mm Tube + Crown</span>
                      <span className="font-mono text-[#1E5C53]">
                        {formatRupiah(applyDiscount(JIPPROLL_TUBE_78_PER_METER, settings.rollerClientDiscountPct))}/m¹
                      </span>
                      {jipprollTube78Forced && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">
                          Wajib &gt; 4,5 m
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#525B6B] mt-0.5">
                      Wajib otomatis untuk Jipproll 110 dengan lebar di atas 450 cm (4,5 m). Non-Motorized diskon {settings.rollerClientDiscountPct}%.
                    </p>
                  </div>
                </label>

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
            ) : isHnhMode ? (
              <div className="space-y-4 text-xs">
                {/* Profile Picker */}
                <div>
                  <label className="block font-medium text-[#525B6B] mb-1.5">
                    Pilih Tipe Rel H&amp;H (Diskon Non-Motorized {settings.rollerClientDiscountPct}%)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {HNH_PROFILE_LIST.map((p) => {
                      const active = draft.hnhProfileId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onChangeDraft({ hnhProfileId: p.id })}
                          className={`p-2.5 rounded-lg border text-left transition-colors ${
                            active
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.06] text-[#141921]'
                              : 'border-[#E2E5EC] bg-white text-[#525B6B] hover:border-[#CBD2DC]'
                          }`}
                        >
                          <div className="font-semibold text-[#141921] flex items-center justify-between gap-1">
                            <span>{p.shortName}</span>
                            <span className="text-[10px] font-mono text-[#525B6B]">Hal. {p.page}</span>
                          </div>
                          <div className="font-mono text-[11px] font-semibold text-[#1E5C53] mt-0.5 tabular-nums">
                            {formatRupiah(applyDiscount(p.pricePerMeter, settings.rollerClientDiscountPct))}/m&apos;
                          </div>
                          <div className="text-[10px] text-[#525B6B]">
                            {p.dimensions} · {p.hasBearing ? 'Bearing + PVC' : p.hasSilentStrip ? 'Silent PVC' : 'Standard'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Shape & Side Return Length */}
                <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E2E5EC] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#141921]">Bentuk Denah Rel</span>
                    <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                      {HNH_SHAPES.map((sh) => (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() =>
                            onChangeDraft({
                              hnhShape: sh.id,
                              hnhCurvedQty: sh.defaultCurvedQty,
                              hnhCurvedRailId: sh.defaultCurvedQty > 0 ? (draft.hnhCurvedRailId === 'none' ? 'r45' : draft.hnhCurvedRailId) : 'none',
                              hnhPipeQty: getRecommendedHnhPipeCount(
                                (draft.widthCm + draft.hnhSideDepthCm * (sh.id === 'u_type' ? 2 : sh.id === 'l_type' ? 1 : 0)) / 100,
                                sh.id
                              ),
                            })
                          }
                          className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                            draft.hnhShape === sh.id
                              ? 'bg-white text-[#141921] shadow-xs'
                              : 'text-[#525B6B]'
                          }`}
                        >
                          {sh.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {draft.hnhShape !== 'straight' && (
                      <div>
                        <label className="block font-medium text-[#525B6B] mb-1">
                          Panjang Sisi Belokan ({draft.hnhShape === 'u_type' ? '×2 sisi' : '×1 sisi'}) — cm
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={600}
                          value={draft.hnhSideDepthCm}
                          onChange={(e) => onChangeDraft({ hnhSideDepthCm: Number(e.target.value) })}
                          className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-white border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        />
                      </div>
                    )}
                    <div className="flex items-end">
                      <div className="text-[11px] text-[#334155] bg-white border border-[#E2E5EC] rounded-lg px-3 py-2 w-full">
                        Total Rel Dihitung:{' '}
                        <strong className="font-mono text-[#1E5C53]">
                          {formatNumber(hnhTotalTrackM, 2)} m&apos;
                        </strong>{' '}
                        <span className="text-[#525B6B]">(min. 100 cm)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Curved Rail, Connecting Pipe & Custom Bending */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-[#525B6B] mb-1">
                      Curved Rail (Sudut Lengkung)
                    </label>
                    <div className="flex gap-1.5">
                      <select
                        value={draft.hnhCurvedRailId}
                        onChange={(e) =>
                          onChangeDraft({ hnhCurvedRailId: e.target.value as HnhCurvedRailId })
                        }
                        className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                      >
                        {getHnhCurvedRailOptions(draft.hnhProfileId).map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                            {opt.price > 0
                              ? ` (${formatRupiah(applyDiscount(opt.price, settings.rollerClientDiscountPct))})`
                              : ''}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={draft.hnhCurvedQty}
                        onChange={(e) => onChangeDraft({ hnhCurvedQty: Number(e.target.value) })}
                        className="w-14 px-2 py-2 text-xs font-mono text-center bg-white border border-[#D4D8E1] rounded-lg"
                        aria-label="Jumlah curved rail"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-[#525B6B] mb-1">
                      Connecting Pipe (Tiang Gantung)
                    </label>
                    <div className="flex gap-1.5">
                      <select
                        value={draft.hnhPipeId}
                        onChange={(e) =>
                          onChangeDraft({ hnhPipeId: e.target.value as HnhPipeId })
                        }
                        className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                      >
                        {getHnhPipeOptions(draft.hnhProfileId).map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                            {opt.price > 0
                              ? ` (${formatRupiah(applyDiscount(opt.price, settings.rollerClientDiscountPct))})`
                              : ''}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={draft.hnhPipeQty}
                        onChange={(e) => onChangeDraft({ hnhPipeQty: Number(e.target.value) })}
                        className="w-14 px-2 py-2 text-xs font-mono text-center bg-white border border-[#D4D8E1] rounded-lg"
                        aria-label="Jumlah connecting pipe"
                      />
                    </div>
                  </div>
                </div>

                {/* Extra Hardware Checkboxes */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { key: 'hnhIncludeWallU', label: 'Wall "U" Bracket' },
                    { key: 'hnhIncludeCurvedConnector', label: 'Curved Connector' },
                    { key: 'hnhIncludeMasterCarrier', label: 'Master Carrier' },
                    { key: 'hnhIncludeGCarrier', label: 'G Carrier' },
                    { key: 'hnhIncludeJointInside', label: 'Joint Inside' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2 p-2 rounded-lg bg-[#FAFBFC] border border-[#E2E5EC] cursor-pointer text-[11px]"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(draft[item.key as keyof CalculatorDraft])}
                        onChange={(e) =>
                          onChangeDraft({ [item.key]: e.target.checked } as Partial<CalculatorDraft>)
                        }
                        className="accent-[#1E5C53] w-3.5 h-3.5 shrink-0"
                      />
                      <span className="truncate">{item.label}</span>
                    </label>
                  ))}
                  <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#FAFBFC] border border-[#E2E5EC] text-[11px]">
                    <span className="truncate flex-1">Lengkung 90°</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={draft.hnhSeamlessBendQty}
                      onChange={(e) => onChangeDraft({ hnhSeamlessBendQty: Number(e.target.value) })}
                      className="w-10 px-1 py-0.5 font-mono text-center bg-white border border-[#D4D8E1] rounded"
                      aria-label="Jumlah titik lengkung 90 derajat tanpa sambungan"
                    />
                  </div>
                </div>

                {/* Fabric Mode (Ekonomis: Kain Gorden Rumah vs Kain RS vs Rel Saja) */}
                <div className="p-3 rounded-lg bg-[#F0F7F6] border border-[#C6E2DE] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#141921]">Pilihan Kain Gorden Sekat</span>
                    <div className="flex items-center gap-1 p-0.5 bg-white/80 rounded-md border border-[#C6E2DE]">
                      {(
                        [
                          { id: 'home_curtain', label: 'Ekonomis (Gorden Rumah)' },
                          { id: 'hospital_custom', label: 'Kain RS / Jaring' },
                          { id: 'none', label: 'Rel Saja' },
                        ] as { id: HnhFabricMode; label: string }[]
                      ).map((fm) => (
                        <button
                          key={fm.id}
                          type="button"
                          onClick={() => onChangeDraft({ hnhFabricMode: fm.id })}
                          className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                            draft.hnhFabricMode === fm.id
                              ? 'bg-[#1E5C53] text-white'
                              : 'text-[#234E49] hover:text-[#141921]'
                          }`}
                        >
                          {fm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {draft.hnhFabricMode === 'home_curtain' && (
                    <div className="space-y-2.5">
                      <p className="text-[11px] text-[#234E49]">
                        Versi ekonomis menggunakan kain gorden rumah dari <strong>Katalog Umum</strong>.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-medium text-[#234E49] mb-1">
                            Pilih Kain Katalog Umum
                          </label>
                          <select
                            value={hnhHomeProduct?.id || ""}
                            onChange={(e) => onChangeDraft({ hnhHomeCatalogId: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#C6E2DE] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                          >
                            {hnhHomeCatalogList.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name} — {formatRupiah(c.sellPrice)}/m
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium text-[#234E49] mb-1">
                            Rasio Lipit
                          </label>
                          <select
                            value={draft.hnhPleatRatio}
                            onChange={(e) => onChangeDraft({ hnhPleatRatio: Number(e.target.value) })}
                            className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-[#C6E2DE] rounded-lg"
                          >
                            <option value={1.5}>1,5× (Flat)</option>
                            <option value={1.8}>1,8× (Standar)</option>
                            <option value={2.0}>2,0× (Penuh)</option>
                          </select>
                        </div>
                      </div>
                      <label className="flex items-center gap-2 text-[11px] text-[#234E49] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.hnhIncludeSewing}
                          onChange={(e) => onChangeDraft({ hnhIncludeSewing: e.target.checked })}
                          className="accent-[#1E5C53] w-3.5 h-3.5"
                        />
                        <span>Termasuk Ongkos Jahit ({formatRupiah(settings.sewingSellPerMeter)}/m)</span>
                      </label>
                    </div>
                  )}

                  {draft.hnhFabricMode === 'hospital_custom' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-medium text-[#234E49] mb-1">
                          Harga Kain RS / Anti-Bakteri (Rp / meter)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={5000}
                          value={draft.hnhCustomFabricPricePerM}
                          onChange={(e) =>
                            onChangeDraft({ hnhCustomFabricPricePerM: Number(e.target.value) })
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#C6E2DE] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-[#234E49] mb-1">
                          Rasio Lipit
                        </label>
                        <select
                          value={draft.hnhPleatRatio}
                          onChange={(e) => onChangeDraft({ hnhPleatRatio: Number(e.target.value) })}
                          className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-[#C6E2DE] rounded-lg"
                        >
                          <option value={1.3}>1,3× (Hemat)</option>
                          <option value={1.5}>1,5× (Standar RS)</option>
                          <option value={1.8}>1,8× (Rapat)</option>
                        </select>
                      </div>
                      <label className="sm:col-span-3 flex items-center gap-2 text-[11px] text-[#234E49] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.hnhIncludeSewing}
                          onChange={(e) => onChangeDraft({ hnhIncludeSewing: e.target.checked })}
                          className="accent-[#1E5C53] w-3.5 h-3.5"
                        />
                        <span>Termasuk Ongkos Jahit ({formatRupiah(settings.sewingSellPerMeter)}/m)</span>
                      </label>
                    </div>
                  )}
                </div>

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
            ) : isAwningMode ? (
              <div className="space-y-4">
                {/* Matched Tier Summary */}
                <div className="p-3.5 rounded-lg bg-[#F7FAF9] border border-[#CBE0DC] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold text-[#141921]">
                      Tier Matriks Awning (Hal. 38)
                    </div>
                    <div className="text-[#525B6B] mt-0.5 tabular-nums">
                      Lebar {awningMatch.row.widthLabel} × Proyeksi {awningMatch.col.label}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-[#525B6B]">
                      Harga Jual (-{settings.rollerClientDiscountPct}%)
                    </div>
                    <div className="font-mono font-semibold text-[#1E5C53] tabular-nums">
                      {formatRupiah(
                        applyDiscount(awningMatch.price, settings.rollerClientDiscountPct)
                      )}{' '}
                      / set
                    </div>
                  </div>
                </div>

                {/* Operation Mode: Manual vs Motorized */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#141921]">
                    Sistem Pengoperasian
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      {
                        id: 'manual' as AwningOperation,
                        title: 'Manual (Hand Crank)',
                        sub: 'Standar bawaan set',
                      },
                      {
                        id: 'motorized' as AwningOperation,
                        title: 'Motorized System',
                        sub: `Diskon -${settings.rollerMotorizedClientDiscountPct}%`,
                      },
                    ].map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => onChangeDraft({ awningOperation: op.id })}
                        className={`p-3 rounded-lg border text-left transition-colors ${
                          draft.awningOperation === op.id
                            ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05]'
                            : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#141921]">{op.title}</div>
                        <div className="text-[11px] text-[#525B6B] mt-0.5">{op.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Motor Package Selector */}
                {draft.awningOperation === 'motorized' && (
                  <div>
                    <label
                      htmlFor="awning-motor-select"
                      className="block text-xs font-medium text-[#525B6B] mb-1.5"
                    >
                      Pilih Paket Motor (5 Pilihan — Diskon {settings.rollerMotorizedClientDiscountPct}%)
                    </label>
                    <select
                      id="awning-motor-select"
                      value={draft.awningMotorId}
                      onChange={(e) => onChangeDraft({ awningMotorId: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                    >
                      {AWNING_MOTOR_PACKAGES.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.title} —{' '}
                          {formatRupiah(
                            applyDiscount(
                              pkg.pricePerSet,
                              settings.rollerMotorizedClientDiscountPct
                            )
                          )}
                          /set
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Cover Box / Flassing & Bracket Options */}
                <div className="space-y-2.5 pt-2 border-t border-[#E2E5EC]">
                  <div className="text-xs font-semibold text-[#141921]">
                    Cover Box &amp; Komponen Tambahan (Diskon -{settings.rollerClientDiscountPct}%)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-[#FAFBFC] cursor-pointer text-xs">
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={draft.awningIncludeBoxCover}
                          onChange={(e) =>
                            onChangeDraft({ awningIncludeBoxCover: e.target.checked })
                          }
                          className="accent-[#1E5C53] w-4 h-4"
                        />
                        <span className="font-medium text-[#141921]">
                          Flassing / Cover Box
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-[#525B6B]">
                        {formatRupiah(
                          applyDiscount(
                            AWNING_COMPONENTS.flassingCoverBoxPerMeter,
                            settings.rollerClientDiscountPct
                          )
                        )}
                        /m¹
                      </span>
                    </label>

                    <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#E2E5EC] bg-[#FAFBFC] cursor-pointer text-xs">
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={draft.awningIncludeEndCap}
                          onChange={(e) =>
                            onChangeDraft({ awningIncludeEndCap: e.target.checked })
                          }
                          className="accent-[#1E5C53] w-4 h-4"
                        />
                        <span className="font-medium text-[#141921]">
                          End Cap Box Cover (2 pcs)
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-[#525B6B]">
                        {formatRupiah(
                          applyDiscount(
                            AWNING_COMPONENTS.endCapBoxCoverPerPcs * 2,
                            settings.rollerClientDiscountPct
                          )
                        )}
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div>
                      <label className="block text-[11px] text-[#525B6B] mb-1">
                        Bracket Box (pcs)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={draft.awningBracketBoxQty}
                        onChange={(e) =>
                          onChangeDraft({
                            awningBracketBoxQty: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full px-2.5 py-1.5 font-mono bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#525B6B] mb-1">
                        Central Wheel (pcs)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={draft.awningCentralWheelQty}
                        onChange={(e) =>
                          onChangeDraft({
                            awningCentralWheelQty: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full px-2.5 py-1.5 font-mono bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2 grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[11px] text-[#525B6B] mb-1">
                          Bracket Ceiling
                        </label>
                        <select
                          value={draft.awningBracketCeilingId}
                          onChange={(e) =>
                            onChangeDraft({
                              awningBracketCeilingId: e.target.value as AwningBracketCeilingId,
                            })
                          }
                          className="w-full px-2 py-1.5 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        >
                          {AWNING_CEILING_BRACKETS.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#525B6B] mb-1">Qty</label>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={draft.awningBracketCeilingQty}
                          onChange={(e) =>
                            onChangeDraft({
                              awningBracketCeilingQty: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-2 py-1.5 font-mono bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Extra Arms */}
                  <div className="grid grid-cols-3 gap-2.5 text-xs">
                    <div className="col-span-2">
                      <label className="block text-[11px] text-[#525B6B] mb-1">
                        Extra Folding Arm (sepasang)
                      </label>
                      <select
                        value={draft.awningExtraArmId}
                        onChange={(e) => {
                          const nextArm = e.target.value as AwningArmId;
                          onChangeDraft({
                            awningExtraArmId: nextArm,
                            awningExtraArmQty:
                              nextArm !== 'none' && draft.awningExtraArmQty === 0
                                ? 1
                                : draft.awningExtraArmQty,
                          });
                        }}
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                      >
                        {AWNING_ARMS.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.label}
                            {a.pricePerPair > 0
                              ? ` — ${formatRupiah(
                                  applyDiscount(
                                    a.pricePerPair,
                                    settings.rollerClientDiscountPct
                                  )
                                )}`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#525B6B] mb-1">
                        Jml Pasang
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={draft.awningExtraArmQty}
                        onChange={(e) =>
                          onChangeDraft({
                            awningExtraArmQty: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full px-2.5 py-1.5 font-mono bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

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
            ) : isKanopiMode ? (
              <div className="space-y-4">
                {/* Jenis Kanopi: Lipat (Hal. 36) vs Permanen (Hal. 37) */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: 'lipat' as KanopiKind,
                      title: 'Kanopi Lipat (Hal. 36)',
                      sub: 'Matriks set · Bisa dilipat',
                    },
                    {
                      id: 'permanen' as KanopiKind,
                      title: 'Kanopi Permanen (Hal. 37)',
                      sub: '6 model · Hitung per m²',
                    },
                  ].map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => onChangeDraft({ kanopiKind: k.id })}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        draft.kanopiKind === k.id
                          ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05]'
                          : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#141921]">{k.title}</div>
                      <div className="text-[11px] text-[#525B6B] mt-0.5">{k.sub}</div>
                    </button>
                  ))}
                </div>

                {draft.kanopiKind === 'lipat' ? (
                  <>
                    {/* Model Kanopi Lipat */}
                    <div className="grid grid-cols-2 gap-2">
                      {KANOPI_LIPAT_MODELS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onChangeDraft({ kanopiLipatModel: m.id })}
                          className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                            draft.kanopiLipatModel === m.id
                              ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05] text-[#1E5C53] font-semibold'
                              : 'border-[#E2E5EC] bg-white text-[#525B6B]'
                          }`}
                        >
                          {m.name}
                        </button>
                      ))}
                    </div>

                    {/* Matched Tier Summary */}
                    <div className="p-3.5 rounded-lg bg-[#F7FAF9] border border-[#CBE0DC] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-semibold text-[#141921]">
                          Tier Matriks Kanopi Lipat (Hal. 36)
                        </div>
                        <div className="text-[#525B6B] mt-0.5 tabular-nums">
                          Lebar {kanopiLipatMatch.row.widthLabel} × Depan {kanopiLipatMatch.col.label}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-[#525B6B]">
                          Harga Jual (-{settings.rollerClientDiscountPct}%)
                        </div>
                        <div className="font-mono font-semibold text-[#1E5C53] tabular-nums">
                          {formatRupiah(
                            applyDiscount(kanopiLipatMatch.price, settings.rollerClientDiscountPct)
                          )}{' '}
                          / set
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Kanopi Permanen Controls */
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#525B6B] mb-1.5">
                        Model Kanopi Permanen (6 Pilihan)
                      </label>
                      <select
                        value={draft.kanopiPermanenModel}
                        onChange={(e) =>
                          onChangeDraft({
                            kanopiPermanenModel: Number(e.target.value) as KanopiPermanenModel,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                      >
                        {KANOPI_PERMANEN_MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} — Rumus {m.formulaLabel}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#525B6B] mb-1.5">
                        Material Rangka (Diskon -{settings.rollerClientDiscountPct}%)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {KANOPI_FRAME_MATERIALS.map((fm) => (
                          <button
                            key={fm.id}
                            type="button"
                            onClick={() => onChangeDraft({ kanopiFrameMaterial: fm.id })}
                            className={`p-2.5 rounded-lg border text-left transition-colors ${
                              draft.kanopiFrameMaterial === fm.id
                                ? 'border-[#1E5C53] bg-[#1E5C53]/[0.05]'
                                : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                            }`}
                          >
                            <div className="text-xs font-semibold text-[#141921]">
                              {fm.shortLabel}
                            </div>
                            <div className="text-[10px] text-[#525B6B]">{fm.spec}</div>
                            <div className="font-mono text-[11px] font-semibold text-[#1E5C53] mt-1 tabular-nums">
                              {formatRupiah(
                                applyDiscount(
                                  kanopiPermanenModel.pricesPerM2[fm.id],
                                  settings.rollerClientDiscountPct
                                )
                              )}
                              /m²
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[11px] text-[#525B6B] mb-1">
                          {kanopiPermanenModel.formulaType === 'standard'
                            ? 'Tinggi Sisi — A (cm)'
                            : 'Tinggi Busur — 1 (cm)'}
                        </label>
                        <input
                          type="number"
                          min={20}
                          max={600}
                          value={draft.kanopiSideHeightCm || ''}
                          onChange={(e) =>
                            onChangeDraft({
                              kanopiSideHeightCm: Math.max(10, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-3 py-2 font-mono bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#525B6B] mb-1">
                          {kanopiPermanenModel.formulaType === 'standard'
                            ? 'Miring / Kedepan — B (cm)'
                            : 'Panjang Atas / Bentang — 2 (cm)'}
                        </label>
                        <input
                          type="number"
                          min={20}
                          max={800}
                          value={draft.kanopiSlopeDepthCm || ''}
                          onChange={(e) =>
                            onChangeDraft({
                              kanopiSlopeDepthCm: Math.max(10, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-3 py-2 font-mono bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#F7FAF9] border border-[#CBE0DC] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-semibold text-[#141921]">
                          Volume {kanopiPermanenModel.formulaLabel}
                        </div>
                        <div className="text-[11px] text-[#525B6B]">
                          Hitung aktual: {formatNumber(kanopiPermanenVol.rawVolumeM2, 2)} m² · Min. order 6,00 m²
                        </div>
                      </div>
                      <div className="font-mono font-semibold text-[#1E5C53] tabular-nums">
                        {formatNumber(kanopiPermanenVol.billedVolumeM2, 2)} m² / unit
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-[11px] text-[#525B6B]">
                  Bahan: <strong className="text-[#141921]">{KANOPI_COMMON.fabricNote}</strong>
                </div>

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
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {catalog.map((item) => {
                    const active = item.id === selectedProduct.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onChangeDraft({ productId: item.id, customFabricColor: null })
                        }
                        className={`flex items-center gap-3 p-2 rounded-lg border text-left transition-all ${
                          active
                            ? 'border-[#1E5C53] bg-[#1E5C53]/[0.04]'
                            : 'border-[#E2E5EC] bg-white hover:border-[#CBD2DC]'
                        }`}
                      >
                        <CatalogSwatch item={item} className="w-12 h-12 rounded shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-[#141921] truncate">
                              {item.name}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />}
                          </div>
                          <div className="text-[11px] text-[#525B6B] truncate">
                            {CATEGORY_LABELS[item.category]} · {item.opacityLevel}
                          </div>
                          <div className="text-[11px] font-mono font-medium text-[#141921] tabular-nums mt-0.5">
                            {formatRupiah(item.sellPrice)}/{item.unit === 'm2' ? 'm²' : 'm'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Curtain-specific controls */}
                {isCurtain ? (
                  <div className="pt-3 border-t border-[#E2E5EC] space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                          Rasio Lipatan / Gelombang
                        </span>
                        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EEF0F4] rounded-lg">
                          {[1.5, 2.0, 2.5].map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => onChangeDraft({ pleatRatio: r })}
                              className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors ${
                                draft.pleatRatio === r
                                  ? 'bg-white text-[#141921] shadow-xs'
                                  : 'text-[#525B6B] hover:text-[#141921]'
                              }`}
                            >
                              {r.toFixed(1)}×
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                          Model Jahitan
                        </span>
                        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EEF0F4] rounded-lg">
                          {(
                            [
                              { id: 'smokering', label: 'Ring' },
                              { id: 'lipit', label: 'Lipit' },
                              { id: 'ripple', label: 'Ripple' },
                            ] as { id: CurtainStyle; label: string }[]
                          ).map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => onChangeDraft({ curtainStyle: st.id })}
                              className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                                draft.curtainStyle === st.id
                                  ? 'bg-white text-[#141921] shadow-xs'
                                  : 'text-[#525B6B] hover:text-[#141921]'
                              }`}
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={draft.includeRail}
                          onChange={(e) => onChangeDraft({ includeRail: e.target.checked })}
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                        />
                        <span className="text-xs">
                          <span className="font-semibold text-[#141921] block">Termasuk Rel Gorden</span>
                          <span className="text-[#525B6B]">Tambah biaya batang/rel & bracket</span>
                        </span>
                      </label>

                      {selectedProduct.category === 'gorden' && sheerProducts.length > 0 && (
                        <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                          <input
                            type="checkbox"
                            checked={draft.includeSheer}
                            onChange={(e) => onChangeDraft({ includeSheer: e.target.checked })}
                            className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                          />
                          <span className="text-xs">
                            <span className="font-semibold text-[#141921] block">Lapis Vitrase (Sheer)</span>
                            <span className="text-[#525B6B]">Tambahkan kain tipis & rel dalam</span>
                          </span>
                        </label>
                      )}

                      <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.includeHook)}
                          onChange={(e) => onChangeDraft({ includeHook: e.target.checked })}
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                        />
                        <span className="text-xs">
                          <span className="font-semibold text-[#141921] block">Hook Gorden</span>
                          <span className="text-[#525B6B] tabular-nums">
                            Cantolan tali ({formatRupiah(settings.hookSellPerPair)}/psg)
                          </span>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.includeTassel)}
                          onChange={(e) => onChangeDraft({ includeTassel: e.target.checked })}
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                        />
                        <span className="text-xs">
                          <span className="font-semibold text-[#141921] block">Tassel (Tali Ikat)</span>
                          <span className="text-[#525B6B] tabular-nums">
                            Tali rumbai gorden ({formatRupiah(settings.tasselSellPerPair)}/psg)
                          </span>
                        </span>
                      </label>
                    </div>

                    <p className="text-[11px] text-[#525B6B]">
                      Perhitungan kain sudah termasuk tambahan kampuh/lipatan ±30 cm (lebar &amp; tinggi).
                    </p>

                    {draft.includeRail && (
                      <div>
                        <label htmlFor="rail-type" className="block text-xs font-medium text-[#525B6B] mb-1.5">
                          Jenis Rel
                        </label>
                        <select
                          id="rail-type"
                          value={draft.railType}
                          onChange={(e) => onChangeDraft({ railType: e.target.value as RailType })}
                          className="w-full px-3 py-2 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                        >
                          {(Object.keys(settings.railPrices) as RailType[]).map((key) => (
                            <option key={key} value={key}>
                              {settings.railPrices[key].label} ({formatRupiah(settings.railPrices[key].sellPerMeter)}/m)
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {selectedProduct.category === 'gorden' &&
                      draft.includeSheer &&
                      sheerProducts.length > 0 && (
                        <div>
                          <label htmlFor="sheer-select" className="block text-xs font-medium text-[#525B6B] mb-1.5">
                            Pilihan Kain Vitrase
                          </label>
                          <select
                            id="sheer-select"
                            value={selectedSheer?.id || ''}
                            onChange={(e) => onChangeDraft({ sheerProductId: e.target.value })}
                            className="w-full px-3 py-2 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                          >
                            {sheerProducts.map((sh) => (
                              <option key={sh.id} value={sh.id}>
                                {sh.name} ({formatRupiah(sh.sellPrice)}/m)
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                  </div>
                ) : (
                  isBoxAllowed && (
                    <div className="pt-3 border-t border-[#E2E5EC]">
                      <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E5EC] cursor-pointer hover:bg-[#FAFBFC]">
                        <input
                          type="checkbox"
                          checked={draft.includeBoxCover}
                          onChange={(e) => onChangeDraft({ includeBoxCover: e.target.checked })}
                          className="mt-0.5 accent-[#1E5C53] w-4 h-4"
                        />
                        <span className="text-xs">
                          <span className="font-semibold text-[#141921] block">
                            Tambah Cover Box / Cassette Aluminium
                          </span>
                          <span className="text-[#525B6B] tabular-nums">
                            +{formatRupiah(settings.boxCoverPricePerMeter)}/m lebar (tampilan lebih rapi)
                          </span>
                        </span>
                      </label>
                    </div>
                  )
                )}
              </>
            )}
    </>
  );
}
