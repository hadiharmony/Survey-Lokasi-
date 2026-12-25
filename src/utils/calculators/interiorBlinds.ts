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
  WoodenVariant,
  ZebraMatrixRow,
  ZebraSystemId,
} from "../../types/gorden";
import {
  MONSOON_ADDONS,
  MONSOON_ANCHORS,
  MONSOON_HAND_CRANK_STICKS,
  MONSOON_TUBES,
  MONSOON_WIRES,
} from "../../data/monsoonMatrix";
import {
  ROLLER_OUTDOOR_MOTOR_INSTALL_NETTO,
  ROLLER_OUTDOOR_MOTOR_OPTIONS,
  SHARPPOINT_SYSTEMS,
  applyDiscount,
  getRollerSystem,
  isSergeFerrariRow,
} from "../../data/rollerMatrix";
import { VERTICAL_ADDONS, getVerticalSystem } from "../../data/verticalMatrix";
import { VENETIAN_ADDONS, getVenetianGroup } from "../../data/venetianMatrix";
import { WOODEN_ADDONS } from "../../data/woodenMatrix";
import { ZEBRA_ADDONS, getZebraFamily, getZebraSystem } from "../../data/zebraMatrix";
import { finalizeResult, formatNumber } from "./shared";

export function calculateSharpPointRoller(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  row: RollerMatrixRow;
  systemId: RollerSystemId;
  fabricCode?: string;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 100);
  const hCm = Math.max(10, Number(input.heightCm) || 100);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const actualAreaM2 = wM * hM * qty;
  const unitAreaM2 = wM * hM;
  const sys = getRollerSystem(input.systemId);
  const rawUnitPrice = input.row.prices[input.systemId];
  const sellUnit = applyDiscount(rawUnitPrice, input.settings.rollerClientDiscountPct);
  const costUnit = applyDiscount(rawUnitPrice, input.settings.rollerDealerDiscountPct);

  const warnings: string[] = [];
  let recommendedSystemId: RollerSystemId | undefined;

  // Dimension limits check from brochure header
  if (sys.maxWidthCm && wCm > sys.maxWidthCm) {
    warnings.push(`Lebar ${wCm} cm melebihi batas sistem ${sys.shortName} (maks ${sys.maxWidthCm} cm).`);
  }
  if (sys.maxHeightCm && hCm > sys.maxHeightCm) {
    warnings.push(`Tinggi ${hCm} cm melebihi batas sistem ${sys.shortName} (maks ${sys.maxHeightCm} cm).`);
  }
  if (sys.minWidthCm && wCm < sys.minWidthCm) {
    warnings.push(`Lebar ${wCm} cm di bawah batas minimum ${sys.shortName} (min ${sys.minWidthCm} cm).`);
  }
  if (sys.maxVolSqm && unitAreaM2 > sys.maxVolSqm) {
    warnings.push(`Luas ${formatNumber(unitAreaM2, 2)} m² melebihi kapasitas maks ${sys.shortName} (${sys.maxVolSqm} m²).`);
  }

  if (warnings.length > 0 && !input.row.isSystemOnly) {
    const candidate = SHARPPOINT_SYSTEMS.find(
      (s) =>
        s.id !== input.systemId &&
        (!s.maxWidthCm || wCm <= s.maxWidthCm) &&
        (!s.maxHeightCm || hCm <= s.maxHeightCm) &&
        (!s.minWidthCm || wCm >= s.minWidthCm) &&
        (!s.maxVolSqm || unitAreaM2 <= s.maxVolSqm) &&
        s.id !== 'windproof' &&
        s.id !== 'fabric_only' &&
        s.id !== 'cover_box'
    );
    if (candidate) recommendedSystemId = candidate.id;
  }

  let billingQty = 0;
  let breakdownText = '';

  if (input.row.isSystemOnly) {
    if (input.systemId === 'windproof') {
      billingQty = Math.round(Math.max(1.6, wM) * qty * 100) / 100;
      breakdownText = `System Only Windproof ${formatNumber(billingQty, 2)} mL (min. L 1,6 m)`;
    } else if (input.systemId === 'fabric_only') {
      billingQty = Math.round(Math.max(1.6, hM) * qty * 100) / 100;
      breakdownText = `System Only Fabric ${formatNumber(billingQty, 2)} mT (min. 1,6 mT)`;
    } else {
      billingQty = Math.round(Math.max(1.6, wM) * qty * 100) / 100;
      breakdownText = `System Only ${sys.shortName} ${formatNumber(billingQty, 2)} m (min. L 1,6 m)`;
    }
  } else if (input.systemId === 'fabric_only') {
    const effArea = Math.max(1.6, Math.max(1, wM) * Math.max(1.6, hM));
    billingQty = Math.round(effArea * qty * 100) / 100;
    breakdownText = `${sys.shortName} ${formatNumber(billingQty, 2)} m² (min. 1,00×1,60 = 1,60 m²)`;
  } else if (input.systemId === 'jumbo') {
    const effW = Math.max(1, wM);
    const effH = Math.max(3, hM);
    billingQty = Math.round(effW * effH * qty * 100) / 100;
    breakdownText = `Jumbo ${formatNumber(billingQty, 2)} m² (min. 1,00×3,00 = 3,00 m²/unit)`;
  } else {
    const effW = Math.max(1, wM);
    const effH = Math.max(1, hM);
    billingQty = Math.round(effW * effH * qty * 100) / 100;
    breakdownText = `${sys.shortName} ${formatNumber(billingQty, 2)} m² (min. 1,00 m²/unit)`;
  }

  const materialSell = Math.round(billingQty * sellUnit);
  const materialCost = Math.round(billingQty * costUnit);

  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const installArea = Math.max(input.settings.rollerInstallMinM2, actualAreaM2);
      installSell = Math.round(installArea * input.settings.rollerInstallRatePerM2);
      installCost = Math.round(installSell * 0.75);
      if (actualAreaM2 < input.settings.rollerInstallMinM2) {
        breakdownText += ` · Pasang min. ${input.settings.rollerInstallMinM2} m²`;
      }
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  return finalizeResult({
    actualAreaM2,
    billingQty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: input.systemId === 'cover_box' ? Math.ceil(Math.max(1, wM) * qty * 10) / 10 : 0,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount: Math.max(2, Math.ceil(wM) + 1) * qty,
    materialSell,
    materialCost,
    sheerSell: 0,
    sheerCost: 0,
    railSell: 0,
    railCost: 0,
    sewingSell: 0,
    sewingCost: 0,
    installSell,
    installCost,
    breakdownText,
    warnings: warnings.length > 0 ? warnings : undefined,
    recommendedSystemId,
  });
}

