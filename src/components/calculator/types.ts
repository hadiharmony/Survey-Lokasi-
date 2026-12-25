import {
  BusinessSettings,
  CatalogItem,
  CurtainStyle,
  MonsoonAnchorId,
  MonsoonBottomGuideId,
  MonsoonHandCrankStickId,
  MonsoonJointId,
  MonsoonMode,
  MonsoonTubeId,
  MonsoonWireId,
  MountType,
  ProjectOrder,
  PvcStripModel,
  PvcStripOverlapId,
  RailType,
  RollerOutdoorMotorOption,
  RollerOutdoorOperation,
  RollerSystemId,
  SkylightBottomRailId,
  SkylightInstallArea,
  SkylightModel,
  SkylightRomanOperation,
  SkylightTubeId,
  SkylightWireId,
  JipprollModel,
  JipprollOperation,
  JipprollStickId,
  HnhCurvedRailId,
  HnhFabricMode,
  HnhPipeId,
  HnhProfileId,
  HnhTrackShape,
  AwningArmId,
  AwningBracketCeilingId,
  AwningOperation,
  AwningValanceStyle,
  KanopiFrameMaterial,
  KanopiKind,
  KanopiLipatModel,
  KanopiPermanenModel,
  VenetianColorCombo,
  VenetianMotorOption,
  VerticalMotorOption,
  VerticalSlatSize,
  VerticalSystemId,
  WindowItem,
  WoodenMotorOption,
  ZebraFamilyId,
  ZebraSystemId,
} from "../../types/gorden";

