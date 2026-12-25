import {
  CatalogItem,
  CurtainStyle,
  MountType,
  VenetianColorCombo,
  ZebraFamilyId,
} from "../../types/gorden";

export interface WindowVisualizerProps {
  widthCm: number;
  heightCm: number;
  mountType: MountType;
  product: CatalogItem;
  curtainStyle: CurtainStyle;
  pleatRatio: number;
  includeSheer: boolean;
  sheerProduct?: CatalogItem;
  includeRail: boolean;
  includeBoxCover: boolean;
  slatWidthMm?: number;
  zebraFamily?: ZebraFamilyId;
  isMonsoon?: boolean;
  isRollerOutdoor?: boolean;
  outdoorOperation?: "manual_crank" | "motorized";
  onChangeOutdoorOperation?: (op: "manual_crank" | "motorized") => void;
  monsoonModel?: "roman" | "roller";
  onChangeMonsoonModel?: (model: "roman" | "roller") => void;
  monsoonBackingCount?: number;
  isPvcStrip?: boolean;
  pvcStripModel?: "reguler" | "magnetic";
  onChangePvcStripModel?: (model: "reguler" | "magnetic") => void;
  pvcStripCount?: number;
  pvcStripIncludeCoverPlate?: boolean;
  pvcStripIncludeBottomCover?: boolean;
  isSkylight?: boolean;
  skylightModel?: "flat" | "roman";
  onChangeSkylightModel?: (model: "flat" | "roman") => void;
  skylightBackingCount?: number;
  skylightIsMotorized?: boolean;
  isJipproll?: boolean;
  jipprollModel?: "110" | "120";
  onChangeJipprollModel?: (model: "110" | "120") => void;
  jipprollIsMotorized?: boolean;
  isHnh?: boolean;
  hnhShape?: "straight" | "l_type" | "u_type";
  onChangeHnhShape?: (shape: "straight" | "l_type" | "u_type") => void;
  hnhProfileLabel?: string;
  hnhHasMeshTop?: boolean;
  hnhSideDepthCm?: number;
  hnhHasPipes?: boolean;
  isAwning?: boolean;
  awningValanceStyle?: "wave" | "straight";
  onChangeAwningValanceStyle?: (style: "wave" | "straight") => void;
  awningStriped?: boolean;
  onChangeAwningStriped?: (striped: boolean) => void;
  awningHasBoxCover?: boolean;
  awningIsMotorized?: boolean;
  isKanopi?: boolean;
  kanopiKind?: "lipat" | "permanen";
  kanopiLipatModel?: "lengkung" | "standart";
  onChangeKanopiLipatModel?: (model: "lengkung" | "standart") => void;
  kanopiPermanenModel?: 1 | 2 | 3 | 4 | 5 | 6;
  onChangeKanopiPermanenModel?: (model: 1 | 2 | 3 | 4 | 5 | 6) => void;
  kanopiFrameLabel?: string;
  kanopiPipingWhite?: boolean;
  onChangeKanopiPipingWhite?: (v: boolean) => void;
  kanopiSideHeightCm?: number;
  kanopiSlopeDepthCm?: number;
  venetianColorCombo?: VenetianColorCombo;
  onChangeVenetianColorCombo?: (combo: VenetianColorCombo) => void;
  fabricColorOverride?: string | null;
  onChangeFabricColor?: (hex: string | null) => void;
}

export type DayLight = "siang" | "sore" | "malam";
export type OutdoorWeather = "cerah" | "hujan";
export type MonsoonVisualModel = "roman" | "roller";
export type PvcStripTint = "clear" | "cool_blue" | "amber";
export type VenetianComboPattern = "blok" | "selang";

export const DEFAULT_VENETIAN_EXTRAS: [string, string, string, string] = [
  "#EFEAE0",
  "#4B5056",
  "#9A6351",
  "#7A8C7D",
];

export function shadeColor(hex: string, percent: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + percent));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + percent));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