export function calculateSharpPointRollerOutdoor(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  row: RollerMatrixRow;
  systemId: RollerSystemId;
  fabricCode?: string;
  operation: RollerOutdoorOperation;
  motorOption: RollerOutdoorMotorOption;
  includeMotorInstall: boolean;
  tubeId: MonsoonTubeId;
  includeHandCrankUnit: boolean;
  handCrankStick: MonsoonHandCrankStickId;
  wireId: MonsoonWireId;
  anchorId: MonsoonAnchorId;
  includeSikuL: boolean;
  includeBracketIdler: boolean;
  includeCarabiner: boolean;
  bottomGuideId: MonsoonBottomGuideId;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const base = calculateSharpPointRoller({
    widthCm: input.widthCm,
    heightCm: input.heightCm,
    qty: input.qty,
    row: input.row,
    systemId: input.systemId,
    fabricCode: input.fabricCode,
    includeInstall: input.includeInstall,
    installMode: input.installMode,
    settings: input.settings,
  });

  const wCm = Math.max(10, Number(input.widthCm) || 100);
  const hCm = Math.max(10, Number(input.heightCm) || 100);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const lineCount = 2; // kiri + kanan kawat sling outdoor
  const totalWireMeters = Math.round(lineCount * hM * qty * 100) / 100;

  let rawAddons = 0;
  let rawMotorAddons = 0;
  let nettoAddons = 0;
  const addonTags: string[] = [];
  const warnings: string[] = [...(base.warnings || [])];

  if (!isSergeFerrariRow(input.row)) {
    warnings.push(
      'Rekomendasi: untuk Roller Blinds Outdoor, sangat disarankan menggunakan kain seri Serge Ferrari agar tahan UV, hujan, dan cuaca luar ruangan.'
    );
  }
  if (input.wireId === 'none' && input.anchorId === 'none' && input.bottomGuideId !== 'ss_pipe_guide') {
    warnings.push(
      'Belum ada komponen wire sling / side guide outdoor yang dipilih. Disarankan menambahkan Kawat Sling Stainless + Angkur agar unit tidak goyang saat tertiup angin.'
    );
  }

  // Operation mode: Manual (Hand Crank + Control Hal. 3) vs Motorized System (Motor + Remote)
  let opLabel = '';
  if (input.operation === 'motorized') {
    const motor =
      ROLLER_OUTDOOR_MOTOR_OPTIONS.find((m) => m.id === input.motorOption) ||
      ROLLER_OUTDOOR_MOTOR_OPTIONS[0];
    rawMotorAddons += motor.pricePerUnit * qty;
    addonTags.push(`${motor.label} (${qty} unit)`);
    if (input.includeMotorInstall) {
      nettoAddons += ROLLER_OUTDOOR_MOTOR_INSTALL_NETTO * qty;
      addonTags.push('Pasang Motorized (netto)');
    }
    opLabel = `Motorized (${motor.label})`;
  } else {
    opLabel = 'Manual (Hand Crank)';
    if (input.includeHandCrankUnit) {
      rawAddons += MONSOON_ADDONS.handCrankControlUnit * qty;
      addonTags.push('Hand Crank Unit');
    }
    if (input.handCrankStick !== 'none') {
      const stick = MONSOON_HAND_CRANK_STICKS.find((s) => s.id === input.handCrankStick);
      if (stick && stick.pricePerPcs > 0) {
        rawAddons += stick.pricePerPcs * qty;
        addonTags.push(stick.label);
      }
    }
    if (!input.includeHandCrankUnit && input.handCrankStick === 'none') {
      warnings.push(
        'Mode Manual dipilih tanpa Hand Crank Control Unit maupun tongkat engkol (Hal. 3).'
      );
    }
  }

  if (input.tubeId !== 'none') {
    const tube = MONSOON_TUBES.find((t) => t.id === input.tubeId);
    if (tube && tube.pricePerMeter > 0) {
      rawAddons += Math.round(tube.pricePerMeter * Math.max(1, wM) * qty);
      addonTags.push(tube.label);
    }
  }

  if (input.wireId !== 'none') {
    const wire = MONSOON_WIRES.find((w) => w.id === input.wireId);
    if (wire && wire.pricePerMeter > 0) {
      rawAddons += Math.round(wire.pricePerMeter * totalWireMeters);
      addonTags.push(`${wire.label} (${formatNumber(totalWireMeters, 1)} m¹)`);
    }
  }

  if (input.anchorId !== 'none') {
    const anchor = MONSOON_ANCHORS.find((a) => a.id === input.anchorId);
    if (anchor && anchor.pricePerLine > 0) {
      const anchorQty = lineCount * qty;
      rawAddons += anchor.pricePerLine * anchorQty;
      addonTags.push(`${anchor.shortLabel} (${anchorQty} pcs)`);
    }
  }

  if (input.includeSikuL) {
    const sikuQty = lineCount * 2 * qty;
    rawAddons += MONSOON_ADDONS.sikuLStainlessPerPcs * sikuQty;
    addonTags.push(`Siku L SS (${sikuQty} pcs)`);
  }

  if (input.includeBracketIdler) {
    rawAddons +=
      (MONSOON_ADDONS.mountBracketPerPcs +
        MONSOON_ADDONS.bracketIdlerPerPcs +
        MONSOON_ADDONS.idlerTube65PerPcs) *
      qty;
    addonTags.push('Bracket & Idler Set');
  }

  if (input.includeCarabiner) {
    const pairQty = lineCount * qty;
    rawAddons +=
      (MONSOON_ADDONS.carabinerHookPerPcs + MONSOON_ADDONS.ringDPerPcs) * pairQty;
    addonTags.push(`Carabiner + Ring D (${pairQty} psg)`);
  }

  if (input.bottomGuideId === 'end_cup_nylon') {
    rawAddons += MONSOON_ADDONS.endCupNylonPerPcs * 2 * qty;
    addonTags.push(`End Cup Nylon (${2 * qty} pcs)`);
  } else if (input.bottomGuideId === 'end_cup_ss') {
    rawAddons += MONSOON_ADDONS.endCupSsPerPcs * 2 * qty;
    addonTags.push(`End Cup SS (${2 * qty} pcs)`);
  } else if (input.bottomGuideId === 'ss_pipe_guide') {
    const pipeCost = Math.round(MONSOON_ADDONS.pipe125PerMeter * wM * qty);
    const endCupCost = MONSOON_ADDONS.endCup125SsPerPcs * 2 * qty;
    const guideCost = Math.round(MONSOON_ADDONS.sideGuidePipe05PerMeter * hM * 2 * qty);
    rawAddons += pipeCost + endCupCost + guideCost;
    addonTags.push('Bottom Pipe 1.25" + Side Guide 0.5"');
  }

  const addonsSell =
    applyDiscount(rawAddons, input.settings.rollerClientDiscountPct) +
    applyDiscount(rawMotorAddons, input.settings.rollerMotorizedClientDiscountPct) +
    nettoAddons;
  const addonsCost =
    applyDiscount(rawAddons + rawMotorAddons, input.settings.rollerDealerDiscountPct) +
    Math.round(nettoAddons * 0.78);

  return finalizeResult({
    actualAreaM2: base.actualAreaM2,
    billingQty: base.billingQty,
    fabricMetersMain: base.fabricMetersMain,
    fabricMetersSheer: base.fabricMetersSheer,
    railMetersMain: base.railMetersMain,
    railMetersSheer: base.railMetersSheer,
    ringsOrHooks: base.ringsOrHooks,
    bracketsCount: base.bracketsCount,
    materialSell: base.materialSell,
    materialCost: base.materialCost,
    sheerSell: 0,
    sheerCost: 0,
    railSell: 0,
    railCost: 0,
    sewingSell: 0,
    sewingCost: 0,
    addonsSell,
    addonsCost,
    addonsLabel: addonTags.join(', '),
    installSell: base.installSell,
    installCost: base.installCost,
    breakdownText: `Roller Outdoor · ${opLabel} · ${input.row.label} · ${base.breakdownText}`,
    warnings: warnings.length > 0 ? warnings : undefined,
    recommendedSystemId: base.recommendedSystemId,
  });
}

