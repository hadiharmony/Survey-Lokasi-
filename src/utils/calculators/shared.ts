import {
  BusinessSettings,
  CalculationResult,
  CatalogItem,
  CurtainStyle,
  ProjectOrder,
  RailType,
  STATUS_META,
} from '../../types/gorden';

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatNumber(val: number, decimals = 2): string {
  const safe = Number.isFinite(val) ? val : 0;
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function generateProjectCode(existingProjects: { code: string }[]): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const prefix = `UG-${yy}${mm}-`;
  let maxSeq = 0;
  for (const project of existingProjects) {
    if (typeof project.code !== 'string' || !project.code.startsWith(prefix)) continue;
    const suffix = project.code.slice(prefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (Number.isFinite(parsed) && parsed > maxSeq) {
      maxSeq = parsed;
    }
  }
  const seq = String(maxSeq + 1).padStart(3, '0');
  return `${prefix}${seq}`;
}

export function normalizeWhatsAppPhone(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}


export function finalizeResult(
  partial: Omit<CalculationResult, 'totalSell' | 'totalCost' | 'estimatedProfit' | 'marginPercent'>
): CalculationResult {
  const addonsSell = partial.addonsSell || 0;
  const addonsCost = partial.addonsCost || 0;
  const totalSell = Math.round(
    partial.materialSell +
      partial.sheerSell +
      partial.railSell +
      partial.sewingSell +
      addonsSell +
      partial.installSell
  );
  const totalCost = Math.round(
    partial.materialCost +
      partial.sheerCost +
      partial.railCost +
      partial.sewingCost +
      addonsCost +
      partial.installCost
  );
  const estimatedProfit = totalSell - totalCost;
  const marginPercent = totalSell > 0 ? Math.round((estimatedProfit / totalSell) * 100) : 0;

  return {
    ...partial,
    addonsSell,
    addonsCost,
    totalSell,
    totalCost,
    estimatedProfit,
    marginPercent,
  };
}

export function calculateWindowItem(input: {
  widthCm: number;
  heightCm: number;
  qty: number;
  product: CatalogItem;
  pleatRatio: number;
  curtainStyle: CurtainStyle;
  railType: RailType;
  includeRail: boolean;
  includeSheer: boolean;
  sheerProduct?: CatalogItem;
  includeBoxCover: boolean;
  includeHook?: boolean;
  includeTassel?: boolean;
  includeInstall: boolean;
  settings: BusinessSettings;
}): CalculationResult {
  const wCm = Math.max(10, Number(input.widthCm) || 100);
  const hCm = Math.max(10, Number(input.heightCm) || 100);
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wM = wCm / 100;
  const hM = hCm / 100;
  const actualAreaM2 = wM * hM * qty;
  const isCurtain =
    input.product.category === 'gorden' || input.product.category === 'vitrase';

  const installSell = input.includeInstall ? input.settings.installFeePerUnit * qty : 0;
  const installCost = input.includeInstall ? input.settings.installCostPerUnit * qty : 0;
  const bracketsCount = Math.max(2, Math.ceil(wM) + 1) * qty;

  if (isCurtain) {
    const seamAllowanceCm = 30; // Kampuh / lipatan atas-bawah dan samping kiri-kanan
    const seamAllowanceM = seamAllowanceCm / 100;
    const fabricWidth = input.product.fabricWidthCm || 280;
    const pleat = Math.max(1.5, Number(input.pleatRatio) || 2.0);
    let mainMetersPerUnit = 0;

    if (fabricWidth >= 260) {
      // Kain lebar besar (280 cm) dipakai menyamping + kampuh lebar 30 cm & cek tinggi + 30 cm
      const extraPanels =
        hCm + seamAllowanceCm <= fabricWidth
          ? 1
          : Math.ceil((hCm + seamAllowanceCm) / fabricWidth);
      mainMetersPerUnit = (wM * pleat + seamAllowanceM) * extraPanels;
    } else {
      // Kain standar (140 cm) dihitung per panel + kampuh lebar 30 cm & tinggi 30 cm
      const panelCount = Math.ceil(
        (wCm * pleat + seamAllowanceCm) / Math.max(120, fabricWidth - 5)
      );
      mainMetersPerUnit = panelCount * ((hCm + seamAllowanceCm) / 100);
    }

    const fabricMetersMain = Math.ceil(mainMetersPerUnit * qty * 10) / 10;
    const materialSell = Math.round(fabricMetersMain * input.product.sellPrice);
    const materialCost = Math.round(fabricMetersMain * input.product.costPrice);

    const styleMultiplier =
      input.curtainStyle === 'ripple' ? 1.15 : input.curtainStyle === 'lipit' ? 1.05 : 1.0;
    const sewingSellMain = Math.round(
      fabricMetersMain * input.settings.sewingSellPerMeter * styleMultiplier
    );
    const sewingCostMain = Math.round(
      fabricMetersMain * input.settings.sewingCostPerMeter * styleMultiplier
    );

    const railMetersMain = input.includeRail
      ? Math.ceil(Math.max(1, wM) * qty * 10) / 10
      : 0;
    const railSpec = input.settings.railPrices[input.railType] || input.settings.railPrices.soka;
    const railSell = Math.round(railMetersMain * railSpec.sellPerMeter);
    const railCost = Math.round(railMetersMain * railSpec.costPerMeter);

    const ringsOrHooks = Math.ceil((wCm * pleat) / 16) * qty;

    // Optional Vitrase (Sheer)
    let fabricMetersSheer = 0;
    let railMetersSheer = 0;
    let sheerSell = 0;
    let sheerCost = 0;
    let sewingSellSheer = 0;
    let sewingCostSheer = 0;

    if (input.includeSheer && input.product.category === 'gorden' && input.sheerProduct) {
      const sheerWidth = input.sheerProduct.fabricWidthCm || 280;
      const sheerPleat = 2.0;
      const sheerPerUnit =
        sheerWidth >= 260
          ? (wM * sheerPleat + seamAllowanceM) *
            (hCm + seamAllowanceCm <= sheerWidth
              ? 1
              : Math.ceil((hCm + seamAllowanceCm) / sheerWidth))
          : Math.ceil((wCm * sheerPleat + seamAllowanceCm) / Math.max(120, sheerWidth - 5)) *
            ((hCm + seamAllowanceCm) / 100);
      fabricMetersSheer = Math.ceil(sheerPerUnit * qty * 10) / 10;
      railMetersSheer = Math.ceil(Math.max(1, wM) * qty * 10) / 10;
      const sheerRailSpec = input.settings.railPrices.minimalis || input.settings.railPrices.soka;
      sheerSell = Math.round(
        fabricMetersSheer * input.sheerProduct.sellPrice +
          railMetersSheer * sheerRailSpec.sellPerMeter
      );
      sheerCost = Math.round(
        fabricMetersSheer * input.sheerProduct.costPrice +
          railMetersSheer * sheerRailSpec.costPerMeter
      );
      sewingSellSheer = Math.round(fabricMetersSheer * input.settings.sewingSellPerMeter * 0.85);
      sewingCostSheer = Math.round(fabricMetersSheer * input.settings.sewingCostPerMeter * 0.85);
    }

    // Optional Hook & Tassel (per pasang / unit jendela)
    let addonsSell = 0;
    let addonsCost = 0;
    const addonLabels: string[] = [];
    if (input.includeHook) {
      addonsSell += Math.round((input.settings.hookSellPerPair || 0) * qty);
      addonsCost += Math.round((input.settings.hookCostPerPair || 0) * qty);
      addonLabels.push(`Hook ${qty} psg`);
    }
    if (input.includeTassel) {
      addonsSell += Math.round((input.settings.tasselSellPerPair || 0) * qty);
      addonsCost += Math.round((input.settings.tasselCostPerPair || 0) * qty);
      addonLabels.push(`Tassel ${qty} psg`);
    }
    const addonsLabel = addonLabels.length > 0 ? addonLabels.join(' + ') : undefined;

    const sewingSell = sewingSellMain + sewingSellSheer;
    const sewingCost = sewingCostMain + sewingCostSheer;

    const parts = [`Kain ${formatNumber(fabricMetersMain, 1)} m`];
    if (fabricMetersSheer > 0) parts.push(`Vitrase ${formatNumber(fabricMetersSheer, 1)} m`);
    if (railMetersMain > 0) parts.push(`Rel ${formatNumber(railMetersMain, 1)} m`);
    if (addonLabels.length > 0) parts.push(...addonLabels);

    return finalizeResult({
      actualAreaM2,
      billingQty: fabricMetersMain,
      fabricMetersMain,
      fabricMetersSheer,
      railMetersMain,
      railMetersSheer,
      ringsOrHooks,
      bracketsCount,
      materialSell,
      materialCost,
      sheerSell,
      sheerCost,
      railSell,
      railCost,
      sewingSell,
      sewingCost,
      addonsSell,
      addonsCost,
      addonsLabel,
      installSell,
      installCost,
      breakdownText: parts.join(' · '),
    });
  }

  // General Blinds (per m²)
  const effW = Math.max(1, wM);
  const effH = Math.max(1, hM);
  const unitBillingArea = Math.max(input.settings.minBlindsM2, effW * effH);
  const billingQty = Math.round(unitBillingArea * qty * 100) / 100;

  const materialSell = Math.round(billingQty * input.product.sellPrice);
  const materialCost = Math.round(billingQty * input.product.costPrice);

  const isBoxEligible =
    input.product.category === 'roller' || input.product.category === 'zebra';
  const railMetersMain =
    input.includeBoxCover && isBoxEligible ? Math.ceil(effW * qty * 10) / 10 : 0;
  const railSell = Math.round(railMetersMain * input.settings.boxCoverPricePerMeter);
  const railCost = Math.round(railMetersMain * input.settings.boxCoverCostPerMeter);

  const breakdownText =
    railMetersMain > 0
      ? `Blinds ${formatNumber(billingQty, 2)} m² · Box ${formatNumber(railMetersMain, 1)} m`
      : `Blinds ${formatNumber(billingQty, 2)} m² (min. ${formatNumber(input.settings.minBlindsM2, 1)} m²/unit)`;

  return finalizeResult({
    actualAreaM2,
    billingQty,
    fabricMetersMain: 0,
    fabricMetersSheer: 0,
    railMetersMain,
    railMetersSheer: 0,
    ringsOrHooks: 0,
    bracketsCount,
    materialSell,
    materialCost,
    sheerSell: 0,
    sheerCost: 0,
    railSell,
    railCost,
    sewingSell: 0,
    sewingCost: 0,
    installSell,
    installCost,
    breakdownText,
  });
}


export function calculateProjectTotals(project: ProjectOrder, settings: BusinessSettings) {
  let totalUnits = 0;
  let subtotalSell = 0;
  let subtotalCost = 0;
  let totalMainFabricMeters = 0;
  let totalSheerFabricMeters = 0;
  let totalRailMeters = 0;
  let totalSheerRailMeters = 0;
  let totalRingsHooks = 0;
  let totalBrackets = 0;
  let totalBlindsM2 = 0;

  for (const w of project.windows) {
    totalUnits += w.qty;
    subtotalSell += w.calc.totalSell;
    subtotalCost += w.calc.totalCost;
    totalMainFabricMeters += w.calc.fabricMetersMain;
    totalSheerFabricMeters += w.calc.fabricMetersSheer;
    totalRailMeters += w.calc.railMetersMain;
    totalSheerRailMeters += w.calc.railMetersSheer;
    totalRingsHooks += w.calc.ringsOrHooks;
    totalBrackets += w.calc.bracketsCount;
    if (w.category !== 'gorden' && w.category !== 'vitrase') {
      totalBlindsM2 += w.calc.billingQty;
    }
  }

  const discountAmount =
    project.discountType === 'percent'
      ? Math.round(subtotalSell * (Math.max(0, Math.min(100, project.discountValue)) / 100))
      : Math.min(subtotalSell, Math.max(0, Math.round(project.discountValue)));

  const afterDiscount = Math.max(0, subtotalSell - discountAmount);
  const taxAmount = project.includeTax
    ? Math.round(afterDiscount * (settings.taxPercent / 100))
    : 0;
  const grandTotal = afterDiscount + (Math.max(0, project.transportFee) || 0) + taxAmount;
  const balanceDue = Math.max(0, grandTotal - (Math.max(0, project.dpPaid) || 0));
  const estimatedProfit = afterDiscount - subtotalCost;
  const marginPercent =
    afterDiscount > 0 ? Math.round((estimatedProfit / afterDiscount) * 100) : 0;

  return {
    totalUnits,
    subtotalSell,
    subtotalCost,
    discountAmount,
    taxAmount,
    grandTotal,
    balanceDue,
    estimatedProfit,
    marginPercent,
    totalMainFabricMeters: Math.round(totalMainFabricMeters * 10) / 10,
    totalSheerFabricMeters: Math.round(totalSheerFabricMeters * 10) / 10,
    totalRailMeters: Math.round(totalRailMeters * 10) / 10,
    totalSheerRailMeters: Math.round(totalSheerRailMeters * 10) / 10,
    totalRingsHooks,
    totalBrackets,
    totalBlindsM2: Math.round(totalBlindsM2 * 100) / 100,
  };
}

export function buildWhatsAppQuoteMessage(
  project: ProjectOrder,
  settings: BusinessSettings
): string {
  const totals = calculateProjectTotals(project, settings);
  const lines: string[] = [];

  lines.push(`*PENAWARAN HARGA — ${settings.businessName.toUpperCase()}*`);
  lines.push(`No. Ref: ${project.code} | Tgl: ${project.surveyDate}`);
  lines.push(`Status: ${STATUS_META[project.status].label}`);
  lines.push('');
  lines.push(`Kepada Yth: *${project.clientName}*`);
  if (project.address) lines.push(`Lokasi: ${project.address}`);
  lines.push('');
  lines.push('*RINCIAN PESANAN:*');

  project.windows.forEach((w, idx) => {
    lines.push(
      `${idx + 1}. *${w.roomName}* (${w.widthCm}×${w.heightCm} cm, ${w.qty} unit)`
    );
    lines.push(`   ${w.productNameSnapshot}`);
    if (w.includeSheer && w.sheerProductNameSnapshot) {
      lines.push(`   + Vitrase: ${w.sheerProductNameSnapshot}`);
    }
    lines.push(`   ${w.calc.breakdownText}`);
    lines.push(`   Harga: *${formatRupiah(w.calc.totalSell)}*`);
  });

  lines.push('');
  lines.push(`Subtotal (${totals.totalUnits} unit): ${formatRupiah(totals.subtotalSell)}`);
  if (totals.discountAmount > 0) {
    lines.push(`Diskon: -${formatRupiah(totals.discountAmount)}`);
  }
  if (project.transportFee > 0) {
    lines.push(`Transport/Kirim: ${formatRupiah(project.transportFee)}`);
  }
  if (project.includeTax) {
    lines.push(`PPN (${settings.taxPercent}%): ${formatRupiah(totals.taxAmount)}`);
  }
  lines.push(`*TOTAL AKHIR: ${formatRupiah(totals.grandTotal)}*`);

  if (project.dpPaid > 0) {
    lines.push(`DP Diterima: ${formatRupiah(project.dpPaid)}`);
    lines.push(`*Sisa Pelunasan: ${formatRupiah(totals.balanceDue)}*`);
  }

  lines.push('');
  lines.push('*Ketentuan & Pembayaran:*');
  lines.push(settings.quoteTerms);
  lines.push(`Rekening: ${settings.bankInfo}`);
  if (settings.warrantyNote) lines.push(settings.warrantyNote);
  lines.push('');
  lines.push(`Terima kasih,`);
  lines.push(`${settings.businessName} (${settings.phone})`);

  return lines.join('\n');
}
