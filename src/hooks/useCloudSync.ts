import { useCallback, useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { AppDataState } from '../types/gorden';
import {
  auth,
  signInWithGooglePopup,
  signOutFirebase,
  testConnection,
} from '../lib/firebase';
import {
  CloudWorkspaceSummary,
  getCloudWorkspaceSummary,
  pullCloudState,
  pushCloudState,
} from '../services/cloudSync';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

const AUTO_SYNC_PREF_KEY = 'ukurgorden_auto_sync_v1';

function readFriendlySyncError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('Quota exceeded')) {
    return 'Kuota harian Firestore terlampaui. Kuota akan direset besok (tengah malam Pacific).';
  }
  if (raw.includes('Missing or insufficient permissions')) {
    return 'Izin akses ditolak. Pastikan Anda login menggunakan akun Google terverifikasi.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Login Google dibatalkan.';
  }
  if (raw.includes('auth/popup-blocked')) {
    return 'Popup login diblokir browser. Izinkan popup untuk melanjutkan.';
  }
  if (raw.includes('the client is offline')) {
    return 'Tidak ada koneksi internet. Data tetap aman tersimpan secara lokal.';
  }
  return 'Gagal menyinkronkan data ke cloud. Coba lagi saat koneksi stabil.';
}

export function useCloudSync(options: {
  data: AppDataState;
  onApplyCloudState: (next: AppDataState) => void;
  onNotify: (msg: string) => void;
}) {
  const { data, onApplyCloudState, onNotify } = options;
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [cloudSummary, setCloudSummary] = useState<CloudWorkspaceSummary | null>(null);
  const [autoSync, setAutoSyncState] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(AUTO_SYNC_PREF_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const lastPushedHashRef = useRef<string>('');
  const skipNextAutoPushRef = useRef(false);

  const setAutoSync = useCallback((enabled: boolean) => {
    setAutoSyncState(enabled);
    try {
      window.localStorage.setItem(AUTO_SYNC_PREF_KEY, String(enabled));
    } catch {
      // Ignore preference storage errors
    }
  }, []);

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setCloudSummary(null);
        setSyncStatus('idle');
        setSyncError(null);
      }
    });
    return unsubscribe;
  }, []);

  // Load cloud summary once when user authenticates (bounded one-time reads)
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) return;
    let cancelled = false;
    getCloudWorkspaceSummary(uid)
      .then((summary) => {
        if (!cancelled) {
          setCloudSummary(summary);
          if (summary.updatedAtIso) {
            setLastSyncedAt((prev) => prev || summary.updatedAtIso || null);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSyncError(readFriendlySyncError(err));
          setSyncStatus('error');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, uid]);

  const handleSignIn = useCallback(async () => {
    setSyncError(null);
    try {
      const cred = await signInWithGooglePopup();
      onNotify(`Masuk sebagai ${cred.user.displayName || cred.user.email}.`);
    } catch (err) {
      const msg = readFriendlySyncError(err);
      setSyncError(msg);
      if (!msg.includes('dibatalkan')) {
        onNotify(msg);
      }
    }
  }, [onNotify]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutFirebase();
      setAutoSync(false);
      onNotify('Keluar dari akun cloud. Data lokal tetap aman di perangkat.');
    } catch (err) {
      const msg = readFriendlySyncError(err);
      setSyncError(msg);
      onNotify(msg);
    }
  }, [onNotify, setAutoSync]);

  const handlePushToCloud = useCallback(async () => {
    if (!user) return;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const displayName = user.displayName || data.settings.businessName || 'UkurGorden';
      const syncedIso = await pushCloudState(user.uid, displayName, data);
      lastPushedHashRef.current = JSON.stringify(data);
      setLastSyncedAt(syncedIso);
      setCloudSummary({
        exists: true,
        projectCount: data.projects.length,
        catalogCount: data.catalog.length,
        updatedAtIso: syncedIso,
      });
      setSyncStatus('synced');
      onNotify('Data berhasil diunggah ke cloud.');
    } catch (err) {
      const msg = readFriendlySyncError(err);
      setSyncError(msg);
      setSyncStatus('error');
      onNotify(msg);
    }
  }, [data, onNotify, user]);

  const handlePullFromCloud = useCallback(async () => {
    if (!user) return;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const result = await pullCloudState(user.uid);
      if (!result.exists || !result.state) {
        setCloudSummary({ exists: false, projectCount: 0, catalogCount: 0 });
        setSyncStatus('idle');
        onNotify('Belum ada data tersimpan di cloud untuk akun ini.');
        return;
      }
      skipNextAutoPushRef.current = true;
      lastPushedHashRef.current = JSON.stringify(result.state);
      onApplyCloudState(result.state);
      setLastSyncedAt(result.updatedAtIso || new Date().toISOString());
      setCloudSummary({
        exists: true,
        projectCount: result.state.projects.length,
        catalogCount: result.state.catalog.length,
        updatedAtIso: result.updatedAtIso,
      });
      setSyncStatus('synced');
      onNotify('Data cloud berhasil dimuat ke perangkat ini.');
    } catch (err) {
      const msg = readFriendlySyncError(err);
      setSyncError(msg);
      setSyncStatus('error');
      onNotify(msg);
    }
  }, [onApplyCloudState, onNotify, user]);

  // Optional debounced auto-sync (2s debounce, skips unchanged snapshots & pull echo)
  useEffect(() => {
    if (!autoSync || !authReady || !user || !user.emailVerified) return;
    if (skipNextAutoPushRef.current) {
      skipNextAutoPushRef.current = false;
      return;
    }
    const serialized = JSON.stringify(data);
    if (serialized === lastPushedHashRef.current) return;

    const timer = window.setTimeout(() => {
      if (!navigator.onLine) return;
      setSyncStatus('syncing');
      setSyncError(null);
      const displayName = user.displayName || data.settings.businessName || 'UkurGorden';
      pushCloudState(user.uid, displayName, data)
        .then((syncedIso) => {
          lastPushedHashRef.current = serialized;
          setLastSyncedAt(syncedIso);
          setCloudSummary({
            exists: true,
            projectCount: data.projects.length,
            catalogCount: data.catalog.length,
            updatedAtIso: syncedIso,
          });
          setSyncStatus('synced');
        })
        .catch((err) => {
          setSyncError(readFriendlySyncError(err));
          setSyncStatus('error');
        });
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [authReady, autoSync, data, user]);

  return {
    authReady,
    user,
    syncStatus,
    syncError,
    lastSyncedAt,
    cloudSummary,
    autoSync,
    setAutoSync,
    signIn: handleSignIn,
    signOut: handleSignOut,
    pushToCloud: handlePushToCloud,
    pullFromCloud: handlePullFromCloud,
  };
}
