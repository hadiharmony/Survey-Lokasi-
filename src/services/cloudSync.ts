import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AppDataState,
  BusinessSettings,
  CatalogItem,
  ProjectOrder,
} from '../types/gorden';
import { DEFAULT_SETTINGS, createSeedState } from '../data/seedData';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';

const MAX_WINDOWS_PER_PROJECT = 100;
const MAX_DOCS_QUERY = 200;

export interface CloudWorkspaceSummary {
  exists: boolean;
  projectCount: number;
  catalogCount: number;
  updatedAtIso?: string;
}

export interface PullCloudResult {
  exists: boolean;
  state?: AppDataState;
  updatedAtIso?: string;
}

function safeId(raw: string, fallbackPrefix: string): string {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val : fallback;
  return s.slice(0, maxLen);
}

function clampNum(val: unknown, fallback = 0, maxVal?: number): number {
  const n = Number(val);
  const safe = Number.isFinite(n) && n >= 0 ? n : fallback;
  return maxVal !== undefined ? Math.min(maxVal, safe) : safe;
}

/** Recursively removes undefined values so Firestore never rejects payloads. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((v) => stripUndefined(v)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function timestampToIso(ts: unknown): string | undefined {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string' && ts.trim()) {
    return ts;
  }
  return undefined;
}

function buildSettingsPayload(
  uid: string,
  version: number,
  settings: BusinessSettings,
  existingCreatedAt?: unknown
) {
  return {
    ownerId: uid,
    version: Math.max(1, Math.floor(clampNum(version, 2))),
    businessName: clampStr(settings.businessName, 120, DEFAULT_SETTINGS.businessName),
    tagline: clampStr(settings.tagline, 200, DEFAULT_SETTINGS.tagline),
    phone: clampStr(settings.phone, 40),
    address: clampStr(settings.address, 300),
    bankInfo: clampStr(settings.bankInfo, 200),
    quoteTerms: clampStr(settings.quoteTerms, 1000),
    warrantyNote: clampStr(settings.warrantyNote, 500),
    defaultPleatRatio: clampNum(settings.defaultPleatRatio, DEFAULT_SETTINGS.defaultPleatRatio),
    minBlindsM2: clampNum(settings.minBlindsM2, DEFAULT_SETTINGS.minBlindsM2),
    sewingSellPerMeter: clampNum(settings.sewingSellPerMeter, DEFAULT_SETTINGS.sewingSellPerMeter),
    sewingCostPerMeter: clampNum(settings.sewingCostPerMeter, DEFAULT_SETTINGS.sewingCostPerMeter),
    installFeePerUnit: clampNum(settings.installFeePerUnit, DEFAULT_SETTINGS.installFeePerUnit),
    installCostPerUnit: clampNum(settings.installCostPerUnit, DEFAULT_SETTINGS.installCostPerUnit),
    boxCoverPricePerMeter: clampNum(settings.boxCoverPricePerMeter, DEFAULT_SETTINGS.boxCoverPricePerMeter),
    boxCoverCostPerMeter: clampNum(settings.boxCoverCostPerMeter, DEFAULT_SETTINGS.boxCoverCostPerMeter),
    hookSellPerPair: clampNum(settings.hookSellPerPair, DEFAULT_SETTINGS.hookSellPerPair),
    hookCostPerPair: clampNum(settings.hookCostPerPair, DEFAULT_SETTINGS.hookCostPerPair),
    tasselSellPerPair: clampNum(settings.tasselSellPerPair, DEFAULT_SETTINGS.tasselSellPerPair),
    tasselCostPerPair: clampNum(settings.tasselCostPerPair, DEFAULT_SETTINGS.tasselCostPerPair),
    taxPercent: clampNum(settings.taxPercent, DEFAULT_SETTINGS.taxPercent, 100),
    railPrices: {
      soka: {
        label: clampStr(settings.railPrices?.soka?.label, 100, DEFAULT_SETTINGS.railPrices.soka.label),
        costPerMeter: clampNum(settings.railPrices?.soka?.costPerMeter, DEFAULT_SETTINGS.railPrices.soka.costPerMeter),
        sellPerMeter: clampNum(settings.railPrices?.soka?.sellPerMeter, DEFAULT_SETTINGS.railPrices.soka.sellPerMeter),
      },
      minimalis: {
        label: clampStr(settings.railPrices?.minimalis?.label, 100, DEFAULT_SETTINGS.railPrices.minimalis.label),
        costPerMeter: clampNum(settings.railPrices?.minimalis?.costPerMeter, DEFAULT_SETTINGS.railPrices.minimalis.costPerMeter),
        sellPerMeter: clampNum(settings.railPrices?.minimalis?.sellPerMeter, DEFAULT_SETTINGS.railPrices.minimalis.sellPerMeter),
      },
      heavy_duty: {
        label: clampStr(settings.railPrices?.heavy_duty?.label, 100, DEFAULT_SETTINGS.railPrices.heavy_duty.label),
        costPerMeter: clampNum(settings.railPrices?.heavy_duty?.costPerMeter, DEFAULT_SETTINGS.railPrices.heavy_duty.costPerMeter),
        sellPerMeter: clampNum(settings.railPrices?.heavy_duty?.sellPerMeter, DEFAULT_SETTINGS.railPrices.heavy_duty.sellPerMeter),
      },
    },
    rollerDealerDiscountPct: clampNum(settings.rollerDealerDiscountPct, DEFAULT_SETTINGS.rollerDealerDiscountPct, 100),
    rollerClientDiscountPct: clampNum(settings.rollerClientDiscountPct, DEFAULT_SETTINGS.rollerClientDiscountPct, 100),
    rollerMotorizedClientDiscountPct: clampNum(
      settings.rollerMotorizedClientDiscountPct,
      DEFAULT_SETTINGS.rollerMotorizedClientDiscountPct,
      100
    ),
    rollerInstallRatePerM2: clampNum(settings.rollerInstallRatePerM2, DEFAULT_SETTINGS.rollerInstallRatePerM2),
    rollerInstallMinM2: clampNum(settings.rollerInstallMinM2, DEFAULT_SETTINGS.rollerInstallMinM2),
    createdAt: existingCreatedAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

function buildCatalogPayload(
  uid: string,
  item: CatalogItem,
  existingCreatedAt?: unknown
) {
  const id = safeId(item.id, 'cat');
  const payload: Record<string, unknown> = {
    ownerId: uid,
    id,
    code: clampStr(item.code, 64, id),
    name: clampStr(item.name, 160, 'Item Katalog'),
    category: item.category,
    unit: item.unit,
    costPrice: clampNum(item.costPrice, 0),
    sellPrice: clampNum(item.sellPrice, 0),
    colorHex: clampStr(item.colorHex, 20, '#5A626B'),
    opacityLevel: item.opacityLevel,
    inStock: Boolean(item.inStock),
    createdAt: existingCreatedAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (item.fabricWidthCm !== undefined && Number.isFinite(item.fabricWidthCm)) {
    payload.fabricWidthCm = clampNum(item.fabricWidthCm, 280);
  }
  if (typeof item.imageUrl === 'string' && item.imageUrl.trim()) {
    payload.imageUrl = clampStr(item.imageUrl, 500);
  }
  if (typeof item.notes === 'string') {
    payload.notes = clampStr(item.notes, 500);
  }
  return { id, payload };
}

function buildProjectPayload(
  uid: string,
  project: ProjectOrder,
  existingCreatedAt?: unknown
) {
  const id = safeId(project.id, 'prj');
  const nowIso = new Date().toISOString();
  const safeWindows = stripUndefined(
    Array.isArray(project.windows)
      ? project.windows.slice(0, MAX_WINDOWS_PER_PROJECT)
      : []
  );

  const payload: Record<string, unknown> = {
    ownerId: uid,
    id,
    code: clampStr(project.code, 64, id),
    clientName: clampStr(project.clientName, 160, 'Klien'),
    clientPhone: clampStr(project.clientPhone, 40),
    address: clampStr(project.address, 300),
    surveyDate: clampStr(project.surveyDate, 32, nowIso.slice(0, 10)),
    status: project.status,
    windows: safeWindows,
    discountType: project.discountType === 'nominal' ? 'nominal' : 'percent',
    discountValue: clampNum(project.discountValue, 0),
    transportFee: clampNum(project.transportFee, 0),
    includeTax: Boolean(project.includeTax),
    dpPaid: clampNum(project.dpPaid, 0),
    notes: clampStr(project.notes, 1000),
    clientCreatedAt: clampStr(project.createdAt, 40, nowIso),
    clientUpdatedAt: clampStr(project.updatedAt, 40, nowIso),
    createdAt: existingCreatedAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (typeof project.installDate === 'string' && project.installDate.trim()) {
    payload.installDate = clampStr(project.installDate, 32);
  }
  return { id, payload };
}

async function ensureWorkspaceRoot(uid: string, displayName: string): Promise<void> {
  const rootPath = `workspaces/${uid}`;
  const rootRef = doc(db, 'workspaces', uid);
  try {
    const snap = await getDoc(rootRef);
    if (!snap.exists()) {
      await setDoc(rootRef, {
        ownerId: uid,
        displayName: clampStr(displayName, 120, 'UkurGorden'),
        schemaVersion: 2,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(rootRef, {
        displayName: clampStr(displayName, 120, 'UkurGorden'),
        schemaVersion: 2,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, rootPath);
  }
}

export async function getCloudWorkspaceSummary(
  uid: string
): Promise<CloudWorkspaceSummary> {
  const rootPath = `workspaces/${uid}`;
  try {
    const rootSnap = await getDoc(doc(db, 'workspaces', uid));
    if (!rootSnap.exists()) {
      return { exists: false, projectCount: 0, catalogCount: 0 };
    }
    const [catalogSnap, projectsSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, 'workspaces', uid, 'catalog'),
          where('ownerId', '==', uid),
          limit(MAX_DOCS_QUERY)
        )
      ),
      getDocs(
        query(
          collection(db, 'workspaces', uid, 'projects'),
          where('ownerId', '==', uid),
          limit(MAX_DOCS_QUERY)
        )
      ),
    ]);

    return {
      exists: true,
      catalogCount: catalogSnap.size,
      projectCount: projectsSnap.size,
      updatedAtIso: timestampToIso(rootSnap.data()?.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, rootPath);
  }
}

export async function pullCloudState(uid: string): Promise<PullCloudResult> {
  const rootPath = `workspaces/${uid}`;
  try {
    const rootSnap = await getDoc(doc(db, 'workspaces', uid));
    if (!rootSnap.exists()) {
      return { exists: false };
    }

    const [settingsSnap, catalogSnap, projectsSnap] = await Promise.all([
      getDoc(doc(db, 'workspaces', uid, 'settings', 'main')),
      getDocs(
        query(
          collection(db, 'workspaces', uid, 'catalog'),
          where('ownerId', '==', uid),
          limit(MAX_DOCS_QUERY)
        )
      ),
      getDocs(
        query(
          collection(db, 'workspaces', uid, 'projects'),
          where('ownerId', '==', uid),
          limit(MAX_DOCS_QUERY)
        )
      ),
    ]);

    const settingsRaw = settingsSnap.exists() ? settingsSnap.data() : {};
    const mergedSettings: BusinessSettings = {
      ...DEFAULT_SETTINGS,
      businessName: typeof settingsRaw.businessName === 'string' ? settingsRaw.businessName : DEFAULT_SETTINGS.businessName,
      tagline: typeof settingsRaw.tagline === 'string' ? settingsRaw.tagline : DEFAULT_SETTINGS.tagline,
      phone: typeof settingsRaw.phone === 'string' ? settingsRaw.phone : DEFAULT_SETTINGS.phone,
      address: typeof settingsRaw.address === 'string' ? settingsRaw.address : DEFAULT_SETTINGS.address,
      bankInfo: typeof settingsRaw.bankInfo === 'string' ? settingsRaw.bankInfo : DEFAULT_SETTINGS.bankInfo,
      quoteTerms: typeof settingsRaw.quoteTerms === 'string' ? settingsRaw.quoteTerms : DEFAULT_SETTINGS.quoteTerms,
      warrantyNote: typeof settingsRaw.warrantyNote === 'string' ? settingsRaw.warrantyNote : DEFAULT_SETTINGS.warrantyNote,
      defaultPleatRatio: clampNum(settingsRaw.defaultPleatRatio, DEFAULT_SETTINGS.defaultPleatRatio),
      minBlindsM2: clampNum(settingsRaw.minBlindsM2, DEFAULT_SETTINGS.minBlindsM2),
      sewingSellPerMeter: clampNum(settingsRaw.sewingSellPerMeter, DEFAULT_SETTINGS.sewingSellPerMeter),
      sewingCostPerMeter: clampNum(settingsRaw.sewingCostPerMeter, DEFAULT_SETTINGS.sewingCostPerMeter),
      installFeePerUnit: clampNum(settingsRaw.installFeePerUnit, DEFAULT_SETTINGS.installFeePerUnit),
      installCostPerUnit: clampNum(settingsRaw.installCostPerUnit, DEFAULT_SETTINGS.installCostPerUnit),
      boxCoverPricePerMeter: clampNum(settingsRaw.boxCoverPricePerMeter, DEFAULT_SETTINGS.boxCoverPricePerMeter),
      boxCoverCostPerMeter: clampNum(settingsRaw.boxCoverCostPerMeter, DEFAULT_SETTINGS.boxCoverCostPerMeter),
      hookSellPerPair: clampNum(settingsRaw.hookSellPerPair, DEFAULT_SETTINGS.hookSellPerPair),
      hookCostPerPair: clampNum(settingsRaw.hookCostPerPair, DEFAULT_SETTINGS.hookCostPerPair),
      tasselSellPerPair: clampNum(settingsRaw.tasselSellPerPair, DEFAULT_SETTINGS.tasselSellPerPair),
      tasselCostPerPair: clampNum(settingsRaw.tasselCostPerPair, DEFAULT_SETTINGS.tasselCostPerPair),
      taxPercent: clampNum(settingsRaw.taxPercent, DEFAULT_SETTINGS.taxPercent, 100),
      railPrices: {
        soka: { ...DEFAULT_SETTINGS.railPrices.soka, ...(settingsRaw.railPrices?.soka || {}) },
        minimalis: { ...DEFAULT_SETTINGS.railPrices.minimalis, ...(settingsRaw.railPrices?.minimalis || {}) },
        heavy_duty: { ...DEFAULT_SETTINGS.railPrices.heavy_duty, ...(settingsRaw.railPrices?.heavy_duty || {}) },
      },
      rollerDealerDiscountPct: clampNum(settingsRaw.rollerDealerDiscountPct, DEFAULT_SETTINGS.rollerDealerDiscountPct, 100),
      rollerClientDiscountPct: clampNum(settingsRaw.rollerClientDiscountPct, DEFAULT_SETTINGS.rollerClientDiscountPct, 100),
      rollerMotorizedClientDiscountPct: clampNum(
        settingsRaw.rollerMotorizedClientDiscountPct,
        DEFAULT_SETTINGS.rollerMotorizedClientDiscountPct,
        100
      ),
      rollerInstallRatePerM2: clampNum(settingsRaw.rollerInstallRatePerM2, DEFAULT_SETTINGS.rollerInstallRatePerM2),
      rollerInstallMinM2: clampNum(settingsRaw.rollerInstallMinM2, DEFAULT_SETTINGS.rollerInstallMinM2),
    };

    const catalog: CatalogItem[] = catalogSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id || d.id,
        code: data.code || d.id,
        name: data.name || 'Item',
        category: data.category,
        unit: data.unit,
        fabricWidthCm: data.fabricWidthCm,
        costPrice: clampNum(data.costPrice, 0),
        sellPrice: clampNum(data.sellPrice, 0),
        colorHex: data.colorHex || '#5A626B',
        opacityLevel: data.opacityLevel || 'Blackout',
        imageUrl: data.imageUrl,
        inStock: Boolean(data.inStock),
        notes: data.notes,
      };
    });

    const projects: ProjectOrder[] = projectsSnap.docs
      .map((d) => {
        const data = d.data();
        const createdAt =
          typeof data.clientCreatedAt === 'string'
            ? data.clientCreatedAt
            : timestampToIso(data.createdAt) || new Date().toISOString();
        const updatedAt =
          typeof data.clientUpdatedAt === 'string'
            ? data.clientUpdatedAt
            : timestampToIso(data.updatedAt) || createdAt;
        return {
          id: data.id || d.id,
          code: data.code || d.id,
          clientName: data.clientName || 'Klien',
          clientPhone: data.clientPhone || '',
          address: data.address || '',
          surveyDate: data.surveyDate || createdAt.slice(0, 10),
          installDate: data.installDate,
          status: data.status || 'survei',
          windows: Array.isArray(data.windows) ? data.windows : [],
          discountType: data.discountType === 'nominal' ? ('nominal' as const) : ('percent' as const),
          discountValue: clampNum(data.discountValue, 0),
          transportFee: clampNum(data.transportFee, 0),
          includeTax: Boolean(data.includeTax),
          dpPaid: clampNum(data.dpPaid, 0),
          notes: data.notes || '',
          createdAt,
          updatedAt,
        };
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    return {
      exists: true,
      updatedAtIso: timestampToIso(rootSnap.data()?.updatedAt),
      state: {
        version: Math.max(2, Number(settingsRaw.version) || 2),
        catalog: catalog.length > 0 ? catalog : createSeedState().catalog,
        projects,
        settings: mergedSettings,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, rootPath);
  }
}

export async function pushCloudState(
  uid: string,
  displayName: string,
  state: AppDataState
): Promise<string> {
  const rootPath = `workspaces/${uid}`;
  // Step 1: Ensure root doc exists BEFORE subcollection writes (Master Gate).
  await ensureWorkspaceRoot(uid, displayName);

  try {
    const settingsRef = doc(db, 'workspaces', uid, 'settings', 'main');
    const [settingsSnap, existingCatSnap, existingPrjSnap] = await Promise.all([
      getDoc(settingsRef),
      getDocs(
        query(
          collection(db, 'workspaces', uid, 'catalog'),
          where('ownerId', '==', uid),
          limit(MAX_DOCS_QUERY)
        )
      ),
      getDocs(
        query(
          collection(db, 'workspaces', uid, 'projects'),
          where('ownerId', '==', uid),
          limit(MAX_DOCS_QUERY)
        )
      ),
    ]);

    const existingCatCreatedAt = new Map<string, unknown>();
    existingCatSnap.docs.forEach((d) => existingCatCreatedAt.set(d.id, d.data().createdAt));

    const existingPrjCreatedAt = new Map<string, unknown>();
    existingPrjSnap.docs.forEach((d) => existingPrjCreatedAt.set(d.id, d.data().createdAt));

    const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

    // Settings
    const settingsPayload = buildSettingsPayload(
      uid,
      state.version,
      state.settings,
      settingsSnap.exists() ? settingsSnap.data().createdAt : undefined
    );
    ops.push((batch) => {
      if (settingsSnap.exists()) {
        const { ownerId: _o, createdAt: _c, ...rest } = settingsPayload;
        batch.update(settingsRef, rest);
      } else {
        batch.set(settingsRef, settingsPayload);
      }
    });

    // Catalog upserts & deletes
    const nextCatIds = new Set<string>();
    for (const item of state.catalog) {
      const { id, payload } = buildCatalogPayload(uid, item, existingCatCreatedAt.get(safeId(item.id, 'cat')));
      nextCatIds.add(id);
      const ref = doc(db, 'workspaces', uid, 'catalog', id);
      ops.push((batch) => {
        if (existingCatCreatedAt.has(id)) {
          const { ownerId: _o, id: _i, createdAt: _c, ...rest } = payload;
          batch.update(ref, rest);
        } else {
          batch.set(ref, payload);
        }
      });
    }
    for (const oldId of existingCatCreatedAt.keys()) {
      if (!nextCatIds.has(oldId)) {
        ops.push((batch) => batch.delete(doc(db, 'workspaces', uid, 'catalog', oldId)));
      }
    }

    // Project upserts & deletes
    const nextPrjIds = new Set<string>();
    for (const project of state.projects) {
      const { id, payload } = buildProjectPayload(uid, project, existingPrjCreatedAt.get(safeId(project.id, 'prj')));
      nextPrjIds.add(id);
      const ref = doc(db, 'workspaces', uid, 'projects', id);
      ops.push((batch) => {
        if (existingPrjCreatedAt.has(id)) {
          const { ownerId: _o, id: _i, createdAt: _c, ...rest } = payload;
          batch.update(ref, rest);
        } else {
          batch.set(ref, payload);
        }
      });
    }
    for (const oldId of existingPrjCreatedAt.keys()) {
      if (!nextPrjIds.has(oldId)) {
        ops.push((batch) => batch.delete(doc(db, 'workspaces', uid, 'projects', oldId)));
      }
    }

    // Commit in safe chunks of <= 400 ops (Firestore max is 500 per batch)
    const CHUNK = 400;
    for (let i = 0; i < ops.length; i += CHUNK) {
      const batch = writeBatch(db);
      for (const apply of ops.slice(i, i + CHUNK)) {
        apply(batch);
      }
      await batch.commit();
    }

    return new Date().toISOString();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, rootPath);
  }
}
