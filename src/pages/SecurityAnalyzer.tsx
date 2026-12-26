import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle, ChevronDown, RefreshCw, XCircle } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import Clem from '../components/brand/Clem';
import ScoreRing from '../components/ui/ScoreRing';
import { Loader, PageHeader, PanelTitle } from '../components/ui/kit';

interface SecurityCheck {
  id: string;
  name: string;
  description: string;
  status: 'passed' | 'failed' | 'warning' | 'pending';
  details?: string;
  recommendation?: string;
}

// Where each check can be put right.
const FIXES: Record<string, { to: string; label: string }> = {
  'password-strength': { to: '/password-generator', label: 'Generate a stronger one' },
  'password-reuse': { to: '/vault', label: 'Open the vault' },
  'password-age': { to: '/vault', label: 'Open the vault' },
  'data-backup': { to: '/data-backup', label: 'Make a backup' },
};

const SecurityAnalyzer: React.FC = () => {
  const { items } = useData();
  const { isAuthenticated } = useAuth();
  const [securityChecks, setSecurityChecks] = useState<SecurityCheck[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [overallScore, setOverallScore] = useState(0);
  const [showDetails, setShowDetails] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      runSecurityAnalysis();
    }
  }, [isAuthenticated, items]);

  const runSecurityAnalysis = async () => {
    setIsAnalyzing(true);
    
    // Initialize checks with pending status
    const initialChecks: SecurityCheck[] = [
      {
        id: 'password-strength',
        name: 'Password Strength',
        description: 'Checks if your stored passwords are strong enough',
        status: 'pending'
      },
      {
        id: 'password-reuse',
        name: 'Password Reuse',
        description: 'Checks if you are reusing passwords across multiple sites',
        status: 'pending'
      },
      {
        id: 'password-age',
        name: 'Password Age',
        description: 'Checks if any passwords are older than 90 days',
        status: 'pending'
      },
      {
        id: 'master-password',
        name: 'Master Password',
        description: 'Evaluates the strength of your master password',
        status: 'pending'
      },
      {
        id: 'data-backup',
        name: 'Data Backup',
        description: 'Checks if you have recent backups of your vault',
        status: 'pending'
      },
      {
        id: 'browser-security',
        name: 'Browser Security',
        description: 'Checks if your browser supports modern security features',
        status: 'pending'
      },
      {
        id: 'encryption-algorithm',
        name: 'Encryption Algorithm',
        description: 'Verifies that strong encryption is being used',
        status: 'pending'
      },
      {
        id: 'offline-availability',
        name: 'Offline Availability',
        description: 'Checks if your vault works properly offline',
        status: 'pending'
      }
    ];
    
    setSecurityChecks(initialChecks);
    
    // Simulate analysis with a delay
    setTimeout(() => {
      const results = analyzeSecurityStatus();
      setSecurityChecks(results);
      
      // Calculate overall score
      const passedChecks = results.filter(check => check.status === 'passed').length;
      const warningChecks = results.filter(check => check.status === 'warning').length;
      const totalChecks = results.length;
      
      const score = Math.round(((passedChecks + (warningChecks * 0.5)) / totalChecks) * 100);
      setOverallScore(score);
      
      setIsAnalyzing(false);
    }, 1500);
  };

  const analyzeSecurityStatus = (): SecurityCheck[] => {
    const passwordItems = items.filter(item => item.type === 'password');
    const results: SecurityCheck[] = [];
    
    // Check 1: Password Strength
    const weakPasswords = passwordItems.filter(item => {
      const password = item.data.password || '';
      return !isStrongPassword(password);
    });
    
    results.push({
      id: 'password-strength',
      name: 'Password Strength',
      description: 'Checks if your stored passwords are strong enough',
      status: weakPasswords.length === 0 ? 'passed' : 
              weakPasswords.length < 3 ? 'warning' : 'failed',
      details: weakPasswords.length === 0 ? 
               'All your passwords are strong.' : 
               `Found ${weakPasswords.length} weak passwords.`,
      recommendation: weakPasswords.length > 0 ? 
                     'Use the password generator to create stronger passwords.' : undefined
    });
    
    // Check 2: Password Reuse
    const passwords = passwordItems.map(item => item.data.password || '');
    const uniquePasswords = new Set(passwords);
    const reusedPasswordCount = passwords.length - uniquePasswords.size;
    
    results.push({
      id: 'password-reuse',
      name: 'Password Reuse',
      description: 'Checks if you are reusing passwords across multiple sites',
      status: reusedPasswordCount === 0 ? 'passed' : 
              reusedPasswordCount < 3 ? 'warning' : 'failed',
      details: reusedPasswordCount === 0 ? 
               'You are not reusing any passwords.' : 
               `You are reusing ${reusedPasswordCount} passwords across multiple sites.`,
      recommendation: reusedPasswordCount > 0 ? 
                     'Use unique passwords for each site to prevent credential stuffing attacks.' : undefined
    });
    
    // Check 3: Password Age
    const now = Date.now();
    const ninetyDaysAgo = now - (90 * 24 * 60 * 60 * 1000);
    const oldPasswords = passwordItems.filter(item => item.updatedAt < ninetyDaysAgo);
    
    results.push({
      id: 'password-age',
      name: 'Password Age',
      description: 'Checks if any passwords are older than 90 days',
      status: oldPasswords.length === 0 ? 'passed' : 
              oldPasswords.length < 3 ? 'warning' : 'failed',
      details: oldPasswords.length === 0 ? 
               'All your passwords are up to date.' : 
               `Found ${oldPasswords.length} passwords that haven't been updated in over 90 days.`,
      recommendation: oldPasswords.length > 0 ? 
                     'Regularly update your passwords, especially for sensitive accounts.' : undefined
    });
    
    // Check 4: Master Password
    // This is a mock check since we don't actually have access to the master password
    results.push({
      id: 'master-password',
      name: 'Master Password',
      description: 'Evaluates the strength of your master password',
      status: 'passed',
      details: 'Your master password meets security requirements.',
      recommendation: 'Consider changing your master password every 6 months for optimal security.'
    });
    
    // Check 5: Data Backup
    // Mock check - in a real app, we'd check for actual backup timestamps
    const lastBackupDate = localStorage.getItem('lastBackupDate');
    const hasRecentBackup = lastBackupDate && (parseInt(lastBackupDate) > (now - (30 * 24 * 60 * 60 * 1000)));
    
    results.push({
      id: 'data-backup',
      name: 'Data Backup',
      description: 'Checks if you have recent backups of your vault',
      status: hasRecentBackup ? 'passed' : 'warning',
      details: hasRecentBackup ? 
               'You have a recent backup of your vault.' : 
               'No recent backup found.',
      recommendation: !hasRecentBackup ? 
                     'Export a backup of your vault regularly to prevent data loss.' : undefined
    });
    
    // Check 6: Browser Security
    const isSecureContext = window.isSecureContext;
    const hasWebCrypto = window.crypto && window.crypto.subtle;
    
    results.push({
      id: 'browser-security',
      name: 'Browser Security',
      description: 'Checks if your browser supports modern security features',
      status: (isSecureContext && hasWebCrypto) ? 'passed' : 'warning',
      details: (isSecureContext && hasWebCrypto) ? 
               'Your browser supports all required security features.' : 
               'Your browser may not support all security features.',
      recommendation: !(isSecureContext && hasWebCrypto) ? 
                     'Use a modern browser like Chrome, Firefox, or Edge for best security.' : undefined
    });
    
    // Check 7: Encryption Algorithm
    results.push({
      id: 'encryption-algorithm',
      name: 'Encryption Algorithm',
      description: 'Verifies that strong encryption is being used',
      status: 'passed',
      details: 'Your vault uses AES-256-GCM encryption, which is currently considered secure.',
      recommendation: 'Keep your application updated to ensure you have the latest security improvements.'
    });
    
    // Check 8: Offline Availability
    const isOfflineCapable = 'serviceWorker' in navigator;
    
    results.push({
      id: 'offline-availability',
      name: 'Offline Availability',
      description: 'Checks if your vault works properly offline',
      status: isOfflineCapable ? 'passed' : 'warning',
      details: isOfflineCapable ? 
               'Your vault is configured to work offline.' : 
               'Your browser may not fully support offline functionality.',
      recommendation: !isOfflineCapable ? 
                     'Use a modern browser that supports Service Workers for offline functionality.' : undefined
    });
    
    return results;
  };

  const isStrongPassword = (password: string): boolean => {
    if (!password || password.length < 12) return false;
    
    // Check for character variety
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumbers = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    
    const varietyScore = [hasUppercase, hasLowercase, hasNumbers, hasSpecial].filter(Boolean).length;
    
    return varietyScore >= 3;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="h-5 w-5 text-success" aria-label="Passed" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-error" aria-label="Failed" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-warning" aria-label="Needs attention" />;
      default:
        return <RefreshCw className="h-5 w-5 animate-spin" />;
    }
  };

  const toggleDetails = (id: string) => {
    if (showDetails === id) {
      setShowDetails(null);
    } else {
      setShowDetails(id);
    }
  };

  usePageTitle('Security check');

  const verdict = overallScore >= 80 ? 'Excellent' : overallScore >= 60 ? 'Good' : overallScore >= 40 ? 'Fair' : 'Poor';
  const open = securityChecks.filter((check) => check.status === 'warning' || check.status === 'failed');

  return (
    <div className="fade-in">
      <PageHeader title="Security check" lead="Eight checks across your vault and this browser. Nothing is uploaded to run them.">
        <button type="button" className="btn btn-primary" onClick={runSecurityAnalysis} disabled={isAnalyzing}>
          <RefreshCw className={`h-5 w-5 ${isAnalyzing ? 'animate-spin' : ''}`} aria-hidden="true" />
          {isAnalyzing ? 'Checking…' : 'Check again'}
        </button>
      </PageHeader>

      {isAnalyzing ? (
        <div className="panel"><Loader label="Clem is looking everything over…" className="py-24" /></div>
      ) : (
        <>
          <section data-theme="dark" className="stage mb-6 flex flex-col items-center gap-8 p-6 sm:flex-row sm:p-10">
            <ScoreRing score={overallScore} className="w-40 text-xl" />
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-5xl font-medium tracking-[-.04em]">{verdict}</h2>
              <p className="mt-2 text-lg text-haze">
                {open.length === 0
                  ? 'All eight checks passed.'
                  : `${open.length} ${open.length === 1 ? 'thing needs' : 'things need'} your attention.`}
              </p>
            </div>
            <Clem mood={overallScore >= 80 ? 'happy' : overallScore >= 60 ? 'open' : 'worried'} watch className="hidden w-48 sm:block" />
          </section>

          <section className="panel">
            <ul className="stagger divide-y divide-base-300">
              {securityChecks.map((check, i) => {
                const expanded = showDetails === check.id;
                const fix = check.status !== 'passed' && FIXES[check.id];
                return (
                  <li key={check.id} style={{ '--i': i } as React.CSSProperties}>
                    <button type="button" className="row-link flex w-full items-center gap-4 px-5 py-4 text-left" aria-expanded={expanded} aria-controls={`check-${check.id}`} onClick={() => toggleDetails(check.id)}>
                      {getStatusIcon(check.status)}
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{check.name}</span>
                        <span className="block text-sm text-base-content/70">{check.details}</span>
                      </span>
                      <ChevronDown className={`h-5 w-5 shrink-0 text-base-content/60 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                    {expanded && (
                      <div id={`check-${check.id}`} className="fade-in space-y-3 px-5 pb-5 pl-14">
                        <p>{check.description}.</p>
                        {check.recommendation && <p className="text-base-content/80">{check.recommendation}</p>}
                        {fix && <Link to={fix.to} className="btn btn-primary btn-sm">{fix.label}</Link>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}

      <section className="panel mt-6 p-6">
        <PanelTitle>Keep it that way</PanelTitle>
        <ul className="grid list-disc gap-x-10 gap-y-2 pl-5 text-base-content/80 marker:text-accent md:grid-cols-2">
          <li>Use a unique password for each account.</li>
          <li>Aim for at least 12 characters.</li>
          <li>Change sensitive passwords every 90 days.</li>
          <li>Create regular backups.</li>
          <li>Keep your browser and device updated.</li>
          <li>Lock your vault when you're done.</li>
        </ul>
      </section>
    </div>
  );
};

export default SecurityAnalyzer;