export function calculateSharpPointVertical(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  row: VerticalMatrixRow;
  systemId: VerticalSystemId;
  slatSize: VerticalSlatSize;
  fabricCode?: string;
  wandControl: boolean;
  sloped: boolean;
  curved: boolean;
  motorOption: VerticalMotorOption;
  addRemote: boolean;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 100);
  const hCm = Math.max(10, Number(input.heightCm) || 100);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const actualAreaM2 = wM * hM * qty;

  const effectiveSystemId: VerticalSystemId =
    input.row.isSystemOnly && input.systemId === 'fabric_only'
      ? 'box_og'
      : input.systemId;
  const sys = getVerticalSystem(effectiveSystemId);

  let rawUnitPrice = input.row.prices[effectiveSystemId];
  const warnings: string[] = [];

  if (
    !input.row.isSystemOnly &&
    effectiveSystemId === 'fabric_only' &&
    input.slatSize === '90mm'
  ) {
    rawUnitPrice = Math.round(
      rawUnitPrice * (1 + VERTICAL_ADDONS.slat90MarkupPct / 100)
    );
  }

  if (input.curved && input.slatSize !== '90mm' && !input.row.isSystemOnly) {
    warnings.push('Rel lengkung Vertical Blinds wajib menggunakan daun (slat) 90mm.');
  }

  const sellUnit = applyDiscount(rawUnitPrice, input.settings.rollerClientDiscountPct);
  const costUnit = applyDiscount(rawUnitPrice, input.settings.rollerDealerDiscountPct);

  let billingQty = 0;
  let breakdownText = '';

  if (input.row.isSystemOnly) {
    billingQty = Math.round(Math.max(1.6, wM) * qty * 100) / 100;
    breakdownText = `System Only ${sys.shortName} ${formatNumber(billingQty, 2)} mL (min. L 1,60 m)`;
  } else if (effectiveSystemId === 'fabric_only') {
    billingQty = Math.round(Math.max(1.0, hM) * qty * 100) / 100;
    breakdownText = `Fabric Only ${input.slatSize} ${formatNumber(billingQty, 2)} mT (min. T 100 cm)`;
  } else {
    const effW = Math.max(1, wM);
    const effH = Math.max(1, hM);
    billingQty = Math.round(effW * effH * qty * 100) / 100;
    breakdownText = `${sys.shortName} ${input.slatSize} ${formatNumber(billingQty, 2)} m²`;
  }

  const materialSell = Math.round(billingQty * sellUnit);
  const materialCost = Math.round(billingQty * costUnit);

  // Add-ons (Complete set only)
  let rawAddons = 0;
  let rawMotorAddons = 0;
  const addonTags: string[] = [];
  const effW = Math.max(1, wM);

  if (!input.row.isSystemOnly && effectiveSystemId !== 'fabric_only') {
    if (input.wandControl) {
      rawAddons += VERTICAL_ADDONS.wandControlPerSet * qty;
      addonTags.push('Wand Control');
    }
    if (input.sloped) {
      rawAddons += Math.round(VERTICAL_ADDONS.slopedPerMeterWidth * effW * qty);
      addonTags.push('Bidang Miring');
    }
    if (input.curved) {
      rawAddons += Math.round(VERTICAL_ADDONS.curvedTrackPerMeterWidth * effW * qty);
      addonTags.push('Rel Lengkung');
    }
    if (input.motorOption !== 'none') {
      rawMotorAddons += Math.round(VERTICAL_ADDONS.motorizedTrackPerMeter * effW * qty);
      rawMotorAddons +=
        (input.motorOption === 'novo_tuya'
          ? VERTICAL_ADDONS.motorNovoTuya
          : VERTICAL_ADDONS.motorNovoRts) * qty;
      addonTags.push(input.motorOption === 'novo_tuya' ? 'Motor TUYA' : 'Motor RTS');
      if (input.addRemote) {
        rawMotorAddons += VERTICAL_ADDONS.remoteA13 * qty;
        addonTags.push('Remote A13');
      }
    }
  }

  const addonsSell =
    applyDiscount(rawAddons, input.settings.rollerClientDiscountPct) +
    applyDiscount(rawMotorAddons, input.settings.rollerMotorizedClientDiscountPct);
  const addonsCost = applyDiscount(
    rawAddons + rawMotorAddons,
    input.settings.rollerDealerDiscountPct
  );

  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const installArea = Math.max(input.settings.rollerInstallMinM2, actualAreaM2);
      installSell = Math.round(installArea * input.settings.rollerInstallRatePerM2);
      installCost = Math.round(installSell * 0.75);
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  return finalizeResult({
    actualAreaM2,
    billingQty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: 0,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount: Math.max(2, Math.ceil(wM) + 1) * qty,
    materialSell,
    materialCost,
    sheerSell: 0,
    sheerCost: 0,
    railSell: 0,
    railCost: 0,
    sewingSell: 0,
    sewingCost: 0,
    addonsSell,
    addonsCost,
    addonsLabel: addonTags.join(', '),
    installSell,
    installCost,
    breakdownText,
    warnings: warnings.length > 0 ? warnings : undefined,
  });
}

