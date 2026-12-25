import { useMemo, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Search,
} from "lucide-react";
import {
  BusinessSettings,
  CatalogItem,
  MountType,
  ProjectOrder,
  RollerSystemId,
  WindowItem,
  ZebraSystemId,
} from "../types/gorden";
import {
  calculateSharpPointAwning,
  calculateSharpPointHnh,
  calculateSharpPointKanopi,
  calculateSharpPointJipproll,
  calculateSharpPointMonsoon,
  calculateSharpPointPvcStrip,
  calculateSharpPointRoller,
  calculateSharpPointRollerOutdoor,
  calculateSharpPointSkylight,
  calculateSharpPointVenetian,
  calculateSharpPointVertical,
  calculateSharpPointWooden,
  calculateSharpPointZebra,
  calculateWindowItem,
  formatRupiah,
} from "../utils/calculator";
import {
  OUTDOOR_ROLLER_SYSTEM_IDS,
  SHARPPOINT_ROLLER_MATRIX,
  applyDiscount,
  getOutdoorRollerRows,
  getRollerMatrixRow,
  getRollerSystem,
  isSergeFerrariRow,
} from "../data/rollerMatrix";
import {
  SHARPPOINT_VERTICAL_MATRIX,
  getVerticalMatrixRow,
  getVerticalSystem,
} from "../data/verticalMatrix";
import {
  SHARPPOINT_VENETIAN_VARIANTS,
  getVenetianGroup,
  getVenetianVariant,
} from "../data/venetianMatrix";
import { getWoodenVariant } from "../data/woodenMatrix";
import {
  getZebraFamily,
  getZebraMatrixRow,
  getZebraRowsByFamily,
  getZebraSystem,
} from "../data/zebraMatrix";
import {
  MONSOON_ADDONS,
  getMonsoonBackingCount,
  matchMonsoonGridCell,
} from "../data/monsoonMatrix";
import {
  PVC_STRIP_PRICES,
  computePvcStripCount,
} from "../data/pvcStripMatrix";
import {
  SKYLIGHT_FABRICS,
  getSkylightRomanBackingCount,
  matchSkylightGridCell,
} from "../data/skylightMatrix";
import {
  JIPPROLL_INSTALL_RATE_PER_M2_NETTO,
  JIPPROLL_MODELS,
  getJipprollFabricOptions,
} from "../data/jipprollMatrix";
import {
  HNH_COMMON_COMPONENTS,
  HNH_PROFILES,
} from "../data/hnhMatrix";
import {
  AWNING_COMPONENTS,
  matchAwningGridCell,
} from "../data/awningMatrix";
import {
  KANOPI_COMMON,
  KANOPI_FRAME_MATERIALS,
  computeKanopiPermanenVolumeM2,
  getKanopiPermanenModel,
  matchKanopiLipatCell,
} from "../data/kanopiMatrix";
import { WindowVisualizer } from "./WindowVisualizer";
import {
  CalculatorDraft,
  CalculatorViewProps,
  ROOM_PRESETS,
} from "./calculator/types";
import { InteriorMatrixForms } from "./calculator/InteriorMatrixForms";
import { OutdoorMatrixForms } from "./calculator/OutdoorMatrixForms";
import { SummaryCard } from "./calculator/SummaryCard";

export type { CalculatorDraft };

