import {
  AppDataState,
  CatalogItem,
  OrderStatus,
  ORDER_STATUS_SEQUENCE,
  ProductCategory,
  ProjectOrder,
  WindowItem,
} from '../types/gorden';
import { DEFAULT_SETTINGS, createSeedState } from '../data/seedData';

export const STORAGE_KEY = 'ukurgorden_app_state_v1';

const VALID_CATEGORIES = new Set<ProductCategory>([
  'gorden',
  'vitrase',
  'roller',
  'zebra',
  'vertical',
  'wooden',
  'venetian',
]);

const VALID_STATUSES = new Set<OrderStatus>(ORDER_STATUS_SEQUENCE);

const LEGACY_WEBP_PATHS = new Set<string>([
  '/assets/aistudio/hero_curtain_living_1798125382152_db9d95f4.jpg',
  '/assets/aistudio/fabric_blackout_charcoal_1798125383062_29d9ed0e.jpg',
  '/assets/aistudio/fabric_sheer_ivory_1798125383488_7e63f6ca.jpg',
  '/assets/aistudio/blinds_zebra_modern_1798125383648_f1dc7946.jpg',
  '/assets/aistudio/blinds_wooden_walnut_1798125384962_01292315.jpg',
  '/assets/aistudio/Screenshot_20261225-210537_2_d9bfe57f.jpg',
  '/assets/aistudio/Screenshot_20261225-212018_2_efde225b.jpg',
  '/assets/aistudio/Screenshot_20261225-213255_2_ef1ff630.jpg',
  '/assets/aistudio/Screenshot_20261225-213302_2_d59b9306.jpg',
  '/assets/aistudio/Screenshot_20261225-213451_2_bb6c7e15.jpg',
  '/assets/aistudio/Screenshot_20261225-213524_2_74185423.jpg',
]);

export interface SaveDataResult {
  ok: boolean;
  error?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function migrateAssetUrl(url: unknown): string | undefined {
  if (typeof url !== 'string' || !url.trim()) return undefined;
  if (LEGACY_WEBP_PATHS.has(url)) {
    return url.replace(/\.jpg$/i, '.webp');
  }
  return url;
}

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function sanitizeCatalogItem(raw: unknown): CatalogItem | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (typeof raw.name !== 'string' || !raw.name.trim()) return null;
  if (typeof raw.category !== 'string' || !VALID_CATEGORIES.has(raw.category as ProductCategory)) {
    return null;
  }

  const migratedImage = migrateAssetUrl(raw.imageUrl);
  const category = raw.category as ProductCategory;
  const unit = raw.unit === 'meter' || raw.unit === 'm2'
    ? raw.unit
    : category === 'gorden' || category === 'vitrase'
      ? 'meter'
      : 'm2';

  return {
    ...(raw as unknown as CatalogItem),
    code: typeof raw.code === 'string' ? raw.code : raw.id,
    unit,
    costPrice: Math.max(0, toFiniteNumber(raw.costPrice, 0)),
    sellPrice: Math.max(0, toFiniteNumber(raw.sellPrice, 0)),
    colorHex: typeof raw.colorHex === 'string' && raw.colorHex.trim() ? raw.colorHex : '#5A626B',
    opacityLevel: typeof raw.opacityLevel === 'string' ? (raw.opacityLevel as CatalogItem['opacityLevel']) : 'Blackout',
    imageUrl: migratedImage,
    inStock: typeof raw.inStock === 'boolean' ? raw.inStock : true,
  };
}

function sanitizeWindowItem(raw: unknown): WindowItem | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (!isRecord(raw.calc)) return null;

  const calc = raw.calc;
  return {
    ...(raw as unknown as WindowItem),
    roomName: typeof raw.roomName === 'string' ? raw.roomName : 'Ruangan',
    widthCm: Math.max(1, toFiniteNumber(raw.widthCm, 100)),
    heightCm: Math.max(1, toFiniteNumber(raw.heightCm, 100)),
    qty: Math.max(1, Math.floor(toFiniteNumber(raw.qty, 1))),
    calc: {
      ...(calc as unknown as WindowItem['calc']),
      totalSell: Math.max(0, toFiniteNumber(calc.totalSell, 0)),
      totalCost: Math.max(0, toFiniteNumber(calc.totalCost, 0)),
      estimatedProfit: toFiniteNumber(calc.estimatedProfit, 0),
      marginPercent: toFiniteNumber(calc.marginPercent, 0),
      fabricMetersMain: Math.max(0, toFiniteNumber(calc.fabricMetersMain, 0)),
      fabricMetersSheer: Math.max(0, toFiniteNumber(calc.fabricMetersSheer, 0)),
      railMetersMain: Math.max(0, toFiniteNumber(calc.railMetersMain, 0)),
      railMetersSheer: Math.max(0, toFiniteNumber(calc.railMetersSheer, 0)),
      ringsOrHooks: Math.max(0, toFiniteNumber(calc.ringsOrHooks, 0)),
      bracketsCount: Math.max(0, toFiniteNumber(calc.bracketsCount, 0)),
      billingQty: Math.max(0, toFiniteNumber(calc.billingQty, 0)),
      breakdownText: typeof calc.breakdownText === 'string' ? calc.breakdownText : '',
    },
  };
}

