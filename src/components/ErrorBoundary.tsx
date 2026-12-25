import React from 'react';
import { AlertTriangle, Download, RotateCcw, Trash2 } from 'lucide-react';
import { STORAGE_KEY } from '../utils/storage';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  confirmReset: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
    confirmReset: false,
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan yang tidak terduga.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('UkurGorden ErrorBoundary:', error, info.componentStack);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleDownloadRawBackup = (): void => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) || '{}';
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateTag = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `ukurgorden-raw-recovery-${dateTag}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Nothing to export if storage access is blocked
    }
  };

  handleResetLocalData = (): void => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore removal error and reload anyway
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F7F8FA] text-[#141921] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-[#E2E5EC] rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-[#141921]">
                Aplikasi mengalami gangguan
              </h1>
              <p className="text-xs text-[#525B6B] mt-1 leading-relaxed">
                Terjadi kendala saat menampilkan halaman. Anda bisa memuat ulang aplikasi
                atau mengunduh cadangan data mentah sebelum mereset data lokal.
              </p>
            </div>
          </div>

          {this.state.errorMessage && (
            <div className="px-3 py-2 rounded-lg bg-[#F5F6F8] border border-[#E2E5EC] text-[11px] font-mono text-[#525B6B] break-words">
              {this.state.errorMessage}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E5C53] hover:bg-[#174942] rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={this.handleDownloadRawBackup}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#141921] bg-[#EEF0F4] hover:bg-[#E2E5EC] rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Data Mentah
            </button>
          </div>

          <div className="pt-3 border-t border-[#E2E5EC]">
            {!this.state.confirmReset ? (
              <button
                type="button"
                onClick={() => this.setState({ confirmReset: true })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 hover:text-rose-800"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset data lokal jika masalah terus berulang
              </button>
            ) : (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 space-y-2.5 text-xs">
                <p className="text-rose-900 font-medium">
                  Hapus semua data proyek &amp; katalog lokal di browser ini lalu muat ulang?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={this.handleResetLocalData}
                    className="px-3 py-1.5 rounded-md bg-rose-700 hover:bg-rose-800 text-white font-semibold"
                  >
                    Ya, Reset &amp; Muat Ulang
                  </button>
                  <button
                    type="button"
                    onClick={() => this.setState({ confirmReset: false })}
                    className="px-3 py-1.5 rounded-md bg-white border border-rose-200 text-[#525B6B] font-medium"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}
