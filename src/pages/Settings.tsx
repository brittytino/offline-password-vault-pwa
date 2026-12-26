import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCrypto } from '../contexts/CryptoContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { exportVaultData, importVaultData, clearAllData, getAuditLogs } from '../utils/storage';
import ConfirmModal from '../components/ui/ConfirmModal';
import { Callout, Loader, PageHeader, PanelTitle } from '../components/ui/kit';

interface AuditLog {
  id: string;
  type: string;
  timestamp: number;
  details: any;
}

const Settings: React.FC = () => {
  const { logout } = useAuth();
  const { chaffRatio, setChaffRatio } = useCrypto();
  const [showResetModal, setShowResetModal] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const loadAuditLogs = async () => {
    setIsLoadingLogs(true);
    try {
      const logs = await getAuditLogs(50);
      setAuditLogs(logs);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const handleExport = async () => {
    try {
      setError(null);
      const exportData = await exportVaultData();
      
      // Create a download link
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `secure-vault-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 0);
      
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      console.error('Export failed:', error);
      setError('Failed to export data');
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setError(null);
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const content = e.target?.result as string;
          await importVaultData(content);
          setImportSuccess(true);
          setTimeout(() => setImportSuccess(false), 3000);
          // Reload audit logs after import
          loadAuditLogs();
        } catch (error) {
          console.error('Import failed:', error);
          setError('Failed to import data. The file may be corrupted.');
        }
      };
      
      reader.readAsText(file);
    } catch (error) {
      console.error('Import failed:', error);
      setError('Failed to read the import file');
    }
  };

  const handleReset = async () => {
    try {
      await clearAllData();
      logout();
      // Reload so the app sees an uninitialised vault. Without it the unlock
      // screen asks for a password that no longer exists.
      window.location.replace('/unlock');
    } catch (error) {
      console.error('Reset failed:', error);
      setError('Failed to reset the vault');
    }
  };

  const formatLogType = (type: string) => {
    return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  usePageTitle('Settings');

  const outcome = (log: AuditLog) => {
    if (log.details.success !== undefined) {
      return log.details.success ? <span className="text-success">Success</span> : <span className="text-error">Failed</span>;
    }
    if (log.details.error) return <span className="text-error">{log.details.error}</span>;
    const text = JSON.stringify(log.details);
    return <span className="font-mono text-base-content/70">{text.length > 40 ? `${text.substring(0, 40)}…` : text}</span>;
  };

  return (
    <div className="fade-in">
      <PageHeader title="Settings" />

      <div aria-live="polite" className="space-y-3 [&:not(:empty)]:mb-6">
        {error && <Callout tone="error">{error}</Callout>}
        {exportSuccess && <Callout tone="success">Vault data exported.</Callout>}
        {importSuccess && <Callout tone="success">Vault data imported.</Callout>}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="panel p-6">
            <PanelTitle>Decoy data</PanelTitle>
            <label htmlFor="chaff" className="field-label flex justify-between">Chaff ratio <span className="font-mono">{chaffRatio}x</span></label>
            <input id="chaff" type="range" min="1" max="10" value={chaffRatio} onChange={(e) => setChaffRatio(parseInt(e.target.value))} className="range range-primary" step="1" />
            <p className="hint mt-2">Higher values add more decoy data and use more storage.</p>
          </section>

          <section className="panel p-6">
            <PanelTitle>Your data</PanelTitle>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-quiet" onClick={handleExport}><Download className="h-5 w-5" aria-hidden="true" /> Export</button>
              <label className="btn-quiet cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
                <Upload className="h-5 w-5" aria-hidden="true" /> Import
                <input type="file" accept=".json" className="sr-only" onChange={handleImport} />
              </label>
            </div>
            <p className="hint mt-3">Only import files exported from this vault.</p>
          </section>

          <section className="rounded-box border border-error/40 p-6">
            <h2 className="text-lg font-bold">Reset vault</h2>
            <p className="mb-4 mt-1 text-base-content/75">Deletes every item, your master password and the audit log from this device.</p>
            <button type="button" className="btn btn-error" onClick={() => setShowResetModal(true)}><Trash2 className="h-5 w-5" aria-hidden="true" /> Reset vault</button>
          </section>
        </div>

        <section className="panel p-6">
          <PanelTitle
            action={
              <button type="button" className="btn btn-circle btn-ghost btn-sm" onClick={loadAuditLogs} disabled={isLoadingLogs} aria-label="Refresh audit log">
                <RefreshCw className={`h-4 w-4 ${isLoadingLogs ? 'animate-spin' : ''}`} />
              </button>
            }
          >
            Audit log
          </PanelTitle>
          {isLoadingLogs && auditLogs.length === 0 ? (
            <Loader label="Reading the log…" className="py-8" />
          ) : auditLogs.length > 0 ? (
            <ul className="-mr-2 max-h-[34rem] divide-y divide-base-300 overflow-y-auto pr-2" tabIndex={0} aria-label="Audit log entries">
              {auditLogs.map((log) => (
                <li key={log.id} className="py-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="font-semibold">{formatLogType(log.type)}</span>
                    <time className="text-base-content/70">{new Date(log.timestamp).toLocaleString()}</time>
                  </div>
                  <div className="mt-0.5 break-all">{outcome(log)}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-base-content/70">Nothing logged yet.</p>
          )}
        </section>
      </div>

      {showResetModal && (
        <ConfirmModal title="Reset your vault?" confirmLabel="Reset vault" onConfirm={handleReset} onClose={() => setShowResetModal(false)}>
          This permanently deletes everything in your vault. It can't be undone.
        </ConfirmModal>
      )}
    </div>
  );
};

export default Settings;
