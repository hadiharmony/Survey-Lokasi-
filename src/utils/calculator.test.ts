import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppQuoteMessage,
  calculateProjectTotals,
  calculateSharpPointKanopi,
  calculateSharpPointRoller,
  calculateSharpPointVenetian,
  calculateSharpPointVertical,
  calculateSharpPointWooden,
  calculateSharpPointZebra,
  calculateWindowItem,
  formatNumber,
  formatRupiah,
  generateProjectCode,
  normalizeWhatsAppPhone,
} from './calculator';
import { DEFAULT_SETTINGS, SEED_CATALOG } from '../data/seedData';
import { SHARPPOINT_ROLLER_MATRIX } from '../data/rollerMatrix';
import { SHARPPOINT_VERTICAL_MATRIX } from '../data/verticalMatrix';
import { SHARPPOINT_VENETIAN_VARIANTS } from '../data/venetianMatrix';
import { SHARPPOINT_WOODEN_VARIANTS } from '../data/woodenMatrix';
import { SHARPPOINT_ZEBRA_MATRIX } from '../data/zebraMatrix';
import { ProjectOrder, WindowItem } from '../types/gorden';

const curtain280 = SEED_CATALOG[0]; // Blackout Linen Charcoal (280cm)
const sheer280 = SEED_CATALOG[2]; // Vitrase Voile Linen Ivory (280cm)
const rollerCatalog = SEED_CATALOG[3]; // Roller Blackout Slate Grey (m2)

describe('format & helper utilities', () => {
  it('formats rupiah safely including non-finite values', () => {
    expect(formatRupiah(150000)).toContain('150.000');
    expect(formatRupiah(Number.NaN)).toContain('0');
    expect(formatRupiah(Number.POSITIVE_INFINITY)).toContain('0');
  });

  it('formats Indonesian decimal numbers safely', () => {
    expect(formatNumber(2.5, 1)).toBe('2,5');
    expect(formatNumber(Number.NaN, 2)).toBe('0,00');
  });

  it('normalizes Indonesian WhatsApp phone numbers', () => {
    expect(normalizeWhatsAppPhone('0812-8800-4455')).toBe('6281288004455');
    expect(normalizeWhatsAppPhone('6281288004455')).toBe('6281288004455');
    expect(normalizeWhatsAppPhone('81288004455')).toBe('6281288004455');
    expect(normalizeWhatsAppPhone('')).toBe('');
  });
});

describe('generateProjectCode', () => {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const prefix = `UG-${yy}${mm}-`;

  it('starts from 001 when there are no existing projects', () => {
    expect(generateProjectCode([])).toBe(`${prefix}001`);
  });

  it('uses max existing sequence + 1 even after deleting earlier projects', () => {
    const existing = [{ code: `${prefix}002` }, { code: `${prefix}005` }];
    expect(generateProjectCode(existing)).toBe(`${prefix}006`);
  });

  it('ignores codes from other months or custom formats', () => {
    const existing = [{ code: 'UG-2401-099' }, { code: 'CUSTOM-777' }, { code: `${prefix}003` }];
    expect(generateProjectCode(existing)).toBe(`${prefix}004`);
  });
});

