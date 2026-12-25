import { Plus, Save } from "lucide-react";
import {
  CalculationResult,
  ProjectOrder,
  RollerMatrixRow,
  VerticalMatrixRow,
  ZebraMatrixRow,
} from "../../types/gorden";
import { ZebraFamilySpec } from "../../data/zebraMatrix";
import { formatNumber, formatRupiah } from "../../utils/calculator";
import { JipprollModelSpec } from "../../data/jipprollMatrix";
import { CalculatorDraft } from "./types";

export interface SummaryCardProps {
  draft: CalculatorDraft;
  calc: CalculationResult;
  activeProject: ProjectOrder | undefined;
  showCostMargin: boolean;
  isCurtain: boolean;
  isRollerMode: boolean;
  isRollerOutdoorMode: boolean;
  isVerticalMode: boolean;
  isVenetianMode: boolean;
  isWoodenMode: boolean;
  isZebraMode: boolean;
  isMonsoonMode: boolean;
  isPvcStripMode: boolean;
  isSkylightMode: boolean;
  isJipprollMode: boolean;
  isHnhMode: boolean;
  isAwningMode: boolean;
  isKanopiMode: boolean;
  selectedRollerRow: RollerMatrixRow;
  selectedVerticalRow: VerticalMatrixRow;
  selectedZebraFamily: ZebraFamilySpec;
  selectedZebraRow: ZebraMatrixRow;
  jipprollSpec: JipprollModelSpec;
  onSaveToProject: () => void;
}