export interface CalculatorDraft {
  editingWindowId: string | null;
  roomName: string;
  widthCm: number;
  heightCm: number;
  qty: number;
  mountType: MountType;
  productId: string;
  pleatRatio: number;
  curtainStyle: CurtainStyle;
  railType: RailType;
  includeRail: boolean;
  includeSheer: boolean;
  sheerProductId: string;
  includeBoxCover: boolean;
  includeInstall: boolean;
  // SharpPoint Roller Matrix fields
  useRollerMatrix: boolean;
  isRollerOutdoor: boolean;
  rollerOutdoorOperation: RollerOutdoorOperation;
  rollerOutdoorMotorOption: RollerOutdoorMotorOption;
  rollerOutdoorIncludeMotorInstall: boolean;
  rollerRowId: string;
  rollerSystemId: RollerSystemId;
  rollerFabricCode: string;
  rollerInstallMode: 'per_m2' | 'per_unit';
  // SharpPoint Vertical Matrix fields
  useVerticalMatrix: boolean;
  verticalRowId: string;
  verticalSystemId: VerticalSystemId;
  verticalFabricCode: string;
  verticalSlatSize: VerticalSlatSize;
  verticalWandControl: boolean;
  verticalSloped: boolean;
  verticalCurved: boolean;
  verticalMotorOption: VerticalMotorOption;
  verticalAddRemote: boolean;
  // SharpPoint Venetian Blinds fields
  useVenetianMatrix: boolean;
  venetianVariantId: string;
  venetianColorCombo: VenetianColorCombo;
  venetianHoldDownQty: number;
  venetianSloped: boolean;
  venetianMotorOption: VenetianMotorOption;
  venetianIncludeMotorInstall: boolean;
  // SharpPoint Wooden PVC Slat (WPS) Blinds fields
  useWoodenMatrix: boolean;
  woodenVariantId: string;
  woodenUpgradeBox35: boolean;
  woodenMotorOption: WoodenMotorOption;
  woodenIncludeMotorInstall: boolean;
  // SharpPoint Zebra, Venus & Ares Blinds fields
  useZebraMatrix: boolean;
  zebraFamily: ZebraFamilyId;
  zebraRowId: string;
  zebraSystemId: ZebraSystemId;
  // SharpPoint Monsoon Blinds fields
  useMonsoonMatrix: boolean;
  monsoonMode: MonsoonMode;
  monsoonTubeId: MonsoonTubeId;
  monsoonJointId: MonsoonJointId;
  monsoonJointQty: number;
  monsoonIncludeHandCrankUnit: boolean;
  monsoonHandCrankStick: MonsoonHandCrankStickId;
  monsoonIncludeDicksonTrim: boolean;
  monsoonWireId: MonsoonWireId;
  monsoonAnchorId: MonsoonAnchorId;
  monsoonIncludeSikuL: boolean;
  monsoonIncludeBracketIdler: boolean;
  monsoonIncludeCarabiner: boolean;
  monsoonBottomGuideId: MonsoonBottomGuideId;
  // SharpPoint PVC Strip Curtain fields
  usePvcStripMatrix: boolean;
  pvcStripModel: PvcStripModel;
  pvcStripOverlap: PvcStripOverlapId;
  pvcStripIncludeCoverPlate: boolean;
  pvcStripIncludeBottomCover: boolean;
  pvcStripIncludeAssembly: boolean;
  // SharpPoint Skylight Flat & Roman fields
  useSkylightMatrix: boolean;
  skylightModel: SkylightModel;
  skylightFabricId: string;
  skylightMotorId: string;
  skylightControllerId: string;
  skylightWireId: SkylightWireId;
  skylightTubeId: SkylightTubeId;
  skylightBottomRailId: SkylightBottomRailId;
  skylightIncludePulley: boolean;
  skylightIncludeSideBracket: boolean;
  skylightIncludeSquareAxle: boolean;
  skylightIncludeBracketLengthen: boolean;
  skylightIncludeSquareAxleLengthen: boolean;
  skylightIncludeBracketTube120: boolean;
  skylightRomanOperation: SkylightRomanOperation;
  skylightRomanBackingSpacingCm: number;
  skylightRomanIncludeHangers: boolean;
  skylightInstallArea: SkylightInstallArea;
  // SharpPoint Jipproll 110 & 120 fields
  useJipprollMatrix: boolean;
  jipprollModel: JipprollModel;
  jipprollOperation: JipprollOperation;
  jipprollStickId: JipprollStickId;
  jipprollFabricRowId: string;
  jipprollMotorId: string;
  jipprollControllerId: string;
  jipprollIncludeTube78: boolean;
  // SharpPoint Hospital & Hotel Track (H&H) fields
  useHnhMatrix: boolean;
  hnhProfileId: HnhProfileId;
  hnhShape: HnhTrackShape;
  hnhSideDepthCm: number;
  hnhCurvedRailId: HnhCurvedRailId;
  hnhCurvedQty: number;
  hnhPipeId: HnhPipeId;
  hnhPipeQty: number;
  hnhSeamlessBendQty: number;
  hnhIncludeMasterCarrier: boolean;
  hnhIncludeGCarrier: boolean;
  hnhIncludeWallU: boolean;
  hnhIncludeJointInside: boolean;
  hnhIncludeCurvedConnector: boolean;
  hnhFabricMode: HnhFabricMode;
  hnhHomeCatalogId: string;
  hnhCustomFabricPricePerM: number;
  hnhPleatRatio: number;
  hnhIncludeSewing: boolean;
  // SharpPoint Awnings (Hal. 38) fields
  useAwningMatrix: boolean;
  awningOperation: AwningOperation;
  awningMotorId: string;
  awningIncludeBoxCover: boolean;
  awningBracketBoxQty: number;
  awningIncludeEndCap: boolean;
  awningBracketCeilingId: AwningBracketCeilingId;
  awningBracketCeilingQty: number;
  awningCentralWheelQty: number;
  awningExtraArmId: AwningArmId;
  awningExtraArmQty: number;
  awningValanceStyle: AwningValanceStyle;
  awningStripedPattern: boolean;
  // SharpPoint Kanopi Lipat & Permanen (Hal. 36 & 37) fields
  useKanopiMatrix: boolean;
  kanopiKind: KanopiKind;
  kanopiLipatModel: KanopiLipatModel;
  kanopiPermanenModel: KanopiPermanenModel;
  kanopiFrameMaterial: KanopiFrameMaterial;
  kanopiSideHeightCm: number;
  kanopiSlopeDepthCm: number;
  kanopiPipingWhite: boolean;
  customFabricColor?: string | null;
  notes: string;
}

export interface CalculatorViewProps {
  catalog: CatalogItem[];
  projects: ProjectOrder[];
  activeProjectId: string;
  onSelectActiveProject: (id: string) => void;
  onCreateQuickProject: (clientName: string, phone: string, address: string) => string;
  settings: BusinessSettings;
  draft: CalculatorDraft;
  onChangeDraft: (patch: Partial<CalculatorDraft>) => void;
  onResetDraft: () => void;
  onSaveWindow: (projectId: string, item: WindowItem, isEdit: boolean) => void;
  onOpenProject: (projectId: string) => void;
}

const ROOM_PRESETS = [
  'Ruang Tamu',
  'Kamar Utama',
  'Kamar Anak',
  'Ruang Kerja',
  'Ruang Makan',
  'Dapur',
];

export { ROOM_PRESETS };