describe('calculateWindowItem', () => {
  it('calculates wide-width (280cm) curtain sideways with 30cm width & height seam allowance', () => {
    const result = calculateWindowItem({
      widthCm: 200,
      heightCm: 250,
      qty: 1,
      product: curtain280,
      pleatRatio: 2.0,
      curtainStyle: 'smokering',
      railType: 'soka',
      includeRail: true,
      includeSheer: false,
      includeBoxCover: false,
      includeInstall: true,
      settings: DEFAULT_SETTINGS,
    });

    // 250 + 30 = 280 <= 280 (1 drop); (2.0 * 2.0 + 0.3) = 4.3 m
    expect(result.fabricMetersMain).toBe(4.3);
    expect(result.railMetersMain).toBe(2.0);
    expect(result.materialSell).toBe(Math.round(4.3 * curtain280.sellPrice));
    expect(result.totalSell).toBe(
      result.materialSell + result.railSell + result.sewingSell + result.installSell
    );
    expect(result.estimatedProfit).toBe(result.totalSell - result.totalCost);
  });

  it('doubles panels for wide-width (280cm) curtain when height + 30cm exceeds 280cm', () => {
    const normal = calculateWindowItem({
      widthCm: 200,
      heightCm: 250,
      qty: 1,
      product: curtain280,
      pleatRatio: 2.0,
      curtainStyle: 'smokering',
      railType: 'soka',
      includeRail: false,
      includeSheer: false,
      includeBoxCover: false,
      includeInstall: false,
      settings: DEFAULT_SETTINGS,
    });
    const tall = calculateWindowItem({
      widthCm: 200,
      heightCm: 260,
      qty: 1,
      product: curtain280,
      pleatRatio: 2.0,
      curtainStyle: 'smokering',
      railType: 'soka',
      includeRail: false,
      includeSheer: false,
      includeBoxCover: false,
      includeInstall: false,
      settings: DEFAULT_SETTINGS,
    });

    expect(tall.fabricMetersMain).toBe(normal.fabricMetersMain * 2);
  });

  it('calculates standard-width (140cm) curtain per panel with 30cm seam allowance and optional hook/tassel', () => {
    const narrowFabric = { ...curtain280, id: 'cat-140', fabricWidthCm: 140 };
    const result = calculateWindowItem({
      widthCm: 150,
      heightCm: 200,
      qty: 1,
      product: narrowFabric,
      pleatRatio: 2.0,
      curtainStyle: 'ripple',
      railType: 'minimalis',
      includeRail: true,
      includeSheer: true,
      sheerProduct: sheer280,
      includeBoxCover: false,
      includeHook: true,
      includeTassel: true,
      includeInstall: false,
      settings: DEFAULT_SETTINGS,
    });

    // ceil((150 * 2 + 30) / 135) = 3 panels; 3 * (200 + 30)/100 = 6.9 m
    expect(result.fabricMetersMain).toBe(6.9);
    // sheer280: (1.5 * 2 + 0.3) = 3.3 m
    expect(result.fabricMetersSheer).toBe(3.3);
    expect(result.sheerSell).toBeGreaterThan(0);
    expect(result.addonsSell).toBe(
      DEFAULT_SETTINGS.hookSellPerPair + DEFAULT_SETTINGS.tasselSellPerPair
    );
    expect(result.addonsCost).toBe(
      DEFAULT_SETTINGS.hookCostPerPair + DEFAULT_SETTINGS.tasselCostPerPair
    );
    expect(result.addonsLabel).toBe('Hook 1 psg + Tassel 1 psg');
    expect(result.breakdownText).toContain('Vitrase');
    expect(result.breakdownText).toContain('Hook 1 psg');
    expect(result.breakdownText).toContain('Tassel 1 psg');
  });

  it('enforces minimum blinds area and supports box cover for roller/zebra', () => {
    const result = calculateWindowItem({
      widthCm: 60,
      heightCm: 80,
      qty: 2,
      product: rollerCatalog,
      pleatRatio: 2.0,
      curtainStyle: 'smokering',
      railType: 'soka',
      includeRail: false,
      includeSheer: false,
      includeBoxCover: true,
      includeInstall: false,
      settings: DEFAULT_SETTINGS,
    });

    // effW=1m, effH=1m -> 1 m2/unit * 2 = 2 m2 billing qty
    expect(result.billingQty).toBe(2);
    expect(result.railMetersMain).toBe(2);
    expect(result.railSell).toBe(2 * DEFAULT_SETTINGS.boxCoverPricePerMeter);
  });
});

describe('SharpPoint matrix calculators', () => {
  it('calculates Roller blinds with finite values and positive margin when dealer discount >= client discount', () => {
    const row = SHARPPOINT_ROLLER_MATRIX.find((r) => r.prices.flexi_stop !== undefined)!;
    const res = calculateSharpPointRoller({
      widthCm: 150,
      heightCm: 200,
      qty: 2,
      row,
      systemId: 'flexi_stop',
      includeInstall: true,
      installMode: 'per_m2',
      settings: {
        ...DEFAULT_SETTINGS,
        rollerDealerDiscountPct: 35,
        rollerClientDiscountPct: 25,
      },
    });

    expect(Number.isFinite(res.totalSell)).toBe(true);
    expect(res.totalSell).toBeGreaterThan(res.totalCost);
    expect(res.estimatedProfit).toBe(res.totalSell - res.totalCost);
  });

  it('calculates Vertical, Venetian, Wooden, Zebra, and Kanopi without NaN', () => {
    const vRow = SHARPPOINT_VERTICAL_MATRIX[0];
    const vRes = calculateSharpPointVertical({
      widthCm: 200,
      heightCm: 220,
      qty: 1,
      row: vRow,
      systemId: 'box_og',
      slatSize: '127mm',
      wandControl: false,
      sloped: false,
      curved: false,
      motorOption: 'none',
      addRemote: false,
      includeInstall: true,
      installMode: 'per_m2',
      settings: DEFAULT_SETTINGS,
    });
    expect(vRes.totalSell).toBeGreaterThan(0);

    const venRes = calculateSharpPointVenetian({
      widthCm: 120,
      heightCm: 150,
      qty: 1,
      variant: SHARPPOINT_VENETIAN_VARIANTS[0],
      colorCombo: 'standard',
      holdDownQty: 0,
      sloped: false,
      motorOption: 'none',
      includeMotorInstall: false,
      includeInstall: true,
      installMode: 'per_m2',
      settings: DEFAULT_SETTINGS,
    });
    expect(venRes.totalSell).toBeGreaterThan(0);

    const wdRes = calculateSharpPointWooden({
      widthCm: 140,
      heightCm: 180,
      qty: 1,
      variant: SHARPPOINT_WOODEN_VARIANTS[0],
      upgradeBox35: false,
      motorOption: 'none',
      includeMotorInstall: false,
      includeInstall: true,
      installMode: 'per_m2',
      settings: DEFAULT_SETTINGS,
    });
    expect(wdRes.totalSell).toBeGreaterThan(0);

    const zRow = SHARPPOINT_ZEBRA_MATRIX.find((r) => r.prices.cover_box !== undefined) || SHARPPOINT_ZEBRA_MATRIX[0];
    const zRes = calculateSharpPointZebra({
      widthCm: 130,
      heightCm: 160,
      qty: 1,
      row: zRow,
      systemId: 'cover_box',
      includeInstall: true,
      installMode: 'per_m2',
      settings: DEFAULT_SETTINGS,
    });
    expect(zRes.totalSell).toBeGreaterThan(0);

    const kRes = calculateSharpPointKanopi({
      widthCm: 300,
      heightCm: 400,
      qty: 1,
      kind: 'permanen',
      lipatModel: 'standart',
      permanenModel: 1,
      frameMaterial: 'besi',
      sideHeightCm: 80,
      slopeDepthCm: 200,
      includeInstall: true,
      installMode: 'per_m2',
      settings: DEFAULT_SETTINGS,
    });
    expect(kRes.totalSell).toBeGreaterThan(0);
    expect(Number.isFinite(kRes.totalCost)).toBe(true);
  });
});