export function SummaryCard({
  draft,
  calc,
  activeProject,
  showCostMargin,
  isCurtain,
  isRollerMode,
  isRollerOutdoorMode,
  isVerticalMode,
  isVenetianMode,
  isWoodenMode,
  isZebraMode,
  isMonsoonMode,
  isPvcStripMode,
  isSkylightMode,
  isJipprollMode,
  isHnhMode,
  isAwningMode,
  isKanopiMode,
  selectedRollerRow,
  selectedVerticalRow,
  selectedZebraFamily,
  selectedZebraRow,
  jipprollSpec,
  onSaveToProject: handleSaveToProject,
}: SummaryCardProps) {
  return (
          <section className="bg-white border border-[#E2E5EC] rounded-lg overflow-hidden">
            <div className="p-4 sm:p-5 bg-[#141921] text-white">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Estimasi Harga Jendela</span>
                <span className="font-mono tabular-nums">
                  {draft.widthCm} × {draft.heightCm} cm · {draft.qty} unit
                </span>
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums mt-1 tracking-tight">
                {formatRupiah(calc.totalSell)}
              </div>
              <p className="text-xs text-slate-300 mt-1.5">{calc.breakdownText}</p>
            </div>

            <div className="p-4 sm:p-5 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#525B6B]">
                  {isCurtain
                    ? 'Kain Utama'
                    : isRollerMode
                    ? 'Roller Blinds'
                    : isRollerOutdoorMode
                    ? 'Roller Blinds Outdoor'
                    : isVerticalMode
                    ? 'Vertical Blinds'
                    : isVenetianMode
                    ? 'Venetian Blinds'
                    : isWoodenMode
                    ? 'Wooden Blinds (WPS)'
                    : isZebraMode
                    ? selectedZebraFamily.name
                    : isMonsoonMode
                    ? 'Monsoon Blinds'
                    : isPvcStripMode
                    ? 'PVC Strip Curtain'
                    : isSkylightMode
                    ? `Skylight ${draft.skylightModel === 'roman' ? 'Roman' : 'Flat'}`
                    : isJipprollMode
                    ? jipprollSpec.name
                    : isHnhMode
                    ? draft.hnhFabricMode === 'none'
                      ? 'Kain (Rel Saja)'
                      : draft.hnhFabricMode === 'home_curtain'
                      ? 'Kain Gorden Rumah'
                      : 'Kain RS / Jaring'
                    : isAwningMode
                    ? 'Awning Retractable'
                    : isKanopiMode
                    ? draft.kanopiKind === 'lipat'
                      ? 'Kanopi Lipat'
                      : 'Kanopi Permanen'
                    : 'Material Blinds'}{' '}
                  ({formatNumber(calc.billingQty, isCurtain || isHnhMode ? 1 : (isMonsoonMode && draft.monsoonMode === 'grid') || isSkylightMode || isJipprollMode || isAwningMode || (isKanopiMode && draft.kanopiKind === 'lipat') ? 0 : 2)}{' '}
                  {isCurtain
                    ? 'm'
                    : isPvcStripMode || isHnhMode
                    ? 'm¹'
                    : (isMonsoonMode && draft.monsoonMode === 'grid') || isSkylightMode || isJipprollMode || isAwningMode || (isKanopiMode && draft.kanopiKind === 'lipat')
                    ? 'set'
                    : isRollerMode &&
                      selectedRollerRow.isSystemOnly &&
                      draft.rollerSystemId === 'fabric_only'
                    ? 'mT'
                    : isRollerMode && selectedRollerRow.isSystemOnly
                    ? 'mL'
                    : isVerticalMode && selectedVerticalRow.isSystemOnly
                    ? 'mL'
                    : isVerticalMode && draft.verticalSystemId === 'fabric_only'
                    ? 'mT'
                    : isZebraMode && selectedZebraRow.isSystemOnly
                    ? 'mL'
                    : 'm²'}
                  )
                </span>
                <span className="font-mono font-medium text-[#141921] tabular-nums">
                  {formatRupiah(calc.materialSell)}
                </span>
              </div>

              {calc.sheerSell > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#525B6B]">
                    Vitrase + Rel ({formatNumber(calc.fabricMetersSheer, 1)} m)
                  </span>
                  <span className="font-mono font-medium text-[#141921] tabular-nums">
                    {formatRupiah(calc.sheerSell)}
                  </span>
                </div>
              )}

              {calc.railSell > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#525B6B]">
                    {isCurtain ? 'Rel & Bracket' : 'Cover Box'} ({formatNumber(calc.railMetersMain, 1)} m)
                  </span>
                  <span className="font-mono font-medium text-[#141921] tabular-nums">
                    {formatRupiah(calc.railSell)}
                  </span>
                </div>
              )}

              {calc.sewingSell > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#525B6B]">Ongkos Jahit</span>
                  <span className="font-mono font-medium text-[#141921] tabular-nums">
                    {formatRupiah(calc.sewingSell)}
                  </span>
                </div>
              )}

              {Boolean(calc.addonsSell && calc.addonsSell > 0) && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#525B6B] truncate">
                    Tambahan ({calc.addonsLabel || 'Aksesori'})
                  </span>
                  <span className="font-mono font-medium text-[#141921] tabular-nums shrink-0">
                    {formatRupiah(calc.addonsSell || 0)}
                  </span>
                </div>
              )}

              {calc.installSell > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#525B6B]">Jasa Pemasangan</span>
                  <span className="font-mono font-medium text-[#141921] tabular-nums">
                    {formatRupiah(calc.installSell)}
                  </span>
                </div>
              )}

              {/* Material quick facts */}
              <div className="pt-2.5 mt-2.5 border-t border-[#E2E5EC] grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-[11px] text-[#525B6B]">Luas Asli</div>
                  <div className="font-mono text-xs font-semibold text-[#141921] tabular-nums mt-0.5">
                    {formatNumber(calc.actualAreaM2, 2)} m²
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#525B6B]">
                    {isCurtain ? 'Ring / Hook' : 'Unit / Set'}
                  </div>
                  <div className="font-mono text-xs font-semibold text-[#141921] tabular-nums mt-0.5">
                    {isCurtain ? `${calc.ringsOrHooks} pcs` : `${draft.qty} set`}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#525B6B]">Bracket</div>
                  <div className="font-mono text-xs font-semibold text-[#141921] tabular-nums mt-0.5">
                    {calc.bracketsCount} pcs
                  </div>
                </div>
              </div>

              {/* Optional internal cost & margin view */}
              {showCostMargin && (
                <div className="pt-2.5 mt-2.5 border-t border-[#BFE0D4] flex items-center justify-between text-xs bg-[#E6F4EE] -mx-4 sm:-mx-5 px-4 sm:px-5 py-2.5">
                  <div>
                    <span className="text-[#1D4E42]">Modal: </span>
                    <span className="font-mono font-semibold text-[#141921] tabular-nums">
                      {formatRupiah(calc.totalCost)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#1D4E42]">Est. Laba: </span>
                    <span className="font-mono font-semibold text-[#155E4B] tabular-nums">
                      {formatRupiah(calc.estimatedProfit)} ({calc.marginPercent}%)
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleSaveToProject}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#1E5C53] hover:bg-[#174942] rounded-lg transition-colors"
                >
                  {draft.editingWindowId ? (
                    <>
                      <Save className="w-4 h-4" />
                      Perbarui Item Jendela
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Simpan ke Proyek {activeProject ? `(${activeProject.clientName})` : ''}
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
  );
}