export function calculateSharpPointVenetian(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  variant: VenetianVariant;
  colorCombo: VenetianColorCombo;
  holdDownQty: number;
  sloped: boolean;
  motorOption: VenetianMotorOption;
  includeMotorInstall: boolean;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 100);
  const hCm = Math.max(10, Number(input.heightCm) || 100);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const effW = Math.max(1, wM);
  const effH = Math.max(1, hM);
  const actualAreaM2 = wM * hM * qty;
  const billingQty = Math.round(effW * effH * qty * 100) / 100;

  const comboPct =
    input.colorCombo === 'combo_5'
      ? VENETIAN_ADDONS.combo5MarkupPct
      : input.colorCombo === 'combo_3'
      ? VENETIAN_ADDONS.combo3MarkupPct
      : 0;

  const rawPerM2 = Math.round(input.variant.pricelistPerM2 * (1 + comboPct / 100));
  const sellUnit = applyDiscount(rawPerM2, input.settings.rollerClientDiscountPct);
  const costUnit = applyDiscount(rawPerM2, input.settings.rollerDealerDiscountPct);

  const materialSell = Math.round(billingQty * sellUnit);
  const materialCost = Math.round(billingQty * costUnit);

  const grp = getVenetianGroup(input.variant.groupId);
  const comboNote = comboPct > 0 ? ` (+${comboPct}% warna)` : '';
  const breakdownText = `${grp.shortName} ${input.variant.slatName}${comboNote} · ${formatNumber(billingQty, 2)} m²`;

  let rawDiscountableAddons = 0;
  let rawMotorAddons = 0;
  let nettoAddons = 0;
  const addonTags: string[] = [];
  const warnings: string[] = [];

  if (input.holdDownQty > 0) {
    rawDiscountableAddons += input.holdDownQty * VENETIAN_ADDONS.holdDownBracketPerPcs * qty;
    addonTags.push(`Hold-down ${input.holdDownQty * qty} pcs`);
  }
  if (input.sloped) {
    nettoAddons += VENETIAN_ADDONS.slopedComponentPerSetNetto * qty;
    addonTags.push('Bidang Miring');
  }
  if (input.motorOption !== 'none') {
    rawMotorAddons += Math.round(VENETIAN_ADDONS.box50MotorizedPerMeter * effW * qty);
    rawMotorAddons +=
      (input.motorOption === 'novo_tuya'
        ? VENETIAN_ADDONS.motorNovoTuya
        : VENETIAN_ADDONS.motorNovoWt) * qty;
    addonTags.push(input.motorOption === 'novo_tuya' ? 'Motor TUYA' : 'Motor WT');
    if (input.includeMotorInstall) {
      nettoAddons += VENETIAN_ADDONS.motorInstallPerSetNetto * qty;
      addonTags.push('Pasang Motor');
    }
    if (input.variant.slatWidthMm === 25) {
      warnings.push('Motorized Box 50mm dirancang untuk sistem Venetian daun 50mm.');
    }
  }

  const addonsSell =
    applyDiscount(rawDiscountableAddons, input.settings.rollerClientDiscountPct) +
    applyDiscount(rawMotorAddons, input.settings.rollerMotorizedClientDiscountPct) +
    nettoAddons;
  const addonsCost =
    applyDiscount(rawDiscountableAddons + rawMotorAddons, input.settings.rollerDealerDiscountPct) +
    Math.round(nettoAddons * 0.8);

  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const installArea = Math.max(VENETIAN_ADDONS.installMinM2, actualAreaM2);
      installSell = Math.round(installArea * VENETIAN_ADDONS.installRatePerM2Netto);
      installCost = Math.round(installSell * 0.75);
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  return finalizeResult({
    actualAreaM2,
    billingQty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: 0,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount: Math.max(2, Math.ceil(wM) + 1) * qty,
    materialSell,
    materialCost,
    sheerSell: 0,
    sheerCost: 0,
    railSell: 0,
    railCost: 0,
    sewingSell: 0,
    sewingCost: 0,
    addonsSell,
    addonsCost,
    addonsLabel: addonTags.join(', '),
    installSell,
    installCost,
    breakdownText,
    warnings: warnings.length > 0 ? warnings : undefined,
  });
}