describe('calculateProjectTotals & WhatsApp quote', () => {
  const sampleCalc = calculateWindowItem({
    widthCm: 200,
    heightCm: 220,
    qty: 1,
    product: curtain280,
    pleatRatio: 2.0,
    curtainStyle: 'smokering',
    railType: 'soka',
    includeRail: true,
    includeSheer: false,
    includeBoxCover: false,
    includeInstall: true,
    settings: DEFAULT_SETTINGS,
  });

  const windowItem: WindowItem = {
    id: 'w-1',
    roomName: 'Ruang Tamu',
    category: 'gorden',
    productId: curtain280.id,
    productNameSnapshot: curtain280.name,
    widthCm: 200,
    heightCm: 220,
    qty: 1,
    mountType: 'outside',
    pleatRatio: 2.0,
    curtainStyle: 'smokering',
    railType: 'soka',
    includeRail: true,
    includeSheer: false,
    includeBoxCover: false,
    includeInstall: true,
    colorHexSnapshot: curtain280.colorHex,
    notes: '',
    calc: sampleCalc,
  };

  const project: ProjectOrder = {
    id: 'p-1',
    code: 'UG-2612-001',
    clientName: 'Ibu Sari',
    clientPhone: '081234567890',
    address: 'Jakarta Selatan',
    surveyDate: '2026-12-25',
    status: 'penawaran',
    windows: [windowItem],
    discountType: 'percent',
    discountValue: 10,
    transportFee: 100000,
    includeTax: true,
    dpPaid: 500000,
    notes: '',
    createdAt: '2026-12-25T00:00:00.000Z',
    updatedAt: '2026-12-25T00:00:00.000Z',
  };

  it('computes discount, tax, grand total, balance due, and margin accurately', () => {
    const totals = calculateProjectTotals(project, DEFAULT_SETTINGS);
    const expectedDiscount = Math.round(sampleCalc.totalSell * 0.1);
    const afterDiscount = sampleCalc.totalSell - expectedDiscount;
    const expectedTax = Math.round(afterDiscount * (DEFAULT_SETTINGS.taxPercent / 100));
    const expectedGrand = afterDiscount + 100000 + expectedTax;

    expect(totals.discountAmount).toBe(expectedDiscount);
    expect(totals.taxAmount).toBe(expectedTax);
    expect(totals.grandTotal).toBe(expectedGrand);
    expect(totals.balanceDue).toBe(expectedGrand - 500000);
    expect(totals.estimatedProfit).toBe(afterDiscount - sampleCalc.totalCost);
  });

  it('clamps percent discount at 100% and nominal discount at subtotal', () => {
    const overPct = calculateProjectTotals({ ...project, discountValue: 150 }, DEFAULT_SETTINGS);
    expect(overPct.discountAmount).toBe(sampleCalc.totalSell);
    expect(overPct.taxAmount).toBe(0);
    expect(overPct.marginPercent).toBe(0);

    const overNominal = calculateProjectTotals(
      { ...project, discountType: 'nominal', discountValue: 999999999 },
      DEFAULT_SETTINGS
    );
    expect(overNominal.discountAmount).toBe(sampleCalc.totalSell);
  });

  it('builds readable WhatsApp quote containing key project details', () => {
    const msg = buildWhatsAppQuoteMessage(project, DEFAULT_SETTINGS);
    expect(msg).toContain('UG-2612-001');
    expect(msg).toContain('Ibu Sari');
    expect(msg).toContain('Ruang Tamu');
    expect(msg).toContain('TOTAL AKHIR:');
    expect(msg).toContain('Sisa Pelunasan:');
  });
});
