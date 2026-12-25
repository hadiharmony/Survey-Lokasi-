import {
  AwningArmId,
  AwningBracketCeilingId,
  AwningOperation,
  BusinessSettings,
  CalculationResult,
  CatalogItem,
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
  SkylightBottomRailId,
  SkylightInstallArea,
  SkylightModel,
  SkylightRomanOperation,
  SkylightTubeId,
  SkylightWireId,
} from "../../types/gorden";
import { applyDiscount } from "../../data/rollerMatrix";
import {
  MONSOON_ADDONS,
  MONSOON_ANCHORS,
  MONSOON_HAND_CRANK_STICKS,
  MONSOON_JOINTS,
  MONSOON_TUBES,
  MONSOON_WIRES,
  getMonsoonWireLineCount,
  matchMonsoonGridCell,
} from "../../data/monsoonMatrix";
import {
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
  getSkylightRomanBackingCount,
  matchSkylightGridCell,
} from "../../data/skylightMatrix";
import {
  JIPPROLL_CONTROLLERS,
  JIPPROLL_INSTALL_RATE_PER_M2_NETTO,
  JIPPROLL_MODELS,
  JIPPROLL_MOTORS,
  JIPPROLL_STICKS,
  JIPPROLL_TUBE_78_PER_METER,
  getJipprollFabricOptions,
} from "../../data/jipprollMatrix";
import {
  HNH_COMMON_COMPONENTS,
  HNH_PROFILES,
  getHnhCurvedRailOptions,
  getHnhPipeOptions,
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
  computeKanopiPermanenVolumeM2,
  getKanopiPermanenModel,
  matchKanopiLipatCell,
} from "../../data/kanopiMatrix";
import { finalizeResult, formatNumber } from "./shared";

export function calculateSharpPointMonsoon(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  mode: MonsoonMode;
  tubeId: MonsoonTubeId;
  jointId: MonsoonJointId;
  jointQty: number;
  includeHandCrankUnit: boolean;
  handCrankStick: MonsoonHandCrankStickId;
  includeDicksonTrim: boolean;
  wireId?: MonsoonWireId;
  anchorId?: MonsoonAnchorId;
  includeSikuL?: boolean;
  includeBracketIdler?: boolean;
  includeCarabiner?: boolean;
  bottomGuideId?: MonsoonBottomGuideId;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 150);
  const hCm = Math.max(10, Number(input.heightCm) || 200);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const actualAreaM2 = wM * hM * qty;
  const warnings: string[] = [];

  let billingQty = 0;
  let rawMaterialTotal = 0;
  let breakdownText = '';

  if (input.mode === 'grid') {
    const matched = matchMonsoonGridCell(wCm, hCm);
    const setPrice = matched.row.prices[matched.col.id];
    rawMaterialTotal = setPrice * qty;
    billingQty = qty;
    breakdownText = `Monsoon ${matched.row.widthLabel} × ${matched.col.label} (${matched.row.hardwareSpec}) · ${qty} set`;
    if (matched.outOfWidth) {
      warnings.push('Lebar melebihi tabel standar 550 cm — gunakan harga tier 4,51–5,50 m sebagai acuan awal.');
    }
    if (matched.outOfHeight) {
      warnings.push('Tinggi melebihi tabel standar 520 cm — gunakan harga tier 7 BR sebagai acuan awal.');
    }
  } else if (input.mode === 'roller_xl') {
    const effW = Math.max(1, wM);
    const effH = Math.max(1, hM);
    billingQty = Math.round(effW * effH * qty * 100) / 100;
    rawMaterialTotal = Math.round(billingQty * MONSOON_ADDONS.rollerXlPerM2);
    breakdownText = `Monsoon Roller XL + Spring (0,6mm PVC) · ${formatNumber(billingQty, 2)} m²`;
    if (wCm > MONSOON_ADDONS.rollerXlMaxWidthCm) {
      warnings.push(
        `Lebar ${wCm} cm melebihi batas Roller XL (${MONSOON_ADDONS.rollerXlMaxWidthCm} cm). Pertimbangkan Roller Type + Spring Oversize.`
      );
    }
    if (hCm > MONSOON_ADDONS.rollerXlMaxHeightCm) {
      warnings.push(
        `Tinggi ${hCm} cm melebihi batas Roller XL (${MONSOON_ADDONS.rollerXlMaxHeightCm} cm).`
      );
    }
  } else {
    // roller_oversize: min width 157 cm (Footnote 2), max 200 x 300 cm sambung press
    const effWCm = Math.max(MONSOON_ADDONS.rollerOversizeMinWidthCm, wCm);
    const effW = effWCm / 100;
    const effH = Math.max(1, hM);
    billingQty = Math.round(effW * effH * qty * 100) / 100;
    rawMaterialTotal = Math.round(billingQty * MONSOON_ADDONS.rollerOversizePerM2);
    breakdownText = `Monsoon Roller + Spring Oversize 50mm · ${formatNumber(billingQty, 2)} m²`;
    if (wCm < MONSOON_ADDONS.rollerOversizeMinWidthCm) {
      warnings.push(
        `Lebar di bawah 157 cm otomatis dihitung minimum ${MONSOON_ADDONS.rollerOversizeMinWidthCm} cm untuk Chain Oversize.`
      );
    }
    if (wCm > MONSOON_ADDONS.rollerOversizeMaxWidthCm) {
      warnings.push(
        `Lebar ${wCm} cm melebihi batas Roller Oversize (${MONSOON_ADDONS.rollerOversizeMaxWidthCm} cm). Pertimbangkan tipe Grid / Backing Bar.`
      );
    }
    if (hCm > MONSOON_ADDONS.rollerOversizeMaxHeightCm) {
      warnings.push(
        `Tinggi ${hCm} cm melebihi batas Roller Oversize (${MONSOON_ADDONS.rollerOversizeMaxHeightCm} cm).`
      );
    }
  }

  const materialSell = applyDiscount(rawMaterialTotal, input.settings.rollerClientDiscountPct);
  const materialCost = applyDiscount(rawMaterialTotal, input.settings.rollerDealerDiscountPct);

  let rawDiscountableAddons = 0;
  let nettoAddons = 0;
  const addonTags: string[] = [];

  if (input.tubeId !== 'none') {
    const tube = MONSOON_TUBES.find((t) => t.id === input.tubeId);
    if (tube && tube.pricePerMeter > 0) {
      rawDiscountableAddons += Math.round(tube.pricePerMeter * Math.max(1, wM) * qty);
      addonTags.push(tube.label);
    }
  }

  if (input.jointId !== 'none' && input.jointQty > 0) {
    const joint = MONSOON_JOINTS.find((j) => j.id === input.jointId);
    if (joint && joint.pricePerPcs > 0) {
      rawDiscountableAddons += joint.pricePerPcs * input.jointQty * qty;
      addonTags.push(`${joint.label} (${input.jointQty * qty} pcs)`);
    }
  }

  if (input.includeHandCrankUnit) {
    rawDiscountableAddons += MONSOON_ADDONS.handCrankControlUnit * qty;
    addonTags.push('Hand Crank Unit');
  }

  if (input.handCrankStick !== 'none') {
    const stick = MONSOON_HAND_CRANK_STICKS.find((s) => s.id === input.handCrankStick);
    if (stick && stick.pricePerPcs > 0) {
      rawDiscountableAddons += stick.pricePerPcs * qty;
      addonTags.push(stick.label);
    }
  }

  if (input.includeDicksonTrim) {
    // Footnote 3: Harga dickson + ongkos kerja /m² dari PVC Clear = Rp 59.000/m² (netto)
    nettoAddons += Math.round(actualAreaM2 * MONSOON_ADDONS.dicksonTrimPerM2Netto);
    addonTags.push('Lis Dickson (netto)');
  }

  // Page 3: Outdoor Wire Sling & Hardware Components
  const lineCount = getMonsoonWireLineCount(wCm, input.mode);
  const totalWireMeters = Math.round(lineCount * hM * qty * 100) / 100;

  if (input.wireId && input.wireId !== 'none') {
    const wire = MONSOON_WIRES.find((w) => w.id === input.wireId);
    if (wire && wire.pricePerMeter > 0) {
      rawDiscountableAddons += Math.round(wire.pricePerMeter * totalWireMeters);
      addonTags.push(`${wire.label} (${formatNumber(totalWireMeters, 1)} m¹)`);
    }
  }

  if (input.anchorId && input.anchorId !== 'none') {
    const anchor = MONSOON_ANCHORS.find((a) => a.id === input.anchorId);
    if (anchor && anchor.pricePerLine > 0) {
      const anchorQty = lineCount * qty;
      rawDiscountableAddons += anchor.pricePerLine * anchorQty;
      addonTags.push(`${anchor.shortLabel} (${anchorQty} pcs)`);
    }
  }

  if (input.includeSikuL) {
    const sikuQty = lineCount * 2 * qty; // atas + bawah per jalur wire
    rawDiscountableAddons += MONSOON_ADDONS.sikuLStainlessPerPcs * sikuQty;
    addonTags.push(`Siku L SS (${sikuQty} pcs)`);
  }

  if (input.includeBracketIdler) {
    // Bracket (243k) + Bracket Idler (150k) + Idler Tube 65mm (175k) per set
    rawDiscountableAddons +=
      (MONSOON_ADDONS.mountBracketPerPcs +
        MONSOON_ADDONS.bracketIdlerPerPcs +
        MONSOON_ADDONS.idlerTube65PerPcs) *
      qty;
    addonTags.push('Bracket & Idler Set');
  }

  if (input.includeCarabiner) {
    const pairQty = lineCount * qty;
    rawDiscountableAddons +=
      (MONSOON_ADDONS.carabinerHookPerPcs + MONSOON_ADDONS.ringDPerPcs) * pairQty;
    addonTags.push(`Carabiner + Ring D (${pairQty} psg)`);
  }

  if (input.bottomGuideId === 'end_cup_nylon') {
    rawDiscountableAddons += MONSOON_ADDONS.endCupNylonPerPcs * 2 * qty;
    addonTags.push(`End Cup Nylon (${2 * qty} pcs)`);
  } else if (input.bottomGuideId === 'end_cup_ss') {
    rawDiscountableAddons += MONSOON_ADDONS.endCupSsPerPcs * 2 * qty;
    addonTags.push(`End Cup SS (${2 * qty} pcs)`);
  } else if (input.bottomGuideId === 'ss_pipe_guide') {
    const pipeCost = Math.round(MONSOON_ADDONS.pipe125PerMeter * wM * qty);
    const endCupCost = MONSOON_ADDONS.endCup125SsPerPcs * 2 * qty;
    const guideCost = Math.round(MONSOON_ADDONS.sideGuidePipe05PerMeter * hM * 2 * qty);
    rawDiscountableAddons += pipeCost + endCupCost + guideCost;
    addonTags.push('Bottom Pipe 1.25" + Side Guide 0.5"');
  }

  const addonsSell =
    applyDiscount(rawDiscountableAddons, input.settings.rollerClientDiscountPct) + nettoAddons;
  const addonsCost =
    applyDiscount(rawDiscountableAddons, input.settings.rollerDealerDiscountPct) +
    Math.round(nettoAddons * 0.78);

  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      // Footnote 4: Biaya pemasangan Monsoon Rp 200.000/set
      installSell = MONSOON_ADDONS.installPerSetNetto * qty;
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

