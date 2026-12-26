import { openWithContactPhrase } from './emergency';
import { createKeyring, recoverKeyring, setRecoveryPhrase, unlockKeyring } from './keyring';
import { storeMeta, getMeta, logAuditEvent } from './storage';

// Check if WebAuthn is available
export function isWebAuthnAvailable(): boolean {
  return window.PublicKeyCredential !== undefined;
}

// Set up a new vault
export async function initializeAuth(password: string, phrase: string): Promise<boolean> {
  let success = false;
  let error: string | undefined;
  try {
    success = await createKeyring(password, phrase);
    if (!success) error = 'A vault already exists in this browser';
  } catch (err) {
    console.error('Auth initialization failed:', err);
    error = (err as Error).message;
  }
  await logAuditEvent({ type: 'AUTH_INIT', timestamp: Date.now(), details: { success, ...(error && { error }) } });
  return success;
}

// Unlock the vault. The returned key exists only in memory.
export async function authenticateWithPassword(password: string): Promise<{ success: boolean; key?: CryptoKey }> {
  try {
    const unlocked = await unlockKeyring(password);
    if (unlocked?.upgraded) {
      await logAuditEvent({ type: 'VAULT_UPGRADE', timestamp: Date.now(), details: { success: true } });
    }
    await logAuditEvent({ type: 'AUTH_ATTEMPT', timestamp: Date.now(), details: { success: unlocked !== null } });
    return unlocked ? { success: true, key: unlocked.key } : { success: false };
  } catch (error) {
    console.error('Authentication failed:', error);
    await logAuditEvent({
      type: 'AUTH_ERROR',
      timestamp: Date.now(),
      details: { error: (error as Error).message },
    });
    return { success: false };
  }
}

// Replace a forgotten master password, and unlock. Fails if the phrase is wrong.
export async function resetPassword(phrase: string, newPassword: string): Promise<{ success: boolean; key?: CryptoKey }> {
  const key = await recoverKeyring(phrase, newPassword);
  await logAuditEvent({ type: 'PASSWORD_RESET', timestamp: Date.now(), details: { success: key !== null } });
  return key ? { success: true, key } : { success: false };
}

// Open the vault with an emergency contact's words
export async function authenticateAsContact(phrase: string): Promise<{ success: boolean; key?: CryptoKey }> {
  const key = await openWithContactPhrase(phrase);
  await logAuditEvent({ type: 'EMERGENCY_ACCESS', timestamp: Date.now(), details: { success: key !== null } });
  return key ? { success: true, key } : { success: false };
}

// Confirm the master password before showing something sensitive
export async function checkPassword(password: string): Promise<boolean> {
  return (await unlockKeyring(password)) !== null;
}

export async function replaceRecoveryPhrase(password: string, phrase: string): Promise<boolean> {
  try {
    const success = await setRecoveryPhrase(password, phrase);
    await logAuditEvent({ type: 'RECOVERY_PHRASE_CHANGE', timestamp: Date.now(), details: { success } });
    return success;
  } catch (error) {
    console.error('Saving the recovery phrase failed:', error);
    return false;
  }
}

// Mock WebAuthn for development (in production, use the real WebAuthn API)
export async function registerWebAuthn(username: string): Promise<boolean> {
  if (!isWebAuthnAvailable()) {
    console.warn('WebAuthn is not available in this browser');
    return false;
  }
  
  try {
    // In a real implementation, this would use the WebAuthn API
    // For now, we'll just store a flag indicating WebAuthn is registered
    await storeMeta('webauthnRegistered', true);
    await storeMeta('webauthnUsername', username);
    
    return true;
  } catch (error) {
    console.error('WebAuthn registration failed:', error);
    return false;
  }
}

// Mock WebAuthn authentication
export async function authenticateWithWebAuthn(): Promise<boolean> {
  if (!isWebAuthnAvailable()) {
    console.warn('WebAuthn is not available in this browser');
    return false;
  }
  
  try {
    // In a real implementation, this would use the WebAuthn API
    // For now, we'll just check if WebAuthn is registered
    const isRegistered = await getMeta('webauthnRegistered');
    
    // Log the authentication attempt
    await logAuditEvent({
      type: 'WEBAUTHN_AUTH',
      timestamp: Date.now(),
      details: { success: isRegistered === true },
    });
    
    return isRegistered === true;
  } catch (error) {
    console.error('WebAuthn authentication failed:', error);
    return false;
  }
}