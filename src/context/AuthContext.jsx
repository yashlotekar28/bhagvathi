import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getCurrentProfile, signIn as serviceSignIn, signOut as serviceSignOut } from '../lib/dataService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const next = await getCurrentProfile();
      setProfile(next);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const signIn = useCallback(async (email, password) => {
    const next = await serviceSignIn(email, password);
    setProfile(next);
    return next;
  }, []);

  const signOut = useCallback(async () => {
    await serviceSignOut();
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider value={{ profile, loading, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
