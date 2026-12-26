import React, { createContext, useContext, useState, useEffect } from 'react';
import { authenticateAsContact, authenticateWithPassword, initializeAuth, resetPassword } from '../utils/auth';
import { isVaultInitialized } from '../utils/storage';

interface AuthContextType {
  isAuthenticated: boolean;
  isInitialized: boolean;
  isLoading: boolean;
  masterKey: CryptoKey | null;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
  initialize: (password: string, recoveryPhrase: string) => Promise<boolean>;
  /** Unlock with an emergency contact's words. */
  openAsContact: (phrase: string) => Promise<boolean>;
  /** Set a new password with the recovery phrase, and unlock. False for a wrong phrase; throws if saving fails. */
  recover: (recoveryPhrase: string, newPassword: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isInitialized: false,
  isLoading: true,
  masterKey: null,
  login: async () => false,
  logout: () => {},
  initialize: async () => false,
  recover: async () => false,
  openAsContact: async () => false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);

  // Check if the vault is initialized on mount
  useEffect(() => {
    const checkInitialization = async () => {
      try {
        const initialized = await isVaultInitialized();
        setIsInitialized(initialized);
      } catch (error) {
        console.error('Failed to check initialization status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkInitialization();
  }, []);

  // Initialize the vault
  const initialize = async (password: string, recoveryPhrase: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await initializeAuth(password, recoveryPhrase);
      if (success) {
        setIsInitialized(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Initialization failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Login with password
  const login = async (password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const { success, key } = await authenticateWithPassword(password);
      if (success && key) {
        setIsAuthenticated(true);
        setMasterKey(key);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const recover = async (recoveryPhrase: string, newPassword: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const { success, key } = await resetPassword(recoveryPhrase, newPassword);
      if (!success || !key) return false;
      setIsAuthenticated(true);
      setMasterKey(key);
      return true;
    } finally {
      setIsLoading(false);
    }
  };

  const openAsContact = async (phrase: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const { success, key } = await authenticateAsContact(phrase);
      if (!success || !key) return false;
      setIsAuthenticated(true);
      setMasterKey(key);
      return true;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const logout = () => {
    setIsAuthenticated(false);
    setMasterKey(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isInitialized,
        isLoading,
        masterKey,
        login,
        logout,
        initialize,
        recover,
        openAsContact,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};