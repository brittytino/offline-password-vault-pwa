import React, { useState } from 'react';
import { CheckCircle, Download, Upload } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { exportVaultData, importVaultData } from '../utils/storage';
import Modal from '../components/ui/Modal';
import PasswordInput from '../components/ui/PasswordInput';
import { Callout, EmptyState, PageHeader, PanelTitle, Spinner } from '../components/ui/kit';

const DataBackup: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [backupPassword, setBackupPassword] = useState('');
  const [confirmBackupPassword, setConfirmBackupPassword] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importPassword, setImportPassword] = useState('');
  const [backupHistory, setBackupHistory] = useState<{date: number, size: number}[]>([]);
  const { addNotification } = useNotification();

  // Mock function to load backup history
  const loadBackupHistory = () => {
    const history = localStorage.getItem('backupHistory');
    if (history) {
      setBackupHistory(JSON.parse(history));
    }
  };

  // Load backup history on component mount
  React.useEffect(() => {
    loadBackupHistory();
  }, []);

  const handleExport = async () => {
    if (backupPassword !== confirmBackupPassword) {
      addNotification({
        type: 'error',
        message: 'Passwords do not match',
        duration: 3000,
      });
      return;
    }

    if (backupPassword.length < 8) {
      addNotification({
        type: 'error',
        message: 'Password must be at least 8 characters',
        duration: 3000,
      });
      return;
    }

    setIsExporting(true);
    try {
      // In a real implementation, we would encrypt the backup with the provided password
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
      
      // Update backup history
      const newBackup = {
        date: Date.now(),
        size: blob.size,
      };
      const updatedHistory = [newBackup, ...backupHistory].slice(0, 10);
      setBackupHistory(updatedHistory);
      localStorage.setItem('backupHistory', JSON.stringify(updatedHistory));
      localStorage.setItem('lastBackupDate', Date.now().toString());
      
      addNotification({
        type: 'success',
        message: 'Backup exported successfully',
        duration: 3000,
      });
      
      setShowExportModal(false);
      setBackupPassword('');
      setConfirmBackupPassword('');
    } catch (error) {
      console.error('Export failed:', error);
      addNotification({
        type: 'error',
        message: 'Failed to export backup',
        duration: 3000,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      addNotification({
        type: 'error',
        message: 'Please select a backup file',
        duration: 3000,
      });
      return;
    }

    if (importPassword.length < 8) {
      addNotification({
        type: 'error',
        message: 'Please enter the backup password',
        duration: 3000,
      });
      return;
    }

    setIsImporting(true);
    try {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const content = e.target?.result as string;
          // In a real implementation, we would decrypt the backup with the provided password
          await importVaultData(content);
          
          addNotification({
            type: 'success',
            message: 'Backup imported successfully',
            duration: 3000,
          });
          
          setShowImportModal(false);
          setSelectedFile(null);
          setImportPassword('');
        } catch (error) {
          console.error('Import failed:', error);
          addNotification({
            type: 'error',
            message: 'Failed to import backup. The file may be corrupted or the password is incorrect.',
            duration: 5000,
          });
        } finally {
          setIsImporting(false);
        }
      };
      
      reader.readAsText(selectedFile);
    } catch (error) {
      console.error('Import failed:', error);
      addNotification({
        type: 'error',
        message: 'Failed to read the backup file',
        duration: 3000,
      });
      setIsImporting(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' bytes';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  usePageTitle('Backup & restore');

  return (
    <div className="fade-in">
      <PageHeader title="Backup & restore" lead="Undo a bad edit or a deleted item by keeping a recent copy." />

      <Callout tone="warning" className="mb-6">
        A backup restores into this vault only. It can't rebuild your vault after a reset, after clearing browser data, or on another device.
      </Callout>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="panel flex flex-col p-6 sm:p-7">
          <Download className="mb-4 h-7 w-7 text-primary" aria-hidden="true" />
          <h2 className="text-2xl font-bold">Make a backup</h2>
          <p className="mb-6 mt-2 text-base-content/75">Download your encrypted items as a single file. Once a month is a good rhythm.</p>
          <button type="button" className="btn btn-primary mt-auto self-start" onClick={() => setShowExportModal(true)}>Create backup</button>
        </section>
        <section className="panel flex flex-col p-6 sm:p-7">
          <Upload className="mb-4 h-7 w-7 text-primary" aria-hidden="true" />
          <h2 className="text-2xl font-bold">Restore a backup</h2>
          <p className="mb-6 mt-2 text-base-content/75">Load a backup made from this vault. Items are added or updated, and nothing already here is deleted.</p>
          <button type="button" className="btn-quiet mt-auto self-start" onClick={() => setShowImportModal(true)}>Restore from file</button>
        </section>
      </div>

      <section className="panel mt-6 p-6">
        <PanelTitle>Backup history</PanelTitle>
        {backupHistory.length > 0 ? (
          <ul className="divide-y divide-base-300">
            {backupHistory.map((backup) => (
              <li key={backup.date} className="flex items-center gap-4 py-3">
                <CheckCircle className="h-5 w-5 text-success" aria-label="Completed" />
                <time className="flex-1">{new Date(backup.date).toLocaleString()}</time>
                <span className="font-mono text-sm text-base-content/70">{formatFileSize(backup.size)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No backups yet" mood="sleep">Clem sleeps better once there's a spare. Your first one will show up here.</EmptyState>
        )}
      </section>

      {showExportModal && (
        <Modal
          title="Create backup"
          onClose={() => setShowExportModal(false)}
          busy={isExporting}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setShowExportModal(false)} disabled={isExporting}>Cancel</button>
              <button type="submit" form="export-form" className="btn btn-primary" disabled={isExporting}>{isExporting && <Spinner />} {isExporting ? 'Exporting…' : 'Download backup'}</button>
            </>
          }
        >
          <form id="export-form" className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleExport(); }}>
            <PasswordInput label="Backup password" autoComplete="new-password" value={backupPassword} onChange={(e) => setBackupPassword(e.target.value)} hint={<span className="text-base-content/70">At least 8 characters.</span>} />
            <PasswordInput label="Confirm password" autoComplete="new-password" value={confirmBackupPassword} onChange={(e) => setConfirmBackupPassword(e.target.value)} />
            <Callout tone="info">You'll be asked for a backup password when you restore.</Callout>
          </form>
        </Modal>
      )}

      {showImportModal && (
        <Modal
          title="Restore from backup"
          onClose={() => setShowImportModal(false)}
          busy={isImporting}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setShowImportModal(false)} disabled={isImporting}>Cancel</button>
              <button type="submit" form="import-form" className="btn btn-primary" disabled={isImporting || !selectedFile}>{isImporting && <Spinner />} {isImporting ? 'Restoring…' : 'Restore'}</button>
            </>
          }
        >
          <form id="import-form" className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleImport(); }}>
            <div>
              <label htmlFor="backup-file" className="field-label">Backup file (.json)</label>
              <input id="backup-file" type="file" className="file-input file-input-bordered w-full" accept=".json" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
            </div>
            <PasswordInput label="Backup password" value={importPassword} onChange={(e) => setImportPassword(e.target.value)} />
            <Callout tone="warning">Only restore backups made from this vault. A file from a different vault can lock you out of this one.</Callout>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default DataBackup;