export function calculateSharpPointWooden(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  variant: WoodenVariant;
  upgradeBox35: boolean;
  motorOption: WoodenMotorOption;
  includeMotorInstall: boolean;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 100);
  const hCm = Math.max(10, Number(input.heightCm) || 100);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const effW = Math.max(1, wM);
  const effH = Math.max(1, hM);
  const actualAreaM2 = wM * hM * qty;
  const billingQty = Math.round(effW * effH * qty * 100) / 100;

  const sellUnit = applyDiscount(
    input.variant.pricelistPerM2,
    input.settings.rollerClientDiscountPct
  );
  const costUnit = applyDiscount(
    input.variant.pricelistPerM2,
    input.settings.rollerDealerDiscountPct
  );

  const materialSell = Math.round(billingQty * sellUnit);
  const materialCost = Math.round(billingQty * costUnit);

  const breakdownText = `${input.variant.slatName} (${input.variant.systemLabel}) · ${formatNumber(billingQty, 2)} m² (min. 1,00 m²/unit)`;

  let rawDiscountableAddons = 0;
  let rawMotorAddons = 0;
  let nettoAddons = 0;
  const addonTags: string[] = [];
  const warnings: string[] = [];

  if (input.upgradeBox35 && input.variant.slatWidthMm === 27 && input.motorOption === 'none') {
    rawDiscountableAddons += Math.round(WOODEN_ADDONS.upgradeBox27To35PerMeter * effW * qty);
    addonTags.push('Upgrade Box 35mm');
  }

  if (input.motorOption !== 'none') {
    rawMotorAddons += Math.round(WOODEN_ADDONS.box50MotorizedPerMeter * effW * qty);
    rawMotorAddons +=
      (input.motorOption === 'novo_tuya'
        ? WOODEN_ADDONS.motorNovoTuya
        : WOODEN_ADDONS.motorNovoWt) * qty;
    addonTags.push(input.motorOption === 'novo_tuya' ? 'Motor TUYA' : 'Motor WT');
    if (input.includeMotorInstall) {
      nettoAddons += WOODEN_ADDONS.motorInstallPerSetNetto * qty;
      addonTags.push('Pasang Motor');
    }
    if (input.variant.slatWidthMm !== 50) {
      warnings.push('Motorized Box 50mm direkomendasikan untuk slat WPS 50mm.');
    }
  }

  const addonsSell =
    applyDiscount(rawDiscountableAddons, input.settings.rollerClientDiscountPct) +
    applyDiscount(rawMotorAddons, input.settings.rollerMotorizedClientDiscountPct) +
    nettoAddons;
  const addonsCost =
    applyDiscount(rawDiscountableAddons + rawMotorAddons, input.settings.rollerDealerDiscountPct) +
    Math.round(nettoAddons * 0.8);

  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const installArea = Math.max(WOODEN_ADDONS.installMinM2, actualAreaM2);
      installSell = Math.round(installArea * WOODEN_ADDONS.installRatePerM2Netto);
      installCost = Math.round(installSell * 0.75);
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  return finalizeResult({
    actualAreaM2,
    billingQty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: 0,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount: Math.max(2, Math.ceil(wM) + 1) * qty,
    materialSell,
    materialCost,
    sheerSell: 0,
    sheerCost: 0,
    railSell: 0,
    railCost: 0,
    sewingSell: 0,
    sewingCost: 0,
    addonsSell,
    addonsCost,
    addonsLabel: addonTags.join(', '),
    installSell,
    installCost,
    breakdownText,
    warnings: warnings.length > 0 ? warnings : undefined,
  });
}

