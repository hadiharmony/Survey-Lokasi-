import { useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudUpload,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { CloudWorkspaceSummary } from '../services/cloudSync';
import { SyncStatus } from '../hooks/useCloudSync';

export interface CloudSyncState {
  authReady: boolean;
  user: User | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: string | null;
  cloudSummary: CloudWorkspaceSummary | null;
  autoSync: boolean;
  setAutoSync: (enabled: boolean) => void;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  pushToCloud: () => Promise<void>;
  pullFromCloud: () => Promise<void>;
}

function formatSyncTime(iso: string | null): string {
  if (!iso) return 'Belum pernah';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Belum pernah';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function CloudSyncCard({
  cloudSync,
  localProjectCount,
  localCatalogCount,
}: {
  cloudSync: CloudSyncState;
  localProjectCount: number;
  localCatalogCount: number;
}) {
  const [confirmPull, setConfirmPull] = useState(false);
  const {
    authReady,
    user,
    syncStatus,
    syncError,
    lastSyncedAt,
    cloudSummary,
    autoSync,
    setAutoSync,
    signIn,
    signOut,
    pushToCloud,
    pullFromCloud,
  } = cloudSync;

  const isBusy = syncStatus === 'syncing';

  return (
    <section className="bg-white border border-[#E2E5EC] rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#E9F3F1] text-[#1E5C53] flex items-center justify-center shrink-0">
            <Cloud className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#141921]">
              Sinkronisasi Cloud &amp; Lintas Perangkat
            </h2>
            <p className="text-xs text-[#525B6B]">
              Cadangkan proyek, katalog, dan tarif ke akun Google Anda untuk dipakai di banyak perangkat.
            </p>
          </div>
        </div>
      </div>

      {!authReady ? (
        <div className="text-xs text-[#525B6B] py-2">Memeriksa status akun…</div>
      ) : !user ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E2E5EC]">
          <div className="text-xs text-[#525B6B] leading-relaxed">
            Saat ini aplikasi berjalan dalam mode lokal (offline). Masuk dengan Google untuk menyimpan dan menyinkronkan data Anda secara privat di cloud.
          </div>
          <button
            type="button"
            onClick={() => void signIn()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E5C53] hover:bg-[#174942] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Cloud className="w-3.5 h-3.5" />
            Masuk dengan Google
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E2E5EC]">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#141921] truncate">
                {user.displayName || 'Akun Google'}
              </div>
              <div className="text-[11px] text-[#525B6B] truncate">{user.email}</div>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#525B6B] bg-white border border-[#D4D8E1] hover:text-[#141921] rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-[#E2E5EC] bg-white">
              <div className="text-[11px] text-[#525B6B]">Data di Perangkat Ini</div>
              <div className="font-mono font-semibold text-[#141921] mt-0.5 tabular-nums">
                {localProjectCount} proyek · {localCatalogCount} item katalog
              </div>
            </div>
            <div className="p-3 rounded-lg border border-[#E2E5EC] bg-white">
              <div className="text-[11px] text-[#525B6B]">Data di Cloud</div>
              <div className="font-mono font-semibold text-[#141921] mt-0.5 tabular-nums">
                {cloudSummary?.exists
                  ? `${cloudSummary.projectCount} proyek · ${cloudSummary.catalogCount} item katalog`
                  : 'Belum ada data cloud'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void pushToCloud()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E5C53] hover:bg-[#174942] disabled:opacity-60 rounded-lg transition-colors"
            >
              {isBusy ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5" />
              )}
              Unggah ke Cloud
            </button>

            <button
              type="button"
              disabled={isBusy || !cloudSummary?.exists}
              onClick={() => setConfirmPull(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#141921] bg-[#EEF0F4] hover:bg-[#E2E5EC] disabled:opacity-50 rounded-lg transition-colors"
            >
              <CloudDownload className="w-3.5 h-3.5" />
              Ambil dari Cloud
            </button>

            <div className="text-[11px] text-[#525B6B] sm:ml-auto flex items-center gap-1.5">
              {syncStatus === 'synced' && (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E5C53] shrink-0" />
              )}
              <span>Sinkronisasi terakhir: {formatSyncTime(lastSyncedAt)}</span>
            </div>
          </div>

          {confirmPull && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs space-y-2">
              <p className="text-amber-950 font-medium">
                Ganti data lokal di perangkat ini ({localProjectCount} proyek) dengan data terbaru dari cloud ({cloudSummary?.projectCount ?? 0} proyek)?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setConfirmPull(false);
                    void pullFromCloud();
                  }}
                  className="px-3 py-1.5 rounded-md bg-amber-700 hover:bg-amber-800 text-white font-semibold disabled:opacity-60"
                >
                  Ya, Ambil dari Cloud
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmPull(false)}
                  className="px-3 py-1.5 rounded-md bg-white border border-amber-200 text-[#525B6B] font-medium"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          <label className="flex items-center gap-2.5 pt-2 border-t border-[#E2E5EC] cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => setAutoSync(e.target.checked)}
              className="accent-[#1E5C53] w-4 h-4"
            />
            <span className="text-[#525B6B]">
              <strong className="text-[#141921]">Sinkronisasi otomatis</strong> setiap ada perubahan (jeda 2 detik, hanya saat online).
            </span>
          </label>
        </div>
      )}

      {syncError && (
        <div
          role="alert"
          className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs"
        >
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{syncError}</span>
        </div>
      )}
    </section>
  );
}