function sanitizeProjectOrder(raw: unknown): ProjectOrder | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (!Array.isArray(raw.windows)) return null;

  const windows = raw.windows
    .map(sanitizeWindowItem)
    .filter((w): w is WindowItem => w !== null);

  const nowIso = new Date().toISOString();
  const status =
    typeof raw.status === 'string' && VALID_STATUSES.has(raw.status as OrderStatus)
      ? (raw.status as OrderStatus)
      : 'survei';

  return {
    ...(raw as unknown as ProjectOrder),
    code: typeof raw.code === 'string' && raw.code.trim() ? raw.code : raw.id,
    clientName: typeof raw.clientName === 'string' && raw.clientName.trim() ? raw.clientName : 'Klien',
    clientPhone: typeof raw.clientPhone === 'string' ? raw.clientPhone : '',
    address: typeof raw.address === 'string' ? raw.address : '',
    surveyDate: typeof raw.surveyDate === 'string' && raw.surveyDate.trim() ? raw.surveyDate : nowIso.slice(0, 10),
    status,
    windows,
    discountType: raw.discountType === 'nominal' ? 'nominal' : 'percent',
    discountValue: Math.max(0, toFiniteNumber(raw.discountValue, 0)),
    transportFee: Math.max(0, toFiniteNumber(raw.transportFee, 0)),
    includeTax: Boolean(raw.includeTax),
    dpPaid: Math.max(0, toFiniteNumber(raw.dpPaid, 0)),
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : nowIso,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : nowIso,
  };
}

function migrateAndNormalizeState(
  parsed: unknown,
  options: { strict: boolean }
): AppDataState {
  if (!isRecord(parsed) || !Array.isArray(parsed.catalog) || !Array.isArray(parsed.projects)) {
    throw new Error('Struktur data tidak valid');
  }

  const catalog = parsed.catalog
    .map(sanitizeCatalogItem)
    .filter((item): item is CatalogItem => item !== null);
  const projects = parsed.projects
    .map(sanitizeProjectOrder)
    .filter((proj): proj is ProjectOrder => proj !== null);

  if (options.strict) {
    if (parsed.catalog.length > 0 && catalog.length === 0) {
      throw new Error('Data katalog pada file cadangan tidak valid');
    }
    if (parsed.projects.length > 0 && projects.length === 0) {
      throw new Error('Data proyek pada file cadangan tidak valid');
    }
  }

  const prevVersion = Math.max(1, Math.floor(toFiniteNumber(parsed.version, 1)));
  const prevSettings = isRecord(parsed.settings)
    ? (parsed.settings as Partial<AppDataState['settings']>)
    : {};

  const migratedClientDiscount =
    prevVersion < 2 &&
    (prevSettings.rollerClientDiscountPct === undefined ||
      prevSettings.rollerClientDiscountPct === 0)
      ? DEFAULT_SETTINGS.rollerClientDiscountPct
      : toFiniteNumber(
          prevSettings.rollerClientDiscountPct,
          DEFAULT_SETTINGS.rollerClientDiscountPct
        );

  const migratedMotorClientDiscount = toFiniteNumber(
    prevSettings.rollerMotorizedClientDiscountPct,
    DEFAULT_SETTINGS.rollerMotorizedClientDiscountPct
  );

  const prevRailPrices: Record<string, unknown> = isRecord(prevSettings.railPrices)
    ? prevSettings.railPrices
    : {};

  return {
    version: Math.max(prevVersion, 2),
    catalog: catalog.length > 0 ? catalog : createSeedState().catalog,
    projects,
    settings: {
      ...DEFAULT_SETTINGS,
      ...prevSettings,
      rollerClientDiscountPct: migratedClientDiscount,
      rollerMotorizedClientDiscountPct: migratedMotorClientDiscount,
      railPrices: {
        soka: {
          ...DEFAULT_SETTINGS.railPrices.soka,
          ...(isRecord(prevRailPrices.soka) ? prevRailPrices.soka : {}),
        },
        minimalis: {
          ...DEFAULT_SETTINGS.railPrices.minimalis,
          ...(isRecord(prevRailPrices.minimalis) ? prevRailPrices.minimalis : {}),
        },
        heavy_duty: {
          ...DEFAULT_SETTINGS.railPrices.heavy_duty,
          ...(isRecord(prevRailPrices.heavy_duty) ? prevRailPrices.heavy_duty : {}),
        },
      },
    },
  };
}

export function loadAppData(): AppDataState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed: unknown = JSON.parse(raw);
    return migrateAndNormalizeState(parsed, { strict: false });
  } catch {
    return createSeedState();
  }
}

export function saveAppData(state: AppDataState): SaveDataResult {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    const isQuotaExceeded =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014);

    if (isQuotaExceeded) {
      return {
        ok: false,
        error:
          'Penyimpanan perangkat penuh — perubahan terakhir belum tersimpan. Unduh cadangan JSON di menu Pengaturan lalu hapus proyek lama.',
      };
    }

    return {
      ok: false,
      error:
        'Gagal menyimpan data ke penyimpanan browser (mungkin mode privat atau penyimpanan diblokir). Perubahan hanya aktif sementara.',
    };
  }
}

export function exportAppDataToJson(state: AppDataState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `ukurgorden-backup-${dateTag}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedBackup(rawText: string): AppDataState {
  const parsed: unknown = JSON.parse(rawText);
  return migrateAndNormalizeState(parsed, { strict: true });
}