export function calculateSharpPointZebra(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  row: ZebraMatrixRow;
  systemId: ZebraSystemId;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 100);
  const hCm = Math.max(10, Number(input.heightCm) || 100);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const actualAreaM2 = wM * hM * qty;

  const fam = getZebraFamily(input.row.family);
  const validSystemId: ZebraSystemId =
    input.row.prices[input.systemId] !== undefined
      ? input.systemId
      : fam.defaultSystemId;
  const sys = getZebraSystem(input.row.family, validSystemId);
  const rawPrice = input.row.prices[validSystemId] || 0;

  const sellUnit = applyDiscount(rawPrice, input.settings.rollerClientDiscountPct);
  const costUnit = applyDiscount(rawPrice, input.settings.rollerDealerDiscountPct);

  const warnings: string[] = [];
  let billingQty = 0;
  let breakdownText = '';

  if (input.row.isSystemOnly) {
    // Footnote 3: System only min L 1.60 m (tinggi rantai maks. 2.00 m), billed per m¹ lebar
    const effW = Math.max(ZEBRA_ADDONS.systemOnlyMinWidthM, wM);
    billingQty = Math.round(effW * qty * 100) / 100;
    breakdownText = `${fam.name} System Only · ${sys.shortName} · ${formatNumber(billingQty, 2)} m¹ (min. L 1,60 m)`;
    if (hM > ZEBRA_ADDONS.systemOnlyMaxChainM) {
      warnings.push(
        `Tinggi ${hCm} cm melebihi batas maksimal tinggi rantai System Only (200 cm).`
      );
    }
  } else if (validSystemId === 'fabric_only') {
    // Footnote 4: Fabric only min order L 1.00 x T 1.60 = 1.6 m²
    const effW = Math.max(ZEBRA_ADDONS.fabricOnlyMinWidthM, wM);
    const effH = Math.max(ZEBRA_ADDONS.fabricOnlyMinHeightM, hM);
    billingQty = Math.round(effW * effH * qty * 100) / 100;
    breakdownText = `${fam.name} ${input.row.series} · Fabric Only Double Side · ${formatNumber(billingQty, 2)} m² (min. 1,00×1,60 m)`;
  } else {
    // Footnote 1: Set komplit min L 1.00 x T 1.00 = 1.00 m²
    const effW = Math.max(ZEBRA_ADDONS.minOrderWidthM, wM);
    const effH = Math.max(ZEBRA_ADDONS.minOrderHeightM, hM);
    billingQty = Math.round(effW * effH * qty * 100) / 100;
    breakdownText = `${fam.name} ${input.row.series} · ${sys.shortName} · ${formatNumber(billingQty, 2)} m²`;
  }

  const materialSell = Math.round(billingQty * sellUnit);
  const materialCost = Math.round(billingQty * costUnit);

  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const installArea = Math.max(ZEBRA_ADDONS.installMinM2, actualAreaM2);
      installSell = Math.round(installArea * ZEBRA_ADDONS.installRatePerM2Netto);
      installCost = Math.round(installSell * 0.75);
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  return finalizeResult({
    actualAreaM2,
    billingQty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: 0,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount: Math.max(2, Math.ceil(wM) + 1) * qty,
    materialSell,
    materialCost,
    sheerSell: 0,
    sheerCost: 0,
    railSell: 0,
    railCost: 0,
    sewingSell: 0,
    sewingCost: 0,
    installSell,
    installCost,
    breakdownText,
    warnings: warnings.length > 0 ? warnings : undefined,
  });
}