export function calculateSharpPointPvcStrip(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  model: PvcStripModel;
  overlap: PvcStripOverlapId;
  includeCoverPlate: boolean;
  includeBottomCover: boolean;
  includeAssembly: boolean;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(20, Number(input.widthCm) || 120);
  const hCm = Math.max(50, Number(input.heightCm) || 210);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const actualAreaM2 = wM * hM * qty;

  const stripCountPerSet = computePvcStripCount(wCm, input.model, input.overlap);
  const totalStrips = stripCountPerSet * qty;
  // Footnote 1: Jumlah daun x meter linear tinggi
  const totalStripLinearM = Math.round(totalStrips * hM * 100) / 100;

  let rawPvcTotal = 0;
  let rawHardwareTotal = 0;
  let nettoAddons = 0;
  const addonTags: string[] = [];
  const warnings: string[] = [];
  let breakdownText = '';

  if (input.model === 'reguler') {
    const p = PVC_STRIP_PRICES.reguler;
    rawPvcTotal = Math.round(totalStripLinearM * p.pvcClearPerMeterHeight);
    rawHardwareTotal += Math.round(wM * qty * p.headRailSsPerMeterWidth);
    addonTags.push(`Head Rail SS 202 (${formatNumber(wM * qty, 2)} m)`);
    rawHardwareTotal += totalStrips * p.claspSsPerPcs;
    addonTags.push(`Clasp SS 202 (${totalStrips} pcs)`);

    if (input.includeCoverPlate) {
      rawHardwareTotal += Math.round(wM * qty * p.coverPlatePerMeterWidth);
      addonTags.push('Cover Plate');
    }

    const overlapLabel =
      input.overlap === 'overlap_50'
        ? 'overlap 50%'
        : input.overlap === 'none'
        ? 'tanpa overlap'
        : 'overlap 25%';
    breakdownText = `PVC Strip Reguler 20cm (2,5mm · ${overlapLabel}) · ${totalStrips} daun × ${formatNumber(hM, 2)} m = ${formatNumber(totalStripLinearM, 2)} m¹`;
  } else {
    const p = PVC_STRIP_PRICES.magnetic;
    rawPvcTotal = Math.round(totalStripLinearM * p.pvcMagneticPerMeterHeight);
    rawHardwareTotal += Math.round(wM * qty * p.topTrackSsPerMeterWidth);
    addonTags.push(`Top Track SS (${formatNumber(wM * qty, 2)} m)`);
    rawHardwareTotal += totalStrips * p.slatHangerSsPerPcs;
    addonTags.push(`Slat Hanger SS (${totalStrips} pcs)`);

    if (input.includeBottomCover) {
      rawHardwareTotal += totalStrips * p.bottomCoverPerPcs;
      addonTags.push(`Bottom Cover (${totalStrips} pcs)`);
    }

    breakdownText = `PVC Strip Magnetic 35cm · ${totalStrips} daun × ${formatNumber(hM, 2)} m = ${formatNumber(totalStripLinearM, 2)} m¹`;
  }

  if (input.includeAssembly) {
    // Footnote 2: Biaya perakitan Rp 70.000/m lebar (netto)
    nettoAddons += Math.round(wM * qty * PVC_STRIP_PRICES.assemblyPerMeterWidthNetto);
    addonTags.push('Perakitan (netto)');
  }

  const materialSell = applyDiscount(rawPvcTotal, input.settings.rollerClientDiscountPct);
  const materialCost = applyDiscount(rawPvcTotal, input.settings.rollerDealerDiscountPct);
  const addonsSell =
    applyDiscount(rawHardwareTotal, input.settings.rollerClientDiscountPct) + nettoAddons;
  const addonsCost =
    applyDiscount(rawHardwareTotal, input.settings.rollerDealerDiscountPct) +
    Math.round(nettoAddons * 0.78);

  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      // Footnote 3: Biaya pemasangan daerah Jakarta Rp 15.000/m² netto (minimal 15m²)
      const installArea = Math.max(PVC_STRIP_PRICES.installMinM2, actualAreaM2);
      installSell = Math.round(installArea * PVC_STRIP_PRICES.installRatePerM2Netto);
      installCost = Math.round(installSell * 0.75);
      if (actualAreaM2 < PVC_STRIP_PRICES.installMinM2) {
        warnings.push(
          `Pemasangan Jakarta dikenakan minimum ${PVC_STRIP_PRICES.installMinM2} m² (Rp ${formatNumber(
            PVC_STRIP_PRICES.installMinM2 * PVC_STRIP_PRICES.installRatePerM2Netto,
            0
          )} netto).`
        );
      }
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  return finalizeResult({
    actualAreaM2,
    billingQty: totalStripLinearM,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: wM * qty,
    railMetersSheer: 0,
    ringsOrHooks: totalStrips,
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

export function calculateSharpPointSkylight(input: {
  widthCm: number;
  heightCm: number; // Panjang / Length / Kedepan
  qty: number;
  model: SkylightModel;
  fabricId: string;
  motorId: string;
  controllerId: string;
  wireId: SkylightWireId;
  tubeId: SkylightTubeId;
  bottomRailId: SkylightBottomRailId;
  includePulley: boolean;
  includeSideBracket: boolean;
  includeSquareAxle: boolean;
  includeBracketLengthen: boolean;
  includeSquareAxleLengthen: boolean;
  includeBracketTube120: boolean;
  romanOperation: SkylightRomanOperation;
  romanBackingSpacingCm: number;
  romanIncludeHangers: boolean;
  installArea: SkylightInstallArea;
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(40, Number(input.widthCm) || 200);
  const lCm = Math.max(60, Number(input.heightCm) || 400);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const lM = lCm / 100;
  const actualAreaM2 = wM * lM * qty;
  const warnings: string[] = [];

  const matched = matchSkylightGridCell(input.model, wCm, lCm);
  let rawSystemPricePerSet = matched.price ?? 0;

  if (matched.unavailableCell) {
    // Skylight Flat 2.51–3.00 m x 6.01–8.00 m is '-' in brochure
    rawSystemPricePerSet = matched.row.prices.l6 || 12386000;
    warnings.push(
      `Ukuran ${wCm} × ${lCm} cm tidak tersedia pada tabel standar Skylight Flat (maks. 2,51–3,00 × 6,00 m). Harga acuan memakai tier 5,01–6,00 m — pertimbangkan Skylight Roman atau split menjadi 2 unit.`
    );
  }
  if (matched.outOfWidth) {
    warnings.push(
      `Lebar ${wCm} cm melebihi batas tabel standar 300 cm. Pertimbangkan membagi menjadi 2 unit atau konsultasi teknis.`
    );
  }
  if (matched.outOfLength) {
    const maxL = input.model === 'roman' ? 1300 : 800;
    warnings.push(
      `Panjang / kedepan ${lCm} cm melebihi batas tabel standar ${maxL} cm.`
    );
  }

  const rawSystemTotal = rawSystemPricePerSet * qty;

  // Fabric (Page 16) — Non-Motorized (30% discount)
  const fabric = SKYLIGHT_FABRICS.find((f) => f.id === input.fabricId) || SKYLIGHT_FABRICS[0];
  const billingFabricArea = Math.round(Math.max(1, wM) * Math.max(1, lM) * qty * 100) / 100;
  const rawFabricTotal = Math.round(billingFabricArea * fabric.pricePerM2);

  // Non-motorized hardware add-ons (30% discount)
  let rawNonMotorAddons = 0;
  // Motorized add-ons (20% discount)
  let rawMotorAddons = 0;
  const addonTags: string[] = [];

  if (input.model === 'roman') {
    const spacing = Math.max(
      SKYLIGHT_COMPONENTS.romanMinSpacingCm,
      Math.min(SKYLIGHT_COMPONENTS.romanMaxSpacingCm, Number(input.romanBackingSpacingCm) || 80)
    );
    const backingCount = getSkylightRomanBackingCount(lCm, spacing);
    if (input.romanOperation === 'manual_spring') {
      rawNonMotorAddons += SKYLIGHT_COMPONENTS.romanManualSpringSet * qty;
      addonTags.push(`Manual Spring (${qty} set)`);
    }
    if (input.romanIncludeHangers) {
      const totalBackingBars = backingCount * qty;
      const totalBackingM = Math.round(totalBackingBars * wM * 100) / 100;
      const totalHangers = totalBackingBars * 2; // kiri + kanan per backing bar
      rawNonMotorAddons += Math.round(totalBackingM * SKYLIGHT_COMPONENTS.romanBackingBarSlrPerMeter);
      rawNonMotorAddons += totalHangers * SKYLIGHT_COMPONENTS.romanHangerSlrPerPcs;
      addonTags.push(`Backing Bar SLR (${formatNumber(totalBackingM, 1)} m¹)`);
      addonTags.push(`Hanger SLR (${totalHangers} pcs)`);
    }
  }

  if (input.wireId !== 'none') {
    const wire = SKYLIGHT_WIRES.find((w) => w.id === input.wireId);
    if (wire && wire.pricePerMeter > 0) {
      const wireMeters = Math.round(lM * 2 * qty * 100) / 100; // double wire kiri + kanan
      rawNonMotorAddons += Math.round(wire.pricePerMeter * wireMeters);
      addonTags.push(`${wire.label} (${formatNumber(wireMeters, 1)} m¹)`);
    }
  }

  if (input.tubeId !== 'none') {
    const tube = SKYLIGHT_TUBES.find((t) => t.id === input.tubeId);
    if (tube && tube.pricePerMeter > 0) {
      rawNonMotorAddons += Math.round(tube.pricePerMeter * Math.max(1, wM) * qty);
      addonTags.push(tube.label);
    }
  }

  if (input.bottomRailId !== 'none') {
    const rail = SKYLIGHT_BOTTOM_RAILS.find((r) => r.id === input.bottomRailId);
    if (rail && rail.pricePerMeter > 0) {
      rawNonMotorAddons += Math.round(rail.pricePerMeter * Math.max(1, wM) * qty);
      addonTags.push(rail.label);
    }
  }

  if (input.includePulley) {
    rawNonMotorAddons += SKYLIGHT_COMPONENTS.directionalPulleySet * qty;
    addonTags.push('Directional Pulley');
  }
  if (input.includeSideBracket) {
    rawNonMotorAddons += SKYLIGHT_COMPONENTS.sideBracketMotorPcs * qty;
    addonTags.push('Side Bracket (Motor)');
  }
  if (input.includeSquareAxle) {
    rawNonMotorAddons += SKYLIGHT_COMPONENTS.squareAxleIdlerPcs * qty;
    addonTags.push('Square Axle (Idler)');
  }
  if (input.includeBracketLengthen) {
    rawNonMotorAddons += SKYLIGHT_COMPONENTS.bracketLengthenMotorPcs * qty;
    addonTags.push('Bracket Lengthen');
  }
  if (input.includeSquareAxleLengthen) {
    rawNonMotorAddons += SKYLIGHT_COMPONENTS.squareAxleLengthenIdlerPcs * qty;
    addonTags.push('Square Axle Lengthen');
  }
  if (input.includeBracketTube120) {
    rawNonMotorAddons += SKYLIGHT_COMPONENTS.bracketTube120Pcs * qty;
    addonTags.push('Bracket Tube 120mm');
  }

  // Motor & Controller — Motorized System (20% discount!)
  const useMotor =
    input.model === 'flat' || input.romanOperation === 'motorized';
  if (useMotor && input.motorId !== 'none') {
    const motor = SKYLIGHT_MOTORS.find((m) => m.id === input.motorId);
    if (motor && motor.pricePerUnit > 0) {
      rawMotorAddons += motor.pricePerUnit * qty;
      addonTags.push(`${motor.label} (${qty} unit)`);
    }
  }
  if (useMotor && input.controllerId !== 'none') {
    const ctrl = SKYLIGHT_CONTROLLERS.find((c) => c.id === input.controllerId);
    if (ctrl && ctrl.pricePerPcs > 0) {
      rawMotorAddons += ctrl.pricePerPcs * qty;
      addonTags.push(`${ctrl.label} (${qty} pcs)`);
    }
  }

  // Apply tiered client discounts: 30% Non-Motorized, 20% Motorized
  const rawMaterialNonMotor = rawSystemTotal + rawFabricTotal;
  const materialSell = applyDiscount(
    rawMaterialNonMotor,
    input.settings.rollerClientDiscountPct
  );
  const materialCost = applyDiscount(
    rawMaterialNonMotor,
    input.settings.rollerDealerDiscountPct
  );

  const addonsSell =
    applyDiscount(rawNonMotorAddons, input.settings.rollerClientDiscountPct) +
    applyDiscount(rawMotorAddons, input.settings.rollerMotorizedClientDiscountPct);
  const addonsCost = applyDiscount(
    rawNonMotorAddons + rawMotorAddons,
    input.settings.rollerDealerDiscountPct
  );

  // Installation (Netto — Page 16 & 17 footnotes)
  let installSell = 0;
  let installCost = 0;
  if (input.installArea === 'jakarta') {
    installSell = SKYLIGHT_COMPONENTS.installJakartaPerSetNetto * qty;
    installCost = Math.round(installSell * 0.78);
  } else if (input.installArea === 'bodetabek') {
    installSell = SKYLIGHT_COMPONENTS.installBodetabekPerSetNetto * qty;
    installCost = Math.round(installSell * 0.78);
  }

  const modelTitle = input.model === 'roman' ? 'Skylight Roman' : 'Skylight Flat';
  const fabricTag = fabric.id === 'none' ? 'System Only' : fabric.label;
  const breakdownText = `${modelTitle} (${matched.row.widthLabel} × ${matched.col.label}) · ${fabricTag} · ${qty} set`;

  return finalizeResult({
    actualAreaM2,
    billingQty: qty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: Math.round(wM * qty * 100) / 100,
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

export function calculateSharpPointJipproll(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  model: JipprollModel;
  operation: JipprollOperation;
  stickId: JipprollStickId;
  fabricRowId: string;
  motorId: string;
  controllerId: string;
  includeTube78: boolean;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 300);
  const hCm = Math.max(10, Number(input.heightCm) || 200);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const actualAreaM2 = wM * hM * qty;

  const spec = JIPPROLL_MODELS[input.model];
  const minW = spec.minWidthCm / 100;
  const minH = spec.minHeightCm / 100;
  const effW = Math.max(minW, wM);
  const effH = Math.max(minH, hM);
  const unitChargeVol = Math.max(spec.minVolM2, effW * effH);

  const warnings: string[] = [];

  if (wCm < spec.minWidthCm) {
    warnings.push(
      `Lebar ${wCm} cm di bawah minimum charge ${spec.name} (${spec.minWidthCm} cm / ${minW} m) — dihitung menggunakan lebar ${minW} m.`
    );
  }
  if (hCm < spec.minHeightCm) {
    warnings.push(
      `Tinggi ${hCm} cm di bawah minimum charge ${spec.name} (${spec.minHeightCm} cm / ${minH} m) — dihitung menggunakan tinggi ${minH} m.`
    );
  }
  if (wCm > spec.maxWidthCm) {
    warnings.push(
      `Lebar ${wCm} cm melebihi batas maksimal ${spec.name} (${spec.maxWidthCm} cm / ${spec.maxWidthCm / 100} m).${
        input.model === '110' ? ' Pertimbangkan beralih ke Jipproll 120.' : ''
      }`
    );
  }
  if (hCm > spec.maxHeightCm) {
    warnings.push(
      `Tinggi ${hCm} cm melebihi batas maksimal ${spec.name} (${spec.maxHeightCm} cm / ${spec.maxHeightCm / 100} m).`
    );
  }

  // Base set formula (Non-Motorized — 30% discount)
  const rawSetPerUnit = Math.round(
    effW * spec.formulaWidthRate + effH * spec.formulaHeightRate
  );
  const rawSystemTotal = rawSetPerUnit * qty;

  // Fabric Only (Roller Blinds matrix / Duralex Fiberglass for Jipproll) — Non-Motorized 30% discount
  const fabricOptions = getJipprollFabricOptions();
  const fabric = fabricOptions.find((f) => f.id === input.fabricRowId) || fabricOptions[0];
  let rawFabricTotal = 0;
  if (fabric.id !== 'none' && fabric.pricePerM2 > 0) {
    const fabricAreaPerUnit = Math.max(1.6, Math.max(1, wM) * Math.max(1.6, hM));
    rawFabricTotal = Math.round(fabricAreaPerUnit * fabric.pricePerM2 * qty);
  }

  let rawNonMotorAddons = 0;
  let rawMotorAddons = 0;
  const addonTags: string[] = [];

  // Mandatory Tube 78mm rule for Jipproll 110 > 4.5m (Footnote 2)
  const tube78Forced = Boolean(
    spec.tube78RequiredAboveWidthCm && wCm > spec.tube78RequiredAboveWidthCm
  );
  if (tube78Forced) {
    warnings.push(
      `Lebar ${spec.name} di atas 4,5 m (450 cm) wajib upgrade 78 mm Tube + Crown — ditambahkan otomatis.`
    );
  }
  const effectiveIncludeTube78 = input.includeTube78 || tube78Forced;
  if (effectiveIncludeTube78) {
    const tubeMeters = Math.max(minW, wM) * qty;
    rawNonMotorAddons += Math.round(JIPPROLL_TUBE_78_PER_METER * tubeMeters);
    addonTags.push(`Tube 78mm + Crown (${formatNumber(tubeMeters, 1)} m¹)`);
  }

  // Manual Stick (Jipproll 110 manual only) — Non-Motorized 30% discount
  if (
    input.operation === 'manual' &&
    spec.supportsManualStick &&
    input.stickId !== 'none'
  ) {
    const stick = JIPPROLL_STICKS.find((s) => s.id === input.stickId);
    if (stick && stick.price > 0) {
      rawNonMotorAddons += stick.price * qty;
      addonTags.push(`${stick.label} (${qty} pcs)`);
    }
  }

  // Motor & Controller (Motorized System — 20% discount)
  if (input.operation === 'motorized') {
    if (input.motorId !== 'none') {
      const motor = JIPPROLL_MOTORS.find((m) => m.id === input.motorId);
      if (motor && motor.pricePerUnit > 0) {
        rawMotorAddons += motor.pricePerUnit * qty;
        addonTags.push(`${motor.label} (${qty} unit)`);
      }
    }
    if (input.controllerId !== 'none') {
      const ctrl = JIPPROLL_CONTROLLERS.find((c) => c.id === input.controllerId);
      if (ctrl && ctrl.pricePerPcs > 0) {
        rawMotorAddons += ctrl.pricePerPcs * qty;
        addonTags.push(`${ctrl.label} (${qty} pcs)`);
      }
    }
  }

  const rawMaterialNonMotor = rawSystemTotal + rawFabricTotal;
  const materialSell = applyDiscount(
    rawMaterialNonMotor,
    input.settings.rollerClientDiscountPct
  );
  const materialCost = applyDiscount(
    rawMaterialNonMotor,
    input.settings.rollerDealerDiscountPct
  );

  const addonsSell =
    applyDiscount(rawNonMotorAddons, input.settings.rollerClientDiscountPct) +
    applyDiscount(rawMotorAddons, input.settings.rollerMotorizedClientDiscountPct);
  const addonsCost = applyDiscount(
    rawNonMotorAddons + rawMotorAddons,
    input.settings.rollerDealerDiscountPct
  );

  // Installation (Jakarta Rp 60.000/m² netto — min 15m² Jipproll 110 / min 18m² Jipproll 120)
  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const installArea = Math.max(spec.minInstallVolM2, actualAreaM2);
      installSell = Math.round(installArea * JIPPROLL_INSTALL_RATE_PER_M2_NETTO);
      installCost = Math.round(installSell * 0.78);
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  const opLabel = input.operation === 'motorized' ? 'Motorized' : 'Manual';
  const fabricTag = fabric.id === 'none' ? 'System Only' : fabric.label;
  const breakdownText = `${spec.name} (${opLabel}) · ${formatNumber(effW, 2)}×${formatNumber(
    effH,
    2
  )} m (min ${spec.minVolM2} m²) · ${fabricTag} · ${qty} set`;

  return finalizeResult({
    actualAreaM2,
    billingQty: qty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: Math.round(unitChargeVol * qty * 100) / 100,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount: Math.max(2, Math.ceil(effW) + 1) * qty,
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

export function calculateSharpPointHnh(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  profileId: HnhProfileId;
  shape: HnhTrackShape;
  sideDepthCm: number;
  curvedRailId: HnhCurvedRailId;
  curvedQty: number;
  pipeId: HnhPipeId;
  pipeQty: number;
  seamlessBendQty: number;
  includeMasterCarrier: boolean;
  includeGCarrier: boolean;
  includeWallU: boolean;
  includeJointInside: boolean;
  includeCurvedConnector: boolean;
  fabricMode: HnhFabricMode;
  homeCurtainProduct?: CatalogItem;
  customFabricPricePerM: number;
  pleatRatio: number;
  includeSewing: boolean;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 200);
  const hCm = Math.max(10, Number(input.heightCm) || 250);
  const sideCm = Math.max(0, Number(input.sideDepthCm) || 0);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));

  const profile = HNH_PROFILES[input.profileId];
  const sideCount = input.shape === 'u_type' ? 2 : input.shape === 'l_type' ? 1 : 0;
  const rawTotalTrackCm = wCm + sideCm * sideCount;
  const effTotalTrackCm = Math.max(HNH_COMMON_COMPONENTS.minChargeWidthCm, rawTotalTrackCm);
  const trackMPerUnit = effTotalTrackCm / 100;
  const totalTrackMeters = Math.round(trackMPerUnit * qty * 100) / 100;
  const actualAreaM2 = Math.round(trackMPerUnit * (hCm / 100) * qty * 100) / 100;

  const warnings: string[] = [];
  if (rawTotalTrackCm < HNH_COMMON_COMPONENTS.minChargeWidthCm) {
    warnings.push(
      `Total panjang rel ${rawTotalTrackCm} cm di bawah minimum charge (${HNH_COMMON_COMPONENTS.minChargeWidthCm} cm) — dihitung 1,00 m'.`
    );
  }
  if (input.shape !== 'straight' && sideCm <= 0) {
    warnings.push(
      'Model L/U dipilih namun panjang sisi belokan masih 0 cm. Isi panjang sisi samping agar estimasi rel akurat.'
    );
  }

  // Base H&H track (Non-Motorized — 30% discount)
  const rawRailTotal = Math.round(totalTrackMeters * profile.pricePerMeter);
  const railSell = applyDiscount(rawRailTotal, input.settings.rollerClientDiscountPct);
  const railCost = applyDiscount(rawRailTotal, input.settings.rollerDealerDiscountPct);

  // Components (Non-Motorized — 30% discount)
  let rawAddons = 0;
  const addonTags: string[] = [];

  if (input.curvedRailId !== 'none' && input.curvedQty > 0) {
    const opt = getHnhCurvedRailOptions(input.profileId).find(
      (c) => c.id === input.curvedRailId
    );
    if (opt && opt.price > 0) {
      const cQty = Math.max(1, Math.floor(input.curvedQty)) * qty;
      rawAddons += opt.price * cQty;
      addonTags.push(`Curved ${input.curvedRailId === 'r90' ? '90cm' : '45cm'} (${cQty} pcs)`);
    }
  }

  if (input.pipeId !== 'none' && input.pipeQty > 0) {
    const pipeOpt = getHnhPipeOptions(input.profileId).find((p) => p.id === input.pipeId);
    if (pipeOpt && pipeOpt.price > 0) {
      const pQty = Math.max(1, Math.floor(input.pipeQty)) * qty;
      rawAddons += pipeOpt.price * pQty;
      addonTags.push(`Pipe ${input.pipeId.replace('_', '-')}cm (${pQty} pcs)`);
    }
  }

  if (input.seamlessBendQty > 0) {
    const bQty = Math.floor(input.seamlessBendQty) * qty;
    rawAddons += HNH_COMMON_COMPONENTS.seamlessBend90PerPoint * bQty;
    addonTags.push(`Lengkung 90° tanpa sambung (${bQty} titik)`);
  }

  if (input.includeMasterCarrier) {
    rawAddons += HNH_COMMON_COMPONENTS.masterCarrierOverlapPerSet * qty;
    addonTags.push(`Master Carrier (${qty} set)`);
  }

  if (input.includeGCarrier) {
    const gQty = Math.ceil(trackMPerUnit * 10) * qty;
    rawAddons += HNH_COMMON_COMPONENTS.gCarrierPerPcs * gQty;
    addonTags.push(`G Carrier (${gQty} pcs)`);
  }

  if (input.includeWallU) {
    const uQty = 2 * qty;
    rawAddons += profile.wallUBracket * uQty;
    addonTags.push(`Wall "U" Bracket (${uQty} pcs)`);
  }

  if (input.includeJointInside) {
    const jQty = Math.max(1, Math.floor(totalTrackMeters / HNH_COMMON_COMPONENTS.barLengthM));
    rawAddons += HNH_COMMON_COMPONENTS.jointInsidePerPcs * jQty;
    addonTags.push(`Joint Inside (${jQty} pcs)`);
  }

  if (input.includeCurvedConnector && input.curvedRailId !== 'none' && input.curvedQty > 0) {
    const ccQty = Math.max(1, Math.floor(input.curvedQty)) * 2 * qty;
    rawAddons += profile.curvedConnector * ccQty;
    addonTags.push(`Curved Connector (${ccQty} pcs)`);
  }

  const addonsSell = applyDiscount(rawAddons, input.settings.rollerClientDiscountPct);
  const addonsCost = applyDiscount(rawAddons, input.settings.rollerDealerDiscountPct);

  // Optional Fabric (Ekonomis: Kain Gorden Rumah dari Katalog Umum, atau Kain RS Custom)
  let fabricMetersMain = 0;
  let materialSell = 0;
  let materialCost = 0;
  let sewingSell = 0;
  let sewingCost = 0;
  let fabricTag = 'Rel & Komponen Saja';

  if (input.fabricMode === 'home_curtain' && input.homeCurtainProduct) {
    const pleat = Math.max(1.2, Number(input.pleatRatio) || 1.8);
    const fWidth = input.homeCurtainProduct.fabricWidthCm || 280;
    const perUnitM =
      fWidth >= 260
        ? trackMPerUnit * pleat * (hCm <= fWidth ? 1 : Math.ceil(hCm / fWidth))
        : Math.ceil((effTotalTrackCm * pleat) / Math.max(120, fWidth - 5)) * ((hCm + 25) / 100);
    fabricMetersMain = Math.ceil(perUnitM * qty * 10) / 10;
    materialSell = Math.round(fabricMetersMain * input.homeCurtainProduct.sellPrice);
    materialCost = Math.round(fabricMetersMain * input.homeCurtainProduct.costPrice);
    if (input.includeSewing) {
      sewingSell = Math.round(fabricMetersMain * input.settings.sewingSellPerMeter);
      sewingCost = Math.round(fabricMetersMain * input.settings.sewingCostPerMeter);
    }
    fabricTag = `Ekonomis: ${input.homeCurtainProduct.name} (${formatNumber(fabricMetersMain, 1)} m)`;
  } else if (input.fabricMode === 'hospital_custom' && input.customFabricPricePerM > 0) {
    const pleat = Math.max(1.2, Number(input.pleatRatio) || 1.5);
    fabricMetersMain = Math.ceil(trackMPerUnit * pleat * qty * 10) / 10;
    materialSell = Math.round(fabricMetersMain * input.customFabricPricePerM);
    materialCost = Math.round(materialSell * 0.7);
    if (input.includeSewing) {
      sewingSell = Math.round(fabricMetersMain * input.settings.sewingSellPerMeter);
      sewingCost = Math.round(fabricMetersMain * input.settings.sewingCostPerMeter);
    }
    fabricTag = `Kain RS / Anti-Bakteri (${formatNumber(fabricMetersMain, 1)} m)`;
  }

  // Installation (Jakarta Rp 11.000/m' netto, min. 15 m')
  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const billM = Math.max(HNH_COMMON_COMPONENTS.installMinM, totalTrackMeters);
      installSell = Math.round(billM * HNH_COMMON_COMPONENTS.installRatePerMNetto);
      installCost = Math.round(installSell * 0.75);
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  const shapeLabel =
    input.shape === 'u_type' ? 'U Type' : input.shape === 'l_type' ? 'L Type' : 'Lurus';
  const breakdownText = `${profile.shortName} (${shapeLabel}) · Rel ${formatNumber(
    totalTrackMeters,
    2
  )} m' · ${fabricTag}`;

  return finalizeResult({
    actualAreaM2,
    billingQty: totalTrackMeters,
    fabricMetersMain,
    fabricMetersSheer: 0,
    railMetersMain: totalTrackMeters,
    railMetersSheer: 0,
    ringsOrHooks: Math.ceil(totalTrackMeters * 10),
    bracketsCount: Math.max(2, Math.ceil(trackMPerUnit / 1.5) + 1) * qty,
    materialSell,
    materialCost,
    sheerSell: 0,
    sheerCost: 0,
    railSell,
    railCost,
    sewingSell,
    sewingCost,
    addonsSell,
    addonsCost,
    addonsLabel: addonTags.join(', '),
    installSell,
    installCost,
    breakdownText,
    warnings: warnings.length > 0 ? warnings : undefined,
  });
}

export function calculateSharpPointAwning(input: {
  widthCm: number;
  heightCm: number; // Panjang / Kedepan (projection)
  qty: number;
  operation: AwningOperation;
  motorId: string;
  includeBoxCover: boolean;
  bracketBoxQty: number;
  includeEndCap: boolean;
  bracketCeilingId: AwningBracketCeilingId;
  bracketCeilingQty: number;
  centralWheelQty: number;
  extraArmId: AwningArmId;
  extraArmQty: number;
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(50, Number(input.widthCm) || 300);
  const pCm = Math.max(50, Number(input.heightCm) || 200);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const pM = pCm / 100;
  const actualAreaM2 = Math.round(wM * pM * qty * 100) / 100;
  const warnings: string[] = [];

  const matched = matchAwningGridCell(wCm, pCm);
  const rawSetPrice = matched.price;
  const rawBaseTotal = rawSetPrice * qty;

  if (matched.belowMinimum) {
    warnings.push(
      `Pemesanan minimum Awning adalah 2,00 × 1,50 m (di bawah standar tetap dihitung minimum tier).`
    );
  }
  if (matched.adjustedForProjection) {
    warnings.push(
      `Panjang / kedepan ${matched.col.label} tidak tersedia pada lebar ${wCm} cm — otomatis menggunakan tier lebar ${matched.row.widthLabel} yang mendukung proyeksi tersebut.`
    );
  }
  if (matched.outOfWidth) {
    warnings.push(
      `Lebar ${wCm} cm melebihi batas tabel standar 1.100 cm (11,00 m) — harga acuan memakai tier 10,10–11,00 m.`
    );
  }
  if (matched.outOfProjection) {
    warnings.push(
      `Panjang / kedepan ${pCm} cm melebihi batas tabel standar 400 cm (4,00 m) — harga acuan memakai tier 4,00 m.`
    );
  }

  // Base Awning set (Non-Motorized — 30% client discount)
  const materialSell = applyDiscount(rawBaseTotal, input.settings.rollerClientDiscountPct);
  const materialCost = applyDiscount(rawBaseTotal, input.settings.rollerDealerDiscountPct);

  // Non-motorized hardware add-ons (30% client discount)
  let rawNonMotorAddons = 0;
  // Motorized system add-ons (20% client discount)
  let rawMotorAddons = 0;
  const addonTags: string[] = [];

  if (input.includeBoxCover) {
    const coverM = Math.round(Math.max(2, wM) * qty * 100) / 100;
    rawNonMotorAddons += Math.round(AWNING_COMPONENTS.flassingCoverBoxPerMeter * coverM);
    addonTags.push(`Cover Box / Flassing (${formatNumber(coverM, 2)} m¹)`);
  }

  if (input.bracketBoxQty > 0) {
    const bQty = Math.floor(input.bracketBoxQty) * qty;
    rawNonMotorAddons += AWNING_COMPONENTS.bracketBoxCoverPerPcs * bQty;
    addonTags.push(`Bracket Box Cover (${bQty} pcs)`);
  }

  if (input.includeEndCap) {
    const ecQty = 2 * qty; // kiri + kanan
    rawNonMotorAddons += AWNING_COMPONENTS.endCapBoxCoverPerPcs * ecQty;
    addonTags.push(`End Cap Box Cover (${ecQty} pcs)`);
  }

  if (input.bracketCeilingId !== 'none' && input.bracketCeilingQty > 0) {
    const cb = AWNING_CEILING_BRACKETS.find((b) => b.id === input.bracketCeilingId);
    if (cb && cb.pricePerPcs > 0) {
      const cbQty = Math.floor(input.bracketCeilingQty) * qty;
      rawNonMotorAddons += cb.pricePerPcs * cbQty;
      addonTags.push(`${cb.label} (${cbQty} pcs)`);
    }
  }

  if (input.centralWheelQty > 0) {
    const cwQty = Math.floor(input.centralWheelQty) * qty;
    rawNonMotorAddons += AWNING_COMPONENTS.centralSupportingWheelPerPcs * cwQty;
    addonTags.push(`Central Supporting Wheel (${cwQty} pcs)`);
  }

  if (input.extraArmId !== 'none' && input.extraArmQty > 0) {
    const arm = AWNING_ARMS.find((a) => a.id === input.extraArmId);
    if (arm && arm.pricePerPair > 0) {
      const aQty = Math.floor(input.extraArmQty) * qty;
      rawNonMotorAddons += arm.pricePerPair * aQty;
      addonTags.push(`Extra ${arm.id} Arm (${aQty} psg)`);
    }
  }

  let operationLabel = 'Manual (Hand Crank)';
  if (input.operation === 'motorized') {
    const pkg =
      AWNING_MOTOR_PACKAGES.find((p) => p.id === input.motorId) || AWNING_MOTOR_PACKAGES[4];
    rawMotorAddons += pkg.pricePerSet * qty;
    operationLabel = `Motorized: ${pkg.title}`;
    addonTags.push(`${pkg.motor} (${qty} set)`);
  }

  const addonsSell =
    applyDiscount(rawNonMotorAddons, input.settings.rollerClientDiscountPct) +
    applyDiscount(rawMotorAddons, input.settings.rollerMotorizedClientDiscountPct);
  const addonsCost = applyDiscount(
    rawNonMotorAddons + rawMotorAddons,
    input.settings.rollerDealerDiscountPct
  );

  // Installation (Jakarta Rp 35.000/m² netto, min. 10 m²)
  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const billArea = Math.max(AWNING_COMPONENTS.installMinM2, actualAreaM2);
      installSell = Math.round(billArea * AWNING_COMPONENTS.installRatePerM2Netto);
      installCost = Math.round(installSell * 0.75);
      if (actualAreaM2 < AWNING_COMPONENTS.installMinM2) {
        warnings.push(
          `Pemasangan Jakarta dikenakan minimum ${AWNING_COMPONENTS.installMinM2} m² (Rp ${formatNumber(
            AWNING_COMPONENTS.installMinM2 * AWNING_COMPONENTS.installRatePerM2Netto,
            0
          )} netto).`
        );
      }
    } else {
      installSell = input.settings.installFeePerUnit * qty;
      installCost = input.settings.installCostPerUnit * qty;
    }
  }

  const breakdownText = `Awning ${matched.row.widthLabel} × ${matched.col.label} · ${operationLabel} · ${qty} set`;

  return finalizeResult({
    actualAreaM2,
    billingQty: qty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain: Math.round(wM * qty * 100) / 100,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount: Math.max(2, Math.ceil(wM / 2.5) + 1) * qty,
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

export function calculateSharpPointKanopi(input: {
  widthCm: number;
  heightCm: number; // Panjang/Depan untuk Lipat
  qty: number;
  kind: KanopiKind;
  lipatModel: KanopiLipatModel;
  permanenModel: KanopiPermanenModel;
  frameMaterial: KanopiFrameMaterial;
  sideHeightCm: number; // A (Model 1-4) atau tinggi lengkung 1 (Model 5-6)
  slopeDepthCm: number; // B (Model 1-4) atau panjang 2 (Model 5-6)
  includeInstall: boolean;
  installMode: 'per_m2' | 'per_unit';
  settings: BusinessSettings;
}): CalculationResult {
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const warnings: string[] = [];

  let actualAreaM2 = 0;
  let billingQty = 0;
  let rawMaterialTotal = 0;
  let breakdownText = '';

  if (input.kind === 'lipat') {
    const wCm = Math.max(50, Number(input.widthCm) || 300);
    const pCm = Math.max(50, Number(input.heightCm) || 120);
    const matched = matchKanopiLipatCell(wCm, pCm);
    actualAreaM2 = Math.round((wCm / 100) * (pCm / 100) * qty * 100) / 100;
    billingQty = qty;
    rawMaterialTotal = matched.price * qty;

    if (matched.belowMinimum) {
      warnings.push(
        `Ukuran ${wCm} × ${pCm} cm di bawah standar minimal Kanopi Lipat (1,80 × 1,00 m) — dihitung menggunakan tier terendah.`
      );
    }
    if (matched.adjustedForProjection) {
      warnings.push(
        `Panjang depan ${matched.col.label} tidak tersedia pada lebar ${wCm} cm — otomatis menggunakan tier lebar ${matched.row.widthLabel}.`
      );
    }
    if (matched.outOfWidth) {
      warnings.push(
        `Lebar ${wCm} cm melebihi batas tabel standar 600 cm (6,00 m) — harga acuan memakai tier 6,00 m.`
      );
    }
    if (matched.outOfProjection) {
      warnings.push(
        `Panjang depan ${pCm} cm melebihi batas tabel standar 140 cm (1,40 m) — harga acuan memakai tier 1,40 m.`
      );
    }

    const modelLabel = input.lipatModel === 'lengkung' ? 'Lengkung' : 'Standart';
    breakdownText = `Kanopi Lipat ${modelLabel} (${matched.row.widthLabel} × ${matched.col.label}) · ${qty} set`;
  } else {
    const model = getKanopiPermanenModel(input.permanenModel);
    const frame =
      KANOPI_FRAME_MATERIALS.find((f) => f.id === input.frameMaterial) ||
      KANOPI_FRAME_MATERIALS[0];
    const vol = computeKanopiPermanenVolumeM2(
      input.permanenModel,
      input.widthCm,
      input.sideHeightCm,
      input.slopeDepthCm
    );
    actualAreaM2 = Math.round(vol.rawVolumeM2 * qty * 100) / 100;
    billingQty = Math.round(vol.billedVolumeM2 * qty * 100) / 100;
    const rate = model.pricesPerM2[frame.id];
    rawMaterialTotal = Math.round(billingQty * rate);

    if (vol.belowMin) {
      warnings.push(
        `Volume per unit (${formatNumber(vol.rawVolumeM2, 2)} m²) di bawah minimal order ${KANOPI_COMMON.minOrderVolumeM2},00 m² — otomatis dihitung ${KANOPI_COMMON.minOrderVolumeM2},00 m²/unit.`
      );
    }

    breakdownText = `Kanopi Permanen ${model.shortName} · ${frame.shortLabel} · ${formatNumber(
      billingQty,
      2
    )} m² (${model.formulaLabel})`;
  }

  // All Kanopi Lipat & Permanen are Non-Motorized (30% client discount)
  const materialSell = applyDiscount(rawMaterialTotal, input.settings.rollerClientDiscountPct);
  const materialCost = applyDiscount(rawMaterialTotal, input.settings.rollerDealerDiscountPct);

  // Installation (Jakarta Rp 35.000/m² netto, min. 6 m²)
  let installSell = 0;
  let installCost = 0;
  if (input.includeInstall) {
    if (input.installMode === 'per_m2') {
      const billArea = Math.max(KANOPI_COMMON.installMinM2, actualAreaM2);
      installSell = Math.round(billArea * KANOPI_COMMON.installRatePerM2Netto);
      installCost = Math.round(installSell * 0.75);
      if (actualAreaM2 < KANOPI_COMMON.installMinM2) {
        warnings.push(
          `Pemasangan Jakarta dikenakan minimum ${KANOPI_COMMON.installMinM2} m² (Rp ${formatNumber(
            KANOPI_COMMON.installMinM2 * KANOPI_COMMON.installRatePerM2Netto,
            0
          )} netto).`
        );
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
    railMetersMain: Math.round(((Number(input.widthCm) || 250) / 100) * qty * 100) / 100,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount: Math.max(2, Math.ceil((Number(input.widthCm) || 250) / 150) + 1) * qty,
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