export function CalculatorView({
  catalog,
  projects,
  activeProjectId,
  onSelectActiveProject,
  onCreateQuickProject,
  settings,
  draft,
  onChangeDraft,
  onResetDraft,
  onSaveWindow,
  onOpenProject,
}: CalculatorViewProps) {
  const [showCostMargin, setShowCostMargin] = useState(false);
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [matrixSearch, setMatrixSearch] = useState('');
  const [verticalSearch, setVerticalSearch] = useState('');
  const [showSemiOutdoor, setShowSemiOutdoor] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientAddress, setNewClientAddress] = useState('');

  const selectedProduct = useMemo(
    () => catalog.find((c) => c.id === draft.productId) || catalog[0],
    [catalog, draft.productId]
  );

  const selectedRollerRow = useMemo(
    () => getRollerMatrixRow(draft.rollerRowId),
    [draft.rollerRowId]
  );

  const selectedRollerSystem = useMemo(
    () => getRollerSystem(draft.rollerSystemId),
    [draft.rollerSystemId]
  );

  const filteredRollerRows = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    if (!q) return SHARPPOINT_ROLLER_MATRIX;
    return SHARPPOINT_ROLLER_MATRIX.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.series.toLowerCase().includes(q) ||
        r.codes.some((c) => c.toLowerCase().includes(q))
    );
  }, [matrixSearch]);

  const selectedVerticalRow = useMemo(
    () => getVerticalMatrixRow(draft.verticalRowId),
    [draft.verticalRowId]
  );

  const selectedVerticalSystem = useMemo(
    () => getVerticalSystem(draft.verticalSystemId),
    [draft.verticalSystemId]
  );

  const filteredVerticalRows = useMemo(() => {
    const q = verticalSearch.trim().toLowerCase();
    if (!q) return SHARPPOINT_VERTICAL_MATRIX;
    return SHARPPOINT_VERTICAL_MATRIX.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.series.toLowerCase().includes(q) ||
        r.codes.some((c) => c.toLowerCase().includes(q))
    );
  }, [verticalSearch]);

  const sheerProducts = useMemo(
    () => catalog.filter((c) => c.category === 'vitrase'),
    [catalog]
  );

  const selectedSheer = useMemo(
    () => sheerProducts.find((c) => c.id === draft.sheerProductId) || sheerProducts[0],
    [sheerProducts, draft.sheerProductId]
  );

  const selectedVenetianVariant = useMemo(
    () => getVenetianVariant(draft.venetianVariantId),
    [draft.venetianVariantId]
  );

  const selectedVenetianGroup = useMemo(
    () => getVenetianGroup(selectedVenetianVariant.groupId),
    [selectedVenetianVariant.groupId]
  );

  const venetianVariantsInGroup = useMemo(
    () =>
      SHARPPOINT_VENETIAN_VARIANTS.filter(
        (v) => v.groupId === selectedVenetianVariant.groupId
      ),
    [selectedVenetianVariant.groupId]
  );

  const selectedWoodenVariant = useMemo(
    () => getWoodenVariant(draft.woodenVariantId),
    [draft.woodenVariantId]
  );

  const selectedZebraFamily = useMemo(
    () => getZebraFamily(draft.zebraFamily),
    [draft.zebraFamily]
  );

  const zebraRowsInFamily = useMemo(
    () => getZebraRowsByFamily(draft.zebraFamily),
    [draft.zebraFamily]
  );

  const selectedZebraRow = useMemo(() => {
    const r = getZebraMatrixRow(draft.zebraRowId);
    return r.family === draft.zebraFamily
      ? r
      : getZebraMatrixRow(selectedZebraFamily.defaultRowId);
  }, [draft.zebraRowId, draft.zebraFamily, selectedZebraFamily.defaultRowId]);

  const effectiveZebraSystemId: ZebraSystemId =
    selectedZebraRow.prices[draft.zebraSystemId] !== undefined
      ? draft.zebraSystemId
      : selectedZebraFamily.defaultSystemId;

  const selectedZebraSystem = useMemo(
    () => getZebraSystem(draft.zebraFamily, effectiveZebraSystemId),
    [draft.zebraFamily, effectiveZebraSystemId]
  );

  const monsoonMatch = useMemo(
    () => matchMonsoonGridCell(draft.widthCm, draft.heightCm),
    [draft.widthCm, draft.heightCm]
  );

  const isRollerMode = draft.useRollerMatrix && !draft.isRollerOutdoor;
  const isRollerOutdoorMode = draft.useRollerMatrix && draft.isRollerOutdoor;
  const isVerticalMode = !draft.useRollerMatrix && draft.useVerticalMatrix;
  const isVenetianMode =
    !draft.useRollerMatrix && !draft.useVerticalMatrix && draft.useVenetianMatrix;
  const isWoodenMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    draft.useWoodenMatrix;
  const isZebraMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    !draft.useWoodenMatrix &&
    draft.useZebraMatrix;
  const isMonsoonMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    !draft.useWoodenMatrix &&
    !draft.useZebraMatrix &&
    draft.useMonsoonMatrix;
  const isPvcStripMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    !draft.useWoodenMatrix &&
    !draft.useZebraMatrix &&
    !draft.useMonsoonMatrix &&
    !draft.useSkylightMatrix &&
    draft.usePvcStripMatrix;
  const isSkylightMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    !draft.useWoodenMatrix &&
    !draft.useZebraMatrix &&
    !draft.useMonsoonMatrix &&
    !draft.usePvcStripMatrix &&
    !draft.useJipprollMatrix &&
    draft.useSkylightMatrix;
  const isJipprollMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    !draft.useWoodenMatrix &&
    !draft.useZebraMatrix &&
    !draft.useMonsoonMatrix &&
    !draft.usePvcStripMatrix &&
    !draft.useSkylightMatrix &&
    !draft.useHnhMatrix &&
    draft.useJipprollMatrix;
  const isHnhMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    !draft.useWoodenMatrix &&
    !draft.useZebraMatrix &&
    !draft.useMonsoonMatrix &&
    !draft.usePvcStripMatrix &&
    !draft.useSkylightMatrix &&
    !draft.useJipprollMatrix &&
    !draft.useAwningMatrix &&
    draft.useHnhMatrix;
  const isAwningMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    !draft.useWoodenMatrix &&
    !draft.useZebraMatrix &&
    !draft.useMonsoonMatrix &&
    !draft.usePvcStripMatrix &&
    !draft.useSkylightMatrix &&
    !draft.useJipprollMatrix &&
    !draft.useHnhMatrix &&
    !draft.useKanopiMatrix &&
    draft.useAwningMatrix;
  const isKanopiMode =
    !draft.useRollerMatrix &&
    !draft.useVerticalMatrix &&
    !draft.useVenetianMatrix &&
    !draft.useWoodenMatrix &&
    !draft.useZebraMatrix &&
    !draft.useMonsoonMatrix &&
    !draft.usePvcStripMatrix &&
    !draft.useSkylightMatrix &&
    !draft.useJipprollMatrix &&
    !draft.useHnhMatrix &&
    !draft.useAwningMatrix &&
    draft.useKanopiMatrix;
  const kanopiLipatMatch = useMemo(
    () => matchKanopiLipatCell(draft.widthCm, draft.heightCm),
    [draft.widthCm, draft.heightCm]
  );
  const kanopiPermanenModel = getKanopiPermanenModel(draft.kanopiPermanenModel);
  const kanopiPermanenVol = useMemo(
    () =>
      computeKanopiPermanenVolumeM2(
        draft.kanopiPermanenModel,
        draft.widthCm,
        draft.kanopiSideHeightCm,
        draft.kanopiSlopeDepthCm
      ),
    [draft.kanopiPermanenModel, draft.widthCm, draft.kanopiSideHeightCm, draft.kanopiSlopeDepthCm]
  );
  const kanopiFrameSpec =
    KANOPI_FRAME_MATERIALS.find((f) => f.id === draft.kanopiFrameMaterial) ||
    KANOPI_FRAME_MATERIALS[0];
  const awningMatch = useMemo(
    () => matchAwningGridCell(draft.widthCm, draft.heightCm),
    [draft.widthCm, draft.heightCm]
  );
  const hnhProfile = HNH_PROFILES[draft.hnhProfileId];
  const hnhHomeCatalogList = useMemo(
    () => catalog.filter((c) => c.category === 'gorden' || c.category === 'vitrase'),
    [catalog]
  );
  const hnhHomeProduct = useMemo(
    () =>
      hnhHomeCatalogList.find((c) => c.id === draft.hnhHomeCatalogId) ||
      hnhHomeCatalogList[0] ||
      selectedProduct,
    [hnhHomeCatalogList, draft.hnhHomeCatalogId, selectedProduct]
  );
  const hnhSideCount = draft.hnhShape === 'u_type' ? 2 : draft.hnhShape === 'l_type' ? 1 : 0;
  const hnhTotalTrackM =
    Math.max(HNH_COMMON_COMPONENTS.minChargeWidthCm, draft.widthCm + draft.hnhSideDepthCm * hnhSideCount) /
    100;
  const jipprollSpec = JIPPROLL_MODELS[draft.jipprollModel];
  const jipprollFabricOptions = useMemo(() => getJipprollFabricOptions(), []);
  const jipprollFabric =
    jipprollFabricOptions.find((f) => f.id === draft.jipprollFabricRowId) ||
    jipprollFabricOptions[0];
  const jipprollTube78Forced = Boolean(
    jipprollSpec.tube78RequiredAboveWidthCm &&
      draft.widthCm > jipprollSpec.tube78RequiredAboveWidthCm
  );
  const skylightMatch = useMemo(
    () => matchSkylightGridCell(draft.skylightModel, draft.widthCm, draft.heightCm),
    [draft.skylightModel, draft.widthCm, draft.heightCm]
  );
  const skylightBackingCount =
    draft.skylightModel === 'roman'
      ? getSkylightRomanBackingCount(draft.heightCm, draft.skylightRomanBackingSpacingCm)
      : 0;
  const skylightFabric =
    SKYLIGHT_FABRICS.find((f) => f.id === draft.skylightFabricId) || SKYLIGHT_FABRICS[0];
  const pvcStripCount = computePvcStripCount(
    draft.widthCm,
    draft.pvcStripModel,
    draft.pvcStripOverlap
  );
  const isAnyMatrixMode =
    isRollerMode ||
    isRollerOutdoorMode ||
    isVerticalMode ||
    isVenetianMode ||
    isWoodenMode ||
    isZebraMode ||
    isMonsoonMode ||
    isPvcStripMode ||
    isSkylightMode ||
    isJipprollMode ||
    isHnhMode ||
    isAwningMode ||
    isKanopiMode;
  const isCurtain =
    !isAnyMatrixMode &&
    (selectedProduct.category === 'gorden' || selectedProduct.category === 'vitrase');
  const isBoxAllowed =
    !isAnyMatrixMode &&
    (selectedProduct.category === 'roller' || selectedProduct.category === 'zebra');

  const visualizerProduct: CatalogItem = useMemo(() => {
    if (isRollerMode) {
      return {
        id: selectedRollerRow.id,
        code: draft.rollerFabricCode || selectedRollerRow.codes[0] || 'SP',
        name: `SharpPoint ${selectedRollerRow.series} (${draft.rollerFabricCode || selectedRollerRow.codes[0]})`,
        category: 'roller',
        unit: 'm2',
        costPrice: applyDiscount(
          selectedRollerRow.prices[draft.rollerSystemId],
          settings.rollerDealerDiscountPct
        ),
        sellPrice: applyDiscount(
          selectedRollerRow.prices[draft.rollerSystemId],
          settings.rollerClientDiscountPct
        ),
        colorHex: selectedRollerRow.colorHex,
        opacityLevel: selectedRollerRow.opacityLevel,
        inStock: true,
      };
    }
    if (isVerticalMode) {
      const effectiveSys =
        selectedVerticalRow.isSystemOnly && draft.verticalSystemId === 'fabric_only'
          ? 'box_og'
          : draft.verticalSystemId;
      return {
        id: selectedVerticalRow.id,
        code: draft.verticalFabricCode || selectedVerticalRow.codes[0] || 'SV',
        name: `SharpPoint Vertical ${selectedVerticalRow.series} (${draft.verticalFabricCode || selectedVerticalRow.codes[0]})`,
        category: 'vertical',
        unit: 'm2',
        costPrice: applyDiscount(
          selectedVerticalRow.prices[effectiveSys],
          settings.rollerDealerDiscountPct
        ),
        sellPrice: applyDiscount(
          selectedVerticalRow.prices[effectiveSys],
          settings.rollerClientDiscountPct
        ),
        colorHex: selectedVerticalRow.colorHex,
        opacityLevel: selectedVerticalRow.opacityLevel,
        inStock: true,
      };
    }
    if (isVenetianMode) {
      return {
        id: selectedVenetianVariant.id,
        code: `${selectedVenetianVariant.slatWidthMm}MM`,
        name: `SharpPoint ${selectedVenetianGroup.shortName} · ${selectedVenetianVariant.slatName}`,
        category: 'venetian',
        unit: 'm2',
        costPrice: applyDiscount(
          selectedVenetianVariant.pricelistPerM2,
          settings.rollerDealerDiscountPct
        ),
        sellPrice: applyDiscount(
          selectedVenetianVariant.pricelistPerM2,
          settings.rollerClientDiscountPct
        ),
        colorHex: selectedVenetianVariant.colorHex,
        opacityLevel: selectedVenetianVariant.opacityLevel,
        inStock: true,
      };
    }
    if (isWoodenMode) {
      return {
        id: selectedWoodenVariant.id,
        code: `${selectedWoodenVariant.slatWidthMm}MM`,
        name: `SharpPoint Wooden ${selectedWoodenVariant.slatName}`,
        category: 'wooden',
        unit: 'm2',
        costPrice: applyDiscount(
          selectedWoodenVariant.pricelistPerM2,
          settings.rollerDealerDiscountPct
        ),
        sellPrice: applyDiscount(
          selectedWoodenVariant.pricelistPerM2,
          settings.rollerClientDiscountPct
        ),
        colorHex: selectedWoodenVariant.colorHex,
        opacityLevel: selectedWoodenVariant.opacityLevel,
        inStock: true,
      };
    }
    if (isZebraMode) {
      const rawPrice = selectedZebraRow.prices[effectiveZebraSystemId] || 0;
      return {
        id: selectedZebraRow.id,
        code: selectedZebraRow.codes[0] || selectedZebraFamily.shortName.toUpperCase(),
        name: `SharpPoint ${selectedZebraFamily.name} ${selectedZebraRow.series}`,
        category: 'zebra',
        unit: 'm2',
        costPrice: applyDiscount(rawPrice, settings.rollerDealerDiscountPct),
        sellPrice: applyDiscount(rawPrice, settings.rollerClientDiscountPct),
        colorHex: selectedZebraRow.colorHex,
        opacityLevel: selectedZebraRow.opacityLevel,
        inStock: true,
      };
    }
    if (isMonsoonMode) {
      const rawPrice =
        draft.monsoonMode === 'grid'
          ? monsoonMatch.row.prices[monsoonMatch.col.id]
          : draft.monsoonMode === 'roller_xl'
          ? MONSOON_ADDONS.rollerXlPerM2
          : MONSOON_ADDONS.rollerOversizePerM2;
      return {
        id: `monsoon-${draft.monsoonMode}`,
        code: draft.monsoonMode === 'grid' ? monsoonMatch.col.label.replace(' ', '') : 'PVC',
        name:
          draft.monsoonMode === 'grid'
            ? `SharpPoint Monsoon ${monsoonMatch.row.widthLabel} × ${monsoonMatch.col.label}`
            : draft.monsoonMode === 'roller_xl'
            ? 'SharpPoint Monsoon Roller XL'
            : 'SharpPoint Monsoon Roller Oversize',
        category: 'roller',
        unit: 'm2',
        costPrice: applyDiscount(rawPrice, settings.rollerDealerDiscountPct),
        sellPrice: applyDiscount(rawPrice, settings.rollerClientDiscountPct),
        colorHex: '#4B5056',
        opacityLevel: 'Sunscreen',
        inStock: true,
      };
    }
    if (isPvcStripMode) {
      const rawPrice =
        draft.pvcStripModel === 'reguler'
          ? PVC_STRIP_PRICES.reguler.pvcClearPerMeterHeight
          : PVC_STRIP_PRICES.magnetic.pvcMagneticPerMeterHeight;
      return {
        id: `pvc-strip-${draft.pvcStripModel}`,
        code: 'PVC',
        name:
          draft.pvcStripModel === 'reguler'
            ? 'SharpPoint PVC Strip Curtain Reguler (20cm · 2,5mm)'
            : 'SharpPoint PVC Strip Curtain Magnetic (35cm)',
        category: 'roller',
        unit: 'meter',
        costPrice: applyDiscount(rawPrice, settings.rollerDealerDiscountPct),
        sellPrice: applyDiscount(rawPrice, settings.rollerClientDiscountPct),
        colorHex: '#EDF6F9',
        opacityLevel: 'Sunscreen',
        inStock: true,
      };
    }
    if (isRollerOutdoorMode) {
      const rawPrice = selectedRollerRow.prices[draft.rollerSystemId];
      return {
        id: selectedRollerRow.id,
        code: 'OUTDOOR',
        name: `SharpPoint Roller Outdoor · ${selectedRollerRow.label}`,
        category: 'roller',
        unit: 'm2',
        costPrice: applyDiscount(rawPrice, settings.rollerDealerDiscountPct),
        sellPrice: applyDiscount(rawPrice, settings.rollerClientDiscountPct),
        colorHex: selectedRollerRow.colorHex,
        opacityLevel: selectedRollerRow.opacityLevel,
        inStock: true,
      };
    }
    if (isSkylightMode) {
      const rawPrice = skylightMatch.price ?? 0;
      return {
        id: `skylight-${draft.skylightModel}`,
        code: 'SKY',
        name: `SharpPoint Skylight ${draft.skylightModel === 'roman' ? 'Roman' : 'Flat'}`,
        category: 'roller',
        unit: 'm2',
        costPrice: applyDiscount(rawPrice, settings.rollerDealerDiscountPct),
        sellPrice: applyDiscount(rawPrice, settings.rollerClientDiscountPct),
        colorHex: skylightFabric.swatchHex,
        opacityLevel: 'Sunscreen',
        inStock: true,
      };
    }
    if (isJipprollMode) {
      return {
        id: `jipproll-${draft.jipprollModel}`,
        code: `JP${draft.jipprollModel}`,
        name: jipprollSpec.name,
        category: 'roller',
        unit: 'm2',
        costPrice: applyDiscount(
          jipprollSpec.formulaWidthRate,
          settings.rollerDealerDiscountPct
        ),
        sellPrice: applyDiscount(
          jipprollSpec.formulaWidthRate,
          settings.rollerClientDiscountPct
        ),
        colorHex: jipprollFabric.colorHex,
        opacityLevel: 'Blackout',
        inStock: true,
      };
    }
    if (isHnhMode) {
      return {
        id: `hnh-${draft.hnhProfileId}`,
        code: 'HNH',
        name: hnhProfile.name,
        category: 'gorden',
        unit: 'meter',
        costPrice: applyDiscount(hnhProfile.pricePerMeter, settings.rollerDealerDiscountPct),
        sellPrice: applyDiscount(hnhProfile.pricePerMeter, settings.rollerClientDiscountPct),
        colorHex:
          draft.hnhFabricMode === 'home_curtain'
            ? hnhHomeProduct.colorHex
            : '#E9C9B3',
        opacityLevel: 'Dimout',
        inStock: true,
      };
    }
    if (isAwningMode) {
      return {
        id: 'awning-sp',
        code: 'AWN',
        name: `SharpPoint Awning (${awningMatch.row.widthLabel} × ${awningMatch.col.label})`,
        category: 'roller',
        unit: 'm2',
        costPrice: applyDiscount(awningMatch.price, settings.rollerDealerDiscountPct),
        sellPrice: applyDiscount(awningMatch.price, settings.rollerClientDiscountPct),
        colorHex: draft.customFabricColor || '#EAB308',
        opacityLevel: 'Sunscreen',
        inStock: true,
      };
    }
    if (isKanopiMode) {
      const rawRate =
        draft.kanopiKind === 'lipat'
          ? kanopiLipatMatch.price
          : kanopiPermanenModel.pricesPerM2[kanopiFrameSpec.id];
      return {
        id: `kanopi-${draft.kanopiKind}`,
        code: 'KNP',
        name:
          draft.kanopiKind === 'lipat'
            ? `Kanopi Lipat ${draft.kanopiLipatModel === 'lengkung' ? 'Lengkung' : 'Standart'}`
            : `Kanopi Permanen ${kanopiPermanenModel.shortName}`,
        category: 'roller',
        unit: 'm2',
        costPrice: applyDiscount(rawRate, settings.rollerDealerDiscountPct),
        sellPrice: applyDiscount(rawRate, settings.rollerClientDiscountPct),
        colorHex: draft.customFabricColor || '#008C6A',
        opacityLevel: 'Sunscreen',
        inStock: true,
      };
    }
    return selectedProduct;
  }, [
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
    draft.kanopiKind,
    draft.kanopiLipatModel,
    kanopiLipatMatch.price,
    kanopiPermanenModel.shortName,
    kanopiPermanenModel.pricesPerM2,
    kanopiFrameSpec.id,
    awningMatch.price,
    awningMatch.row.widthLabel,
    awningMatch.col.label,
    draft.customFabricColor,
    hnhProfile.name,
    hnhProfile.pricePerMeter,
    draft.hnhProfileId,
    draft.hnhFabricMode,
    hnhHomeProduct.colorHex,
    jipprollSpec.name,
    jipprollSpec.formulaWidthRate,
    jipprollFabric.colorHex,
    draft.jipprollModel,
    skylightMatch.price,
    skylightFabric.swatchHex,
    draft.skylightModel,
    selectedProduct,
    selectedRollerRow,
    selectedVerticalRow,
    selectedVenetianVariant,
    selectedVenetianGroup.shortName,
    selectedWoodenVariant,
    selectedZebraFamily,
    selectedZebraRow,
    effectiveZebraSystemId,
    monsoonMatch,
    draft.monsoonMode,
    draft.pvcStripModel,
    draft.rollerFabricCode,
    draft.rollerSystemId,
    draft.verticalFabricCode,
    draft.verticalSystemId,
    settings.rollerDealerDiscountPct,
    settings.rollerClientDiscountPct,
  ]);

  const calc = useMemo(() => {
    if (isRollerMode) {
      return calculateSharpPointRoller({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        row: selectedRollerRow,
        systemId: draft.rollerSystemId,
        fabricCode: draft.rollerFabricCode || selectedRollerRow.codes[0],
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isRollerOutdoorMode) {
      return calculateSharpPointRollerOutdoor({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        row: selectedRollerRow,
        systemId: draft.rollerSystemId,
        fabricCode: draft.rollerFabricCode || selectedRollerRow.codes[0],
        operation: draft.rollerOutdoorOperation,
        motorOption: draft.rollerOutdoorMotorOption,
        includeMotorInstall: draft.rollerOutdoorIncludeMotorInstall,
        tubeId: draft.monsoonTubeId,
        includeHandCrankUnit: draft.monsoonIncludeHandCrankUnit,
        handCrankStick: draft.monsoonHandCrankStick,
        wireId: draft.monsoonWireId,
        anchorId: draft.monsoonAnchorId,
        includeSikuL: draft.monsoonIncludeSikuL,
        includeBracketIdler: draft.monsoonIncludeBracketIdler,
        includeCarabiner: draft.monsoonIncludeCarabiner,
        bottomGuideId: draft.monsoonBottomGuideId,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isVerticalMode) {
      return calculateSharpPointVertical({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        row: selectedVerticalRow,
        systemId: draft.verticalSystemId,
        slatSize: draft.verticalSlatSize,
        fabricCode: draft.verticalFabricCode || selectedVerticalRow.codes[0],
        wandControl: draft.verticalWandControl,
        sloped: draft.verticalSloped,
        curved: draft.verticalCurved,
        motorOption: draft.verticalMotorOption,
        addRemote: draft.verticalAddRemote,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isVenetianMode) {
      return calculateSharpPointVenetian({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        variant: selectedVenetianVariant,
        colorCombo: draft.venetianColorCombo,
        holdDownQty: draft.venetianHoldDownQty,
        sloped: draft.venetianSloped,
        motorOption: draft.venetianMotorOption,
        includeMotorInstall: draft.venetianIncludeMotorInstall,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isWoodenMode) {
      return calculateSharpPointWooden({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        variant: selectedWoodenVariant,
        upgradeBox35: draft.woodenUpgradeBox35,
        motorOption: draft.woodenMotorOption,
        includeMotorInstall: draft.woodenIncludeMotorInstall,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isZebraMode) {
      return calculateSharpPointZebra({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        row: selectedZebraRow,
        systemId: effectiveZebraSystemId,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isMonsoonMode) {
      return calculateSharpPointMonsoon({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        mode: draft.monsoonMode,
        tubeId: draft.monsoonTubeId,
        jointId: draft.monsoonJointId,
        jointQty: draft.monsoonJointQty,
        includeHandCrankUnit: draft.monsoonIncludeHandCrankUnit,
        handCrankStick: draft.monsoonHandCrankStick,
        includeDicksonTrim: draft.monsoonIncludeDicksonTrim,
        wireId: draft.monsoonWireId,
        anchorId: draft.monsoonAnchorId,
        includeSikuL: draft.monsoonIncludeSikuL,
        includeBracketIdler: draft.monsoonIncludeBracketIdler,
        includeCarabiner: draft.monsoonIncludeCarabiner,
        bottomGuideId: draft.monsoonBottomGuideId,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isPvcStripMode) {
      return calculateSharpPointPvcStrip({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        model: draft.pvcStripModel,
        overlap: draft.pvcStripOverlap,
        includeCoverPlate: draft.pvcStripIncludeCoverPlate,
        includeBottomCover: draft.pvcStripIncludeBottomCover,
        includeAssembly: draft.pvcStripIncludeAssembly,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isSkylightMode) {
      return calculateSharpPointSkylight({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        model: draft.skylightModel,
        fabricId: draft.skylightFabricId,
        motorId: draft.skylightMotorId,
        controllerId: draft.skylightControllerId,
        wireId: draft.skylightWireId,
        tubeId: draft.skylightTubeId,
        bottomRailId: draft.skylightBottomRailId,
        includePulley: draft.skylightIncludePulley,
        includeSideBracket: draft.skylightIncludeSideBracket,
        includeSquareAxle: draft.skylightIncludeSquareAxle,
        includeBracketLengthen: draft.skylightIncludeBracketLengthen,
        includeSquareAxleLengthen: draft.skylightIncludeSquareAxleLengthen,
        includeBracketTube120: draft.skylightIncludeBracketTube120,
        romanOperation: draft.skylightRomanOperation,
        romanBackingSpacingCm: draft.skylightRomanBackingSpacingCm,
        romanIncludeHangers: draft.skylightRomanIncludeHangers,
        installArea: draft.skylightInstallArea,
        settings,
      });
    }
    if (isJipprollMode) {
      return calculateSharpPointJipproll({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        model: draft.jipprollModel,
        operation: draft.jipprollOperation,
        stickId: draft.jipprollStickId,
        fabricRowId: draft.jipprollFabricRowId,
        motorId: draft.jipprollMotorId,
        controllerId: draft.jipprollControllerId,
        includeTube78: draft.jipprollIncludeTube78,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isHnhMode) {
      return calculateSharpPointHnh({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        profileId: draft.hnhProfileId,
        shape: draft.hnhShape,
        sideDepthCm: draft.hnhSideDepthCm,
        curvedRailId: draft.hnhCurvedRailId,
        curvedQty: draft.hnhCurvedQty,
        pipeId: draft.hnhPipeId,
        pipeQty: draft.hnhPipeQty,
        seamlessBendQty: draft.hnhSeamlessBendQty,
        includeMasterCarrier: draft.hnhIncludeMasterCarrier,
        includeGCarrier: draft.hnhIncludeGCarrier,
        includeWallU: draft.hnhIncludeWallU,
        includeJointInside: draft.hnhIncludeJointInside,
        includeCurvedConnector: draft.hnhIncludeCurvedConnector,
        fabricMode: draft.hnhFabricMode,
        homeCurtainProduct: hnhHomeProduct,
        customFabricPricePerM: draft.hnhCustomFabricPricePerM,
        pleatRatio: draft.hnhPleatRatio,
        includeSewing: draft.hnhIncludeSewing,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isAwningMode) {
      return calculateSharpPointAwning({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        operation: draft.awningOperation,
        motorId: draft.awningMotorId,
        includeBoxCover: draft.awningIncludeBoxCover,
        bracketBoxQty: draft.awningBracketBoxQty,
        includeEndCap: draft.awningIncludeEndCap,
        bracketCeilingId: draft.awningBracketCeilingId,
        bracketCeilingQty: draft.awningBracketCeilingQty,
        centralWheelQty: draft.awningCentralWheelQty,
        extraArmId: draft.awningExtraArmId,
        extraArmQty: draft.awningExtraArmQty,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    if (isKanopiMode) {
      return calculateSharpPointKanopi({
        widthCm: draft.widthCm,
        heightCm: draft.heightCm,
        qty: draft.qty,
        kind: draft.kanopiKind,
        lipatModel: draft.kanopiLipatModel,
        permanenModel: draft.kanopiPermanenModel,
        frameMaterial: draft.kanopiFrameMaterial,
        sideHeightCm: draft.kanopiSideHeightCm,
        slopeDepthCm: draft.kanopiSlopeDepthCm,
        includeInstall: draft.includeInstall,
        installMode: draft.rollerInstallMode,
        settings,
      });
    }
    return calculateWindowItem({
      widthCm: draft.widthCm,
      heightCm: draft.heightCm,
      qty: draft.qty,
      product: selectedProduct,
      pleatRatio: draft.pleatRatio,
      curtainStyle: draft.curtainStyle,
      railType: draft.railType,
      includeRail: draft.includeRail,
      includeSheer: draft.includeSheer,
      sheerProduct: selectedSheer,
      includeBoxCover: draft.includeBoxCover,
      includeInstall: draft.includeInstall,
      settings,
    });
  }, [
    draft,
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
    hnhHomeProduct,
    selectedProduct,
    selectedRollerRow,
    selectedVerticalRow,
    selectedVenetianVariant,
    selectedWoodenVariant,
    selectedZebraRow,
    effectiveZebraSystemId,
    selectedSheer,
    settings,
  ]);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const handleSaveToProject = () => {
    let targetProjectId = activeProject?.id;
    if (!targetProjectId) {
      targetProjectId = onCreateQuickProject('Survei Baru', '', '');
    }

    const rollerCodeLabel = draft.rollerFabricCode || selectedRollerRow.codes[0] || '';
    const rollerProductName = selectedRollerRow.isSystemOnly
      ? `SharpPoint System Only · ${selectedRollerSystem.shortName}`
      : `SharpPoint Roller ${selectedRollerRow.series} (${rollerCodeLabel}) · ${selectedRollerSystem.shortName}`;

    const verticalCodeLabel = draft.verticalFabricCode || selectedVerticalRow.codes[0] || '';
    const verticalProductName = selectedVerticalRow.isSystemOnly
      ? `SharpPoint Vertical System Only · ${selectedVerticalSystem.shortName}`
      : `SharpPoint Vertical ${selectedVerticalRow.series} (${verticalCodeLabel}) · ${selectedVerticalSystem.shortName} · ${draft.verticalSlatSize}`;

    const venetianComboSuffix =
      draft.venetianColorCombo === 'combo_5'
        ? ' · 5+ Warna'
        : draft.venetianColorCombo === 'combo_3'
        ? ' · 3+ Warna'
        : '';
    const venetianProductName = `SharpPoint Venetian ${selectedVenetianGroup.shortName} (${selectedVenetianVariant.slatName}${venetianComboSuffix})`;
    const woodenProductName = `SharpPoint Wooden ${selectedWoodenVariant.slatName} (${selectedWoodenVariant.systemLabel})`;
    const zebraProductName = selectedZebraRow.isSystemOnly
      ? `SharpPoint ${selectedZebraFamily.name} System Only · ${selectedZebraSystem.shortName}`
      : `SharpPoint ${selectedZebraFamily.name} ${selectedZebraRow.series} · ${selectedZebraSystem.shortName}`;
    const monsoonProductName =
      draft.monsoonMode === 'grid'
        ? `SharpPoint Monsoon (${monsoonMatch.row.widthLabel} × ${monsoonMatch.col.label} · ${monsoonMatch.row.hardwareSpec})`
        : draft.monsoonMode === 'roller_xl'
        ? 'SharpPoint Monsoon Roller Type XL + Spring (0,6mm PVC)'
        : 'SharpPoint Monsoon Roller Type + Spring Oversize 50mm';
    const pvcStripProductName =
      draft.pvcStripModel === 'reguler'
        ? `SharpPoint PVC Strip Curtain Reguler 20cm (2,5mm · ${pvcStripCount} daun)`
        : `SharpPoint PVC Strip Curtain Magnetic 35cm (${pvcStripCount} daun)`;

    const rollerOutdoorProductName = `SharpPoint Roller Outdoor ${selectedRollerRow.label} · ${selectedRollerSystem.shortName}`;
    const skylightProductName = `SharpPoint Skylight ${
      draft.skylightModel === 'roman' ? 'Roman' : 'Flat'
    } (${skylightMatch.row.widthLabel} × ${skylightMatch.col.label})`;
    const jipprollProductName = `SharpPoint ${jipprollSpec.name} (${
      draft.jipprollOperation === 'motorized' ? 'Motorized' : 'Manual'
    })`;
    const hnhShapeTag =
      draft.hnhShape === 'u_type'
        ? 'U Type'
        : draft.hnhShape === 'l_type'
        ? 'L Type'
        : 'Lurus';
    const hnhProductName = `SharpPoint ${hnhProfile.shortName} H&H (${hnhShapeTag})`;
    const awningProductName = `SharpPoint Awning (${awningMatch.row.widthLabel} × ${awningMatch.col.label} · ${
      draft.awningOperation === 'motorized' ? 'Motorized' : 'Manual'
    })`;
    const kanopiProductName =
      draft.kanopiKind === 'lipat'
        ? `SharpPoint Kanopi Lipat ${
            draft.kanopiLipatModel === 'lengkung' ? 'Lengkung' : 'Standart'
          } (${kanopiLipatMatch.row.widthLabel} × ${kanopiLipatMatch.col.label})`
        : `SharpPoint Kanopi Permanen ${kanopiPermanenModel.shortName} · ${kanopiFrameSpec.shortLabel}`;

    const windowItem: WindowItem = {
      id: draft.editingWindowId || `win-${Date.now()}`,
      roomName: draft.roomName.trim() || 'Jendela Baru',
      widthCm: Math.max(10, Number(draft.widthCm) || 100),
      heightCm: Math.max(10, Number(draft.heightCm) || 100),
      qty: Math.max(1, Math.floor(Number(draft.qty) || 1)),
      mountType: draft.mountType,
      productId: isRollerMode || isRollerOutdoorMode
        ? selectedRollerRow.id
        : isVerticalMode
        ? selectedVerticalRow.id
        : isVenetianMode
        ? selectedVenetianVariant.id
        : isWoodenMode
        ? selectedWoodenVariant.id
        : isZebraMode
        ? selectedZebraRow.id
        : isMonsoonMode
        ? `monsoon-${draft.monsoonMode}`
        : isPvcStripMode
        ? `pvc-strip-${draft.pvcStripModel}`
        : isSkylightMode
        ? `skylight-${draft.skylightModel}`
        : isJipprollMode
        ? `jipproll-${draft.jipprollModel}`
        : isHnhMode
        ? `hnh-${draft.hnhProfileId}`
        : isAwningMode
        ? 'awning-sp'
        : isKanopiMode
        ? `kanopi-${draft.kanopiKind}`
        : selectedProduct.id,
      productNameSnapshot: isRollerMode
        ? rollerProductName
        : isRollerOutdoorMode
        ? rollerOutdoorProductName
        : isVerticalMode
        ? verticalProductName
        : isVenetianMode
        ? venetianProductName
        : isWoodenMode
        ? woodenProductName
        : isZebraMode
        ? zebraProductName
        : isMonsoonMode
        ? monsoonProductName
        : isPvcStripMode
        ? pvcStripProductName
        : isSkylightMode
        ? skylightProductName
        : isJipprollMode
        ? jipprollProductName
        : isHnhMode
        ? hnhProductName
        : isAwningMode
        ? awningProductName
        : isKanopiMode
        ? kanopiProductName
        : selectedProduct.name,
      category:
        isRollerMode ||
        isRollerOutdoorMode ||
        isMonsoonMode ||
        isPvcStripMode ||
        isSkylightMode ||
        isJipprollMode ||
        isAwningMode ||
        isKanopiMode
        ? 'roller'
        : isHnhMode
        ? 'gorden'
        : isVerticalMode
        ? 'vertical'
        : isVenetianMode
        ? 'venetian'
        : isWoodenMode
        ? 'wooden'
        : isZebraMode
        ? 'zebra'
        : selectedProduct.category,
      colorHexSnapshot:
        draft.customFabricColor ||
        (isRollerMode || isRollerOutdoorMode
          ? selectedRollerRow.colorHex
          : isVerticalMode
          ? selectedVerticalRow.colorHex
          : isVenetianMode
          ? selectedVenetianVariant.colorHex
          : isWoodenMode
          ? selectedWoodenVariant.colorHex
          : isZebraMode
          ? selectedZebraRow.colorHex
          : isMonsoonMode
          ? '#4B5056'
          : isPvcStripMode
          ? '#EDF6F9'
          : isSkylightMode
          ? skylightFabric.swatchHex
          : isJipprollMode
          ? jipprollFabric.colorHex
          : isHnhMode
          ? draft.hnhFabricMode === 'home_curtain'
            ? hnhHomeProduct.colorHex
            : '#E9C9B3'
          : isAwningMode
          ? '#EAB308'
          : isKanopiMode
          ? '#008C6A'
          : selectedProduct.colorHex),
      pleatRatio: draft.pleatRatio,
      curtainStyle: draft.curtainStyle,
      railType: draft.railType,
      includeRail: isCurtain || isHnhMode ? (isHnhMode ? true : draft.includeRail) : false,
      includeSheer:
        !isAnyMatrixMode && selectedProduct.category === 'gorden' ? draft.includeSheer : false,
      sheerProductId:
        !isAnyMatrixMode &&
        selectedProduct.category === 'gorden' &&
        draft.includeSheer &&
        selectedSheer
          ? selectedSheer.id
          : undefined,
      sheerProductNameSnapshot:
        !isAnyMatrixMode &&
        selectedProduct.category === 'gorden' &&
        draft.includeSheer &&
        selectedSheer
          ? selectedSheer.name
          : undefined,
      includeBoxCover: isRollerMode || isRollerOutdoorMode
        ? draft.rollerSystemId === 'cover_box'
        : isZebraMode
        ? effectiveZebraSystemId !== 'eco_slim' && effectiveZebraSystemId !== 'fabric_only'
        : isJipprollMode
        ? true
        : isAwningMode
        ? draft.awningIncludeBoxCover
        : isVerticalMode || isVenetianMode || isWoodenMode || isMonsoonMode || isPvcStripMode || isSkylightMode || isHnhMode || isKanopiMode
        ? false
        : isBoxAllowed
        ? draft.includeBoxCover
        : false,
      includeInstall: draft.includeInstall,
      useRollerMatrix: isRollerMode || isRollerOutdoorMode,
      isRollerOutdoor: isRollerOutdoorMode,
      rollerOutdoorOperation: isRollerOutdoorMode ? draft.rollerOutdoorOperation : undefined,
      rollerOutdoorMotorOption: isRollerOutdoorMode ? draft.rollerOutdoorMotorOption : undefined,
      rollerOutdoorIncludeMotorInstall: isRollerOutdoorMode
        ? draft.rollerOutdoorIncludeMotorInstall
        : undefined,
      rollerRowId: isRollerMode || isRollerOutdoorMode ? selectedRollerRow.id : undefined,
      rollerSystemId: isRollerMode || isRollerOutdoorMode ? draft.rollerSystemId : undefined,
      rollerFabricCode: isRollerMode || isRollerOutdoorMode ? rollerCodeLabel : undefined,
      useVerticalMatrix: isVerticalMode,
      verticalRowId: isVerticalMode ? selectedVerticalRow.id : undefined,
      verticalSystemId: isVerticalMode ? draft.verticalSystemId : undefined,
      verticalFabricCode: isVerticalMode ? verticalCodeLabel : undefined,
      verticalSlatSize: isVerticalMode ? draft.verticalSlatSize : undefined,
      verticalWandControl: isVerticalMode ? draft.verticalWandControl : undefined,
      verticalSloped: isVerticalMode ? draft.verticalSloped : undefined,
      verticalCurved: isVerticalMode ? draft.verticalCurved : undefined,
      verticalMotorOption: isVerticalMode ? draft.verticalMotorOption : undefined,
      verticalAddRemote: isVerticalMode ? draft.verticalAddRemote : undefined,
      useVenetianMatrix: isVenetianMode,
      venetianVariantId: isVenetianMode ? selectedVenetianVariant.id : undefined,
      venetianColorCombo: isVenetianMode ? draft.venetianColorCombo : undefined,
      venetianHoldDownQty: isVenetianMode ? draft.venetianHoldDownQty : undefined,
      venetianSloped: isVenetianMode ? draft.venetianSloped : undefined,
      venetianMotorOption: isVenetianMode ? draft.venetianMotorOption : undefined,
      venetianIncludeMotorInstall: isVenetianMode ? draft.venetianIncludeMotorInstall : undefined,
      useWoodenMatrix: isWoodenMode,
      woodenVariantId: isWoodenMode ? selectedWoodenVariant.id : undefined,
      woodenUpgradeBox35: isWoodenMode ? draft.woodenUpgradeBox35 : undefined,
      woodenMotorOption: isWoodenMode ? draft.woodenMotorOption : undefined,
      woodenIncludeMotorInstall: isWoodenMode ? draft.woodenIncludeMotorInstall : undefined,
      useZebraMatrix: isZebraMode,
      zebraFamily: isZebraMode ? draft.zebraFamily : undefined,
      zebraRowId: isZebraMode ? selectedZebraRow.id : undefined,
      zebraSystemId: isZebraMode ? effectiveZebraSystemId : undefined,
      useMonsoonMatrix: isMonsoonMode,
      monsoonMode: isMonsoonMode ? draft.monsoonMode : undefined,
      monsoonTubeId: isMonsoonMode || isRollerOutdoorMode ? draft.monsoonTubeId : undefined,
      monsoonJointId: isMonsoonMode ? draft.monsoonJointId : undefined,
      monsoonJointQty: isMonsoonMode ? draft.monsoonJointQty : undefined,
      monsoonIncludeHandCrankUnit:
        isMonsoonMode || isRollerOutdoorMode ? draft.monsoonIncludeHandCrankUnit : undefined,
      monsoonHandCrankStick:
        isMonsoonMode || isRollerOutdoorMode ? draft.monsoonHandCrankStick : undefined,
      monsoonIncludeDicksonTrim: isMonsoonMode ? draft.monsoonIncludeDicksonTrim : undefined,
      monsoonWireId: isMonsoonMode || isRollerOutdoorMode ? draft.monsoonWireId : undefined,
      monsoonAnchorId: isMonsoonMode || isRollerOutdoorMode ? draft.monsoonAnchorId : undefined,
      monsoonIncludeSikuL:
        isMonsoonMode || isRollerOutdoorMode ? draft.monsoonIncludeSikuL : undefined,
      monsoonIncludeBracketIdler:
        isMonsoonMode || isRollerOutdoorMode ? draft.monsoonIncludeBracketIdler : undefined,
      monsoonIncludeCarabiner:
        isMonsoonMode || isRollerOutdoorMode ? draft.monsoonIncludeCarabiner : undefined,
      monsoonBottomGuideId:
        isMonsoonMode || isRollerOutdoorMode ? draft.monsoonBottomGuideId : undefined,
      usePvcStripMatrix: isPvcStripMode,
      pvcStripModel: isPvcStripMode ? draft.pvcStripModel : undefined,
      pvcStripOverlap: isPvcStripMode ? draft.pvcStripOverlap : undefined,
      pvcStripIncludeCoverPlate: isPvcStripMode ? draft.pvcStripIncludeCoverPlate : undefined,
      pvcStripIncludeBottomCover: isPvcStripMode ? draft.pvcStripIncludeBottomCover : undefined,
      pvcStripIncludeAssembly: isPvcStripMode ? draft.pvcStripIncludeAssembly : undefined,
      useSkylightMatrix: isSkylightMode,
      skylightModel: isSkylightMode ? draft.skylightModel : undefined,
      skylightFabricId: isSkylightMode ? draft.skylightFabricId : undefined,
      skylightMotorId: isSkylightMode ? draft.skylightMotorId : undefined,
      skylightControllerId: isSkylightMode ? draft.skylightControllerId : undefined,
      skylightWireId: isSkylightMode ? draft.skylightWireId : undefined,
      skylightTubeId: isSkylightMode ? draft.skylightTubeId : undefined,
      skylightBottomRailId: isSkylightMode ? draft.skylightBottomRailId : undefined,
      skylightIncludePulley: isSkylightMode ? draft.skylightIncludePulley : undefined,
      skylightIncludeSideBracket: isSkylightMode ? draft.skylightIncludeSideBracket : undefined,
      skylightIncludeSquareAxle: isSkylightMode ? draft.skylightIncludeSquareAxle : undefined,
      skylightIncludeBracketLengthen: isSkylightMode
        ? draft.skylightIncludeBracketLengthen
        : undefined,
      skylightIncludeSquareAxleLengthen: isSkylightMode
        ? draft.skylightIncludeSquareAxleLengthen
        : undefined,
      skylightIncludeBracketTube120: isSkylightMode
        ? draft.skylightIncludeBracketTube120
        : undefined,
      skylightRomanOperation: isSkylightMode ? draft.skylightRomanOperation : undefined,
      skylightRomanBackingSpacingCm: isSkylightMode
        ? draft.skylightRomanBackingSpacingCm
        : undefined,
      skylightRomanIncludeHangers: isSkylightMode
        ? draft.skylightRomanIncludeHangers
        : undefined,
      skylightInstallArea: isSkylightMode ? draft.skylightInstallArea : undefined,
      useJipprollMatrix: isJipprollMode,
      jipprollModel: isJipprollMode ? draft.jipprollModel : undefined,
      jipprollOperation: isJipprollMode ? draft.jipprollOperation : undefined,
      jipprollStickId: isJipprollMode ? draft.jipprollStickId : undefined,
      jipprollFabricRowId: isJipprollMode ? draft.jipprollFabricRowId : undefined,
      jipprollMotorId: isJipprollMode ? draft.jipprollMotorId : undefined,
      jipprollControllerId: isJipprollMode ? draft.jipprollControllerId : undefined,
      jipprollIncludeTube78: isJipprollMode
        ? draft.jipprollIncludeTube78 || jipprollTube78Forced
        : undefined,
      useHnhMatrix: isHnhMode,
      hnhProfileId: isHnhMode ? draft.hnhProfileId : undefined,
      hnhShape: isHnhMode ? draft.hnhShape : undefined,
      hnhSideDepthCm: isHnhMode ? draft.hnhSideDepthCm : undefined,
      hnhCurvedRailId: isHnhMode ? draft.hnhCurvedRailId : undefined,
      hnhCurvedQty: isHnhMode ? draft.hnhCurvedQty : undefined,
      hnhPipeId: isHnhMode ? draft.hnhPipeId : undefined,
      hnhPipeQty: isHnhMode ? draft.hnhPipeQty : undefined,
      hnhSeamlessBendQty: isHnhMode ? draft.hnhSeamlessBendQty : undefined,
      hnhIncludeMasterCarrier: isHnhMode ? draft.hnhIncludeMasterCarrier : undefined,
      hnhIncludeGCarrier: isHnhMode ? draft.hnhIncludeGCarrier : undefined,
      hnhIncludeWallU: isHnhMode ? draft.hnhIncludeWallU : undefined,
      hnhIncludeJointInside: isHnhMode ? draft.hnhIncludeJointInside : undefined,
      hnhIncludeCurvedConnector: isHnhMode ? draft.hnhIncludeCurvedConnector : undefined,
      hnhFabricMode: isHnhMode ? draft.hnhFabricMode : undefined,
      hnhHomeCatalogId: isHnhMode ? draft.hnhHomeCatalogId : undefined,
      hnhCustomFabricPricePerM: isHnhMode ? draft.hnhCustomFabricPricePerM : undefined,
      hnhPleatRatio: isHnhMode ? draft.hnhPleatRatio : undefined,
      hnhIncludeSewing: isHnhMode ? draft.hnhIncludeSewing : undefined,
      useAwningMatrix: isAwningMode,
      awningOperation: isAwningMode ? draft.awningOperation : undefined,
      awningMotorId: isAwningMode ? draft.awningMotorId : undefined,
      awningIncludeBoxCover: isAwningMode ? draft.awningIncludeBoxCover : undefined,
      awningBracketBoxQty: isAwningMode ? draft.awningBracketBoxQty : undefined,
      awningIncludeEndCap: isAwningMode ? draft.awningIncludeEndCap : undefined,
      awningBracketCeilingId: isAwningMode ? draft.awningBracketCeilingId : undefined,
      awningBracketCeilingQty: isAwningMode ? draft.awningBracketCeilingQty : undefined,
      awningCentralWheelQty: isAwningMode ? draft.awningCentralWheelQty : undefined,
      awningExtraArmId: isAwningMode ? draft.awningExtraArmId : undefined,
      awningExtraArmQty: isAwningMode ? draft.awningExtraArmQty : undefined,
      awningValanceStyle: isAwningMode ? draft.awningValanceStyle : undefined,
      awningStripedPattern: isAwningMode ? draft.awningStripedPattern : undefined,
      useKanopiMatrix: isKanopiMode,
      kanopiKind: isKanopiMode ? draft.kanopiKind : undefined,
      kanopiLipatModel: isKanopiMode ? draft.kanopiLipatModel : undefined,
      kanopiPermanenModel: isKanopiMode ? draft.kanopiPermanenModel : undefined,
      kanopiFrameMaterial: isKanopiMode ? draft.kanopiFrameMaterial : undefined,
      kanopiSideHeightCm: isKanopiMode ? draft.kanopiSideHeightCm : undefined,
      kanopiSlopeDepthCm: isKanopiMode ? draft.kanopiSlopeDepthCm : undefined,
      kanopiPipingWhite: isKanopiMode ? draft.kanopiPipingWhite : undefined,
      notes: draft.notes.trim(),
      calc,
    };

    onSaveWindow(targetProjectId, windowItem, Boolean(draft.editingWindowId));
  };

  const handleQuickProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) return;
    const createdId = onCreateQuickProject(
      newClientName.trim(),
      newClientPhone.trim(),
      newClientAddress.trim()
    );
    onSelectActiveProject(createdId);
    setNewClientName('');
    setNewClientPhone('');
    setNewClientAddress('');
    setShowQuickCreate(false);
  };

  return (
    <div className="space-y-6">
      {/* Compact context bar: link directly to active survey project */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E5EC]">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#141921]">
            {draft.editingWindowId ? 'Edit Ukuran Jendela' : 'Kalkulator & Survei'}
          </h1>
          <p className="text-sm text-[#525B6B] mt-0.5">
            Hitung kebutuhan kain, rel, dan luas blinds otomatis langsung di lokasi survei.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCostMargin((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#525B6B] bg-white border border-[#E2E5EC] rounded-lg hover:text-[#141921] hover:border-[#CBD2DC] transition-colors whitespace-nowrap shrink-0"
          >
            {showCostMargin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showCostMargin ? 'Sembunyikan Modal' : 'Mode Harga Modal'}
          </button>
          <button
            type="button"
            onClick={onResetDraft}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#525B6B] bg-white border border-[#E2E5EC] rounded-lg hover:text-[#141921] hover:border-[#CBD2DC] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Measurement & specification form */}
        <div className="lg:col-span-7 space-y-5">
          {/* Active Project Selector */}
          <section className="bg-white border border-[#E2E5EC] rounded-lg p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <label
                htmlFor="active-project-select"
                className="text-sm font-semibold text-[#141921]"
              >
                Simpan ke Proyek Klien
              </label>
              <button
                type="button"
                onClick={() => setShowQuickCreate((v) => !v)}
                className="text-xs font-medium text-[#1E5C53] hover:underline whitespace-nowrap"
              >
                {showQuickCreate ? 'Batal' : '+ Klien Baru'}
              </button>
            </div>

            {showQuickCreate ? (
              <form onSubmit={handleQuickProjectSubmit} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="Nama klien (misal: Ibu Rina)"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="tel"
                    placeholder="No. WhatsApp (08...)"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-mono bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Alamat singkat lokasi survei"
                    value={newClientAddress}
                    onChange={(e) => setNewClientAddress(e.target.value)}
                    className="flex-1 px-3 py-2.5 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 text-xs font-semibold text-white bg-[#1E5C53] hover:bg-[#174942] rounded-lg whitespace-nowrap shrink-0"
                  >
                    Buat
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  id="active-project-select"
                  value={activeProject?.id || ''}
                  onChange={(e) => onSelectActiveProject(e.target.value)}
                  className="flex-1 px-3 py-2.5 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                >
                  {projects.length === 0 ? (
                    <option value="">Belum ada proyek (otomatis dibuat)</option>
                  ) : (
                    projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.clientName} · {p.code} ({p.windows.length} jendela)
                      </option>
                    ))
                  )}
                </select>
                {activeProject && (
                  <button
                    type="button"
                    onClick={() => onOpenProject(activeProject.id)}
                    className="px-3.5 py-2.5 text-xs font-medium text-[#141921] bg-[#EEF0F4] hover:bg-[#E3E6EC] rounded-lg whitespace-nowrap shrink-0 transition-colors"
                  >
                    Lihat Penawaran ({activeProject.windows.length})
                  </button>
                )}
              </div>
            )}
          </section>

          {/* 01. Dimensi & Lokasi Ruangan */}
          <section className="bg-white border border-[#E2E5EC] rounded-lg p-4 sm:p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#141921]">
              01. Ukuran & Posisi Jendela
            </h2>

            <div>
              <label htmlFor="room-name" className="block text-xs font-medium text-[#525B6B] mb-1.5">
                Nama Ruangan
              </label>
              <input
                id="room-name"
                type="text"
                value={draft.roomName}
                onChange={(e) => onChangeDraft({ roomName: e.target.value })}
                placeholder="Misal: Ruang Tamu Utama"
                className="w-full px-3 py-2.5 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ROOM_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeDraft({ roomName: preset })}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                      draft.roomName === preset
                        ? 'border-[#1E5C53] bg-[#1E5C53]/8 text-[#1E5C53]'
                        : 'border-[#E2E5EC] text-[#525B6B] hover:border-[#CBD2DC] hover:text-[#141921]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="width-cm" className="block text-xs font-medium text-[#525B6B] mb-1.5">
                  Lebar (cm)
                </label>
                <input
                  id="width-cm"
                  type="number"
                  inputMode="decimal"
                  min={10}
                  max={1500}
                  value={draft.widthCm || ''}
                  onChange={(e) => onChangeDraft({ widthCm: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 text-base font-mono font-medium tabular-nums bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="height-cm" className="block text-xs font-medium text-[#525B6B] mb-1.5">
                  {isSkylightMode || isAwningMode || (isKanopiMode && draft.kanopiKind === 'lipat')
                    ? 'Panjang / Kedepan (cm)'
                    : 'Tinggi (cm)'}
                </label>
                <input
                  id="height-cm"
                  type="number"
                  inputMode="decimal"
                  min={10}
                  max={isSkylightMode ? 1500 : 800}
                  value={draft.heightCm || ''}
                  onChange={(e) => onChangeDraft({ heightCm: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 text-base font-mono font-medium tabular-nums bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="qty-unit" className="block text-xs font-medium text-[#525B6B] mb-1.5">
                  Jumlah (unit)
                </label>
                <input
                  id="qty-unit"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={100}
                  value={draft.qty || ''}
                  onChange={(e) => onChangeDraft({ qty: Math.max(1, Number(e.target.value)) })}
                  className="w-full px-3 py-2.5 text-base font-mono font-medium tabular-nums bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#525B6B] mb-1.5">
                Tipe Pemasangan
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#EEF0F4] rounded-lg">
                <button
                  type="button"
                  onClick={() => onChangeDraft({ mountType: 'outside' })}
                  className={`py-2 px-3 text-xs font-medium rounded-md transition-colors ${
                    draft.mountType === 'outside'
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Luar Kusen (Outside Mount)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDraft({ mountType: 'inside' })}
                  className={`py-2 px-3 text-xs font-medium rounded-md transition-colors ${
                    draft.mountType === 'inside'
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Dalam Kusen (Inside Mount)
                </button>
              </div>
            </div>
          </section>

          {/* 02. Pilihan Produk & Spesifikasi */}
          <section className="bg-white border border-[#E2E5EC] rounded-lg p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <h2 className="text-sm font-semibold text-[#141921]">
                02. Pilih Kain / Jenis Blinds
              </h2>

              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-lg w-fit overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    !isAnyMatrixMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Umum
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: true,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isRollerMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Roller
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: true,
                      isRollerOutdoor: true,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      rollerRowId: isSergeFerrariRow(selectedRollerRow)
                        ? selectedRollerRow.id
                        : 'sp-uv-s86',
                      rollerSystemId: OUTDOOR_ROLLER_SYSTEM_IDS.includes(draft.rollerSystemId)
                        ? draft.rollerSystemId
                        : 'jumbo',
                      monsoonWireId: draft.monsoonWireId === 'none' ? 'ss_2.0' : draft.monsoonWireId,
                      monsoonAnchorId:
                        draft.monsoonAnchorId === 'none' ? 'span_6' : draft.monsoonAnchorId,
                      monsoonIncludeSikuL: true,
                      monsoonIncludeHandCrankUnit:
                        draft.rollerOutdoorOperation === 'manual_crank'
                          ? true
                          : draft.monsoonIncludeHandCrankUnit,
                      monsoonHandCrankStick:
                        draft.rollerOutdoorOperation === 'manual_crank' &&
                        draft.monsoonHandCrankStick === 'none'
                          ? '1.5m'
                          : draft.monsoonHandCrankStick,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isRollerOutdoorMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Roller Outdoor
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: true,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isVerticalMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Vertical
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: true,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isVenetianMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Venetian
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: true,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isWoodenMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Wooden
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: true,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isZebraMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Zebra
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: true,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isMonsoonMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Monsoon
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: true,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isPvcStripMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  PVC Strip
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: true,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isSkylightMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Skylight
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: true,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isJipprollMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Jipproll
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: true,
                      useAwningMatrix: false,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isHnhMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  H&amp;H
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: true,
                      useKanopiMatrix: false,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isAwningMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Awning
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      useRollerMatrix: false,
                      isRollerOutdoor: false,
                      useVerticalMatrix: false,
                      useVenetianMatrix: false,
                      useWoodenMatrix: false,
                      useZebraMatrix: false,
                      useMonsoonMatrix: false,
                      usePvcStripMatrix: false,
                      useSkylightMatrix: false,
                      useJipprollMatrix: false,
                      useHnhMatrix: false,
                      useAwningMatrix: false,
                      useKanopiMatrix: true,
                      customFabricColor: null,
                    })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isKanopiMode
                      ? 'bg-white text-[#141921] shadow-xs'
                      : 'text-[#525B6B] hover:text-[#141921]'
                  }`}
                >
                  Kanopi
                </button>
              </div>
            </div>

            {(isRollerMode || isRollerOutdoorMode || isVerticalMode || isVenetianMode || isWoodenMode || isZebraMode) ? (
              <InteriorMatrixForms
                draft={draft}
                onChangeDraft={onChangeDraft}
                settings={settings}
                calc={calc}
                isRollerMode={isRollerMode}
                isRollerOutdoorMode={isRollerOutdoorMode}
                isVerticalMode={isVerticalMode}
                isVenetianMode={isVenetianMode}
                isWoodenMode={isWoodenMode}
                isZebraMode={isZebraMode}
                matrixSearch={matrixSearch}
                setMatrixSearch={setMatrixSearch}
                verticalSearch={verticalSearch}
                setVerticalSearch={setVerticalSearch}
                showSemiOutdoor={showSemiOutdoor}
                setShowSemiOutdoor={setShowSemiOutdoor}
                filteredRollerRows={filteredRollerRows}
                selectedRollerRow={selectedRollerRow}
                filteredVerticalRows={filteredVerticalRows}
                selectedVerticalRow={selectedVerticalRow}
                venetianVariantsInGroup={venetianVariantsInGroup}
                selectedVenetianVariant={selectedVenetianVariant}
                selectedWoodenVariant={selectedWoodenVariant}
                selectedZebraFamily={selectedZebraFamily}
                zebraRowsInFamily={zebraRowsInFamily}
                selectedZebraRow={selectedZebraRow}
                effectiveZebraSystemId={effectiveZebraSystemId}
              />
            ) : (
              <OutdoorMatrixForms
                draft={draft}
                onChangeDraft={onChangeDraft}
                settings={settings}
                calc={calc}
                catalog={catalog}
                selectedProduct={selectedProduct}
                sheerProducts={sheerProducts}
                selectedSheer={selectedSheer}
                isCurtain={isCurtain}
                isBoxAllowed={isBoxAllowed}
                isMonsoonMode={isMonsoonMode}
                isPvcStripMode={isPvcStripMode}
                isSkylightMode={isSkylightMode}
                isJipprollMode={isJipprollMode}
                isHnhMode={isHnhMode}
                isAwningMode={isAwningMode}
                isKanopiMode={isKanopiMode}
                monsoonMatch={monsoonMatch}
                pvcStripCount={pvcStripCount}
                skylightBackingCount={skylightBackingCount}
                skylightMatch={skylightMatch}
                jipprollSpec={jipprollSpec}
                jipprollFabricOptions={jipprollFabricOptions}
                jipprollTube78Forced={jipprollTube78Forced}
                hnhHomeCatalogList={hnhHomeCatalogList}
                hnhHomeProduct={hnhHomeProduct}
                hnhTotalTrackM={hnhTotalTrackM}
                awningMatch={awningMatch}
                kanopiLipatMatch={kanopiLipatMatch}
                kanopiPermanenModel={kanopiPermanenModel}
                kanopiPermanenVol={kanopiPermanenVol}
              />
            )}

            {/* Install toggle + field note */}
            <div className="pt-3 border-t border-[#E2E5EC] space-y-3">
              {!isSkylightMode && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.includeInstall}
                    onChange={(e) => onChangeDraft({ includeInstall: e.target.checked })}
                    className="accent-[#1E5C53] w-4 h-4"
                  />
                  <span className="text-xs">
                    <span className="font-semibold text-[#141921]">Jasa Pemasangan</span>
                    <span className="text-[#525B6B] ml-1.5 tabular-nums">
                      ({isMonsoonMode && draft.rollerInstallMode === 'per_m2'
                        ? `${formatRupiah(MONSOON_ADDONS.installPerSetNetto)}/set`
                        : isPvcStripMode && draft.rollerInstallMode === 'per_m2'
                        ? `${formatRupiah(PVC_STRIP_PRICES.installRatePerM2Netto)}/m² (min. ${PVC_STRIP_PRICES.installMinM2} m²)`
                        : isJipprollMode && draft.rollerInstallMode === 'per_m2'
                        ? `${formatRupiah(JIPPROLL_INSTALL_RATE_PER_M2_NETTO)}/m² (min. ${jipprollSpec.minInstallVolM2} m² netto)`
                        : isHnhMode && draft.rollerInstallMode === 'per_m2'
                        ? `${formatRupiah(HNH_COMMON_COMPONENTS.installRatePerMNetto)}/m' (min. ${HNH_COMMON_COMPONENTS.installMinM} m' netto)`
                        : isAwningMode && draft.rollerInstallMode === 'per_m2'
                        ? `${formatRupiah(AWNING_COMPONENTS.installRatePerM2Netto)}/m² (min. ${AWNING_COMPONENTS.installMinM2} m² netto)`
                        : isKanopiMode && draft.rollerInstallMode === 'per_m2'
                        ? `${formatRupiah(KANOPI_COMMON.installRatePerM2Netto)}/m² (min. ${KANOPI_COMMON.installMinM2} m² netto)`
                        : isAnyMatrixMode && draft.rollerInstallMode === 'per_m2'
                        ? `${formatRupiah(settings.rollerInstallRatePerM2)}/m²`
                        : `${formatRupiah(settings.installFeePerUnit)}/unit`})
                    </span>
                  </span>
                </label>

                {isAnyMatrixMode && draft.includeInstall && (
                  <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded text-[11px]">
                    <button
                      type="button"
                      onClick={() => onChangeDraft({ rollerInstallMode: 'per_m2' })}
                      className={`px-2 py-0.5 rounded font-medium ${
                        draft.rollerInstallMode === 'per_m2'
                          ? 'bg-white text-[#141921] shadow-xs'
                          : 'text-[#525B6B]'
                      }`}
                    >
                      {isMonsoonMode ? 'Per set' : 'Per m²'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeDraft({ rollerInstallMode: 'per_unit' })}
                      className={`px-2 py-0.5 rounded font-medium ${
                        draft.rollerInstallMode === 'per_unit'
                          ? 'bg-white text-[#141921] shadow-xs'
                          : 'text-[#525B6B]'
                      }`}
                    >
                      Per unit
                    </button>
                  </div>
                )}
              </div>
              )}

              <div>
                <label htmlFor="win-notes" className="block text-xs font-medium text-[#525B6B] mb-1">
                  Catatan Survei Lapangan
                </label>
                <input
                  id="win-notes"
                  type="text"
                  value={draft.notes}
                  onChange={(e) => onChangeDraft({ notes: e.target.value })}
                  placeholder="Misal: rantai kanan, plafon gipsum perlu fischer, sisa lantai 2 cm..."
                  className="w-full px-3 py-2 text-sm bg-[#FAFBFC] border border-[#D4D8E1] rounded-lg focus:border-[#1E5C53] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Live Visualizer + Calculation Summary */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          <WindowVisualizer
            widthCm={draft.widthCm}
            heightCm={draft.heightCm}
            mountType={draft.mountType}
            product={visualizerProduct}
            curtainStyle={draft.curtainStyle}
            pleatRatio={draft.pleatRatio}
            includeSheer={
              !isAnyMatrixMode && selectedProduct.category === 'gorden' && draft.includeSheer
            }
            sheerProduct={selectedSheer}
            includeRail={!isAnyMatrixMode && draft.includeRail}
            includeBoxCover={
              isRollerMode || isRollerOutdoorMode
                ? draft.rollerSystemId === 'cover_box'
                : isZebraMode
                ? effectiveZebraSystemId !== 'eco_slim' && effectiveZebraSystemId !== 'fabric_only'
                : isVerticalMode || isVenetianMode || isWoodenMode || isMonsoonMode || isPvcStripMode
                ? false
                : draft.includeBoxCover
            }
            slatWidthMm={
              isVenetianMode
                ? selectedVenetianVariant.slatWidthMm
                : isWoodenMode
                ? selectedWoodenVariant.slatWidthMm
                : undefined
            }
            zebraFamily={isZebraMode ? draft.zebraFamily : undefined}
            isMonsoon={isMonsoonMode}
            isRollerOutdoor={isRollerOutdoorMode}
            outdoorOperation={isRollerOutdoorMode ? draft.rollerOutdoorOperation : undefined}
            onChangeOutdoorOperation={
              isRollerOutdoorMode
                ? (op) =>
                    onChangeDraft({
                      rollerOutdoorOperation: op,
                      ...(op === 'manual_crank'
                        ? {
                            monsoonIncludeHandCrankUnit: true,
                            monsoonHandCrankStick:
                              draft.monsoonHandCrankStick === 'none'
                                ? '1.5m'
                                : draft.monsoonHandCrankStick,
                          }
                        : {}),
                    })
                : undefined
            }
            monsoonModel={
              isMonsoonMode
                ? draft.monsoonMode === 'grid'
                  ? 'roman'
                  : 'roller'
                : undefined
            }
            onChangeMonsoonModel={
              isMonsoonMode
                ? (model) => {
                    if (model === 'roman') {
                      onChangeDraft({ monsoonMode: 'grid' });
                    } else if (draft.monsoonWireId === 'none' && draft.monsoonAnchorId === 'none') {
                      onChangeDraft({
                        monsoonMode:
                          draft.monsoonMode === 'roller_xl' ? 'roller_xl' : 'roller_oversize',
                        monsoonWireId: 'ss_2.0',
                        monsoonAnchorId: 'span_6',
                        monsoonIncludeSikuL: true,
                      });
                    } else {
                      onChangeDraft({
                        monsoonMode:
                          draft.monsoonMode === 'roller_xl' ? 'roller_xl' : 'roller_oversize',
                      });
                    }
                  }
                : undefined
            }
            monsoonBackingCount={
              isMonsoonMode ? getMonsoonBackingCount(draft.heightCm) : undefined
            }
            isPvcStrip={isPvcStripMode}
            pvcStripModel={isPvcStripMode ? draft.pvcStripModel : undefined}
            onChangePvcStripModel={
              isPvcStripMode
                ? (model) => onChangeDraft({ pvcStripModel: model })
                : undefined
            }
            pvcStripCount={isPvcStripMode ? pvcStripCount : undefined}
            pvcStripIncludeCoverPlate={
              isPvcStripMode ? draft.pvcStripIncludeCoverPlate : undefined
            }
            pvcStripIncludeBottomCover={
              isPvcStripMode ? draft.pvcStripIncludeBottomCover : undefined
            }
            isSkylight={isSkylightMode}
            skylightModel={isSkylightMode ? draft.skylightModel : undefined}
            onChangeSkylightModel={
              isSkylightMode
                ? (model) => onChangeDraft({ skylightModel: model })
                : undefined
            }
            skylightBackingCount={
              isSkylightMode && draft.skylightModel === 'roman'
                ? skylightBackingCount
                : undefined
            }
            skylightIsMotorized={
              isSkylightMode
                ? draft.skylightModel === 'flat' ||
                  draft.skylightRomanOperation === 'motorized'
                : undefined
            }
            isJipproll={isJipprollMode}
            jipprollModel={isJipprollMode ? draft.jipprollModel : undefined}
            onChangeJipprollModel={
              isJipprollMode
                ? (model) => onChangeDraft({ jipprollModel: model })
                : undefined
            }
            jipprollIsMotorized={
              isJipprollMode ? draft.jipprollOperation === 'motorized' : undefined
            }
            isHnh={isHnhMode}
            hnhShape={isHnhMode ? draft.hnhShape : undefined}
            onChangeHnhShape={
              isHnhMode
                ? (shape) =>
                    onChangeDraft({
                      hnhShape: shape,
                      hnhCurvedQty: shape === 'u_type' ? 2 : shape === 'l_type' ? 1 : 0,
                      hnhCurvedRailId:
                        shape === 'straight'
                          ? 'none'
                          : draft.hnhCurvedRailId === 'none'
                          ? 'r45'
                          : draft.hnhCurvedRailId,
                    })
                : undefined
            }
            hnhProfileLabel={isHnhMode ? hnhProfile.shortName : undefined}
            hnhHasMeshTop={
              isHnhMode ? draft.hnhFabricMode === 'hospital_custom' : undefined
            }
            hnhSideDepthCm={
              isHnhMode && draft.hnhShape !== 'straight' ? draft.hnhSideDepthCm : undefined
            }
            hnhHasPipes={
              isHnhMode ? draft.hnhPipeId !== 'none' && draft.hnhPipeQty > 0 : undefined
            }
            isAwning={isAwningMode}
            awningValanceStyle={isAwningMode ? draft.awningValanceStyle : undefined}
            onChangeAwningValanceStyle={
              isAwningMode ? (s) => onChangeDraft({ awningValanceStyle: s }) : undefined
            }
            awningStriped={isAwningMode ? draft.awningStripedPattern : undefined}
            onChangeAwningStriped={
              isAwningMode ? (v) => onChangeDraft({ awningStripedPattern: v }) : undefined
            }
            awningHasBoxCover={isAwningMode ? draft.awningIncludeBoxCover : undefined}
            awningIsMotorized={
              isAwningMode ? draft.awningOperation === 'motorized' : undefined
            }
            isKanopi={isKanopiMode}
            kanopiKind={isKanopiMode ? draft.kanopiKind : undefined}
            kanopiLipatModel={isKanopiMode ? draft.kanopiLipatModel : undefined}
            onChangeKanopiLipatModel={
              isKanopiMode ? (m) => onChangeDraft({ kanopiLipatModel: m }) : undefined
            }
            kanopiPermanenModel={isKanopiMode ? draft.kanopiPermanenModel : undefined}
            onChangeKanopiPermanenModel={
              isKanopiMode ? (m) => onChangeDraft({ kanopiPermanenModel: m }) : undefined
            }
            kanopiFrameLabel={isKanopiMode ? kanopiFrameSpec.shortLabel : undefined}
            kanopiPipingWhite={isKanopiMode ? draft.kanopiPipingWhite : undefined}
            onChangeKanopiPipingWhite={
              isKanopiMode ? (v) => onChangeDraft({ kanopiPipingWhite: v }) : undefined
            }
            kanopiSideHeightCm={isKanopiMode ? draft.kanopiSideHeightCm : undefined}
            kanopiSlopeDepthCm={isKanopiMode ? draft.kanopiSlopeDepthCm : undefined}
            venetianColorCombo={
              isVenetianMode ? draft.venetianColorCombo : undefined
            }
            onChangeVenetianColorCombo={
              isVenetianMode
                ? (combo) => onChangeDraft({ venetianColorCombo: combo })
                : undefined
            }
            fabricColorOverride={draft.customFabricColor}
            onChangeFabricColor={(hex) => onChangeDraft({ customFabricColor: hex })}
          />

          <SummaryCard
            draft={draft}
            calc={calc}
            activeProject={activeProject}
            showCostMargin={showCostMargin}
            isCurtain={isCurtain}
            isRollerMode={isRollerMode}
            isRollerOutdoorMode={isRollerOutdoorMode}
            isVerticalMode={isVerticalMode}
            isVenetianMode={isVenetianMode}
            isWoodenMode={isWoodenMode}
            isZebraMode={isZebraMode}
            isMonsoonMode={isMonsoonMode}
            isPvcStripMode={isPvcStripMode}
            isSkylightMode={isSkylightMode}
            isJipprollMode={isJipprollMode}
            isHnhMode={isHnhMode}
            isAwningMode={isAwningMode}
            isKanopiMode={isKanopiMode}
            selectedRollerRow={selectedRollerRow}
            selectedVerticalRow={selectedVerticalRow}
            selectedZebraFamily={selectedZebraFamily}
            selectedZebraRow={selectedZebraRow}
            jipprollSpec={jipprollSpec}
            onSaveToProject={handleSaveToProject}
          />
        </div>
      </div>
    </div>
  );
}
