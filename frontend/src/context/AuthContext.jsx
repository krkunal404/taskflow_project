import { createContext, useCallback, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY } from '../services/api';
import { fetchCurrentUser, googleLogin, loginUser, registerUser } from '../services/authService';
import { disableDemoMode, enableDemoMode, getDemoUser, isDemoMode } from '../services/demoStore';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() =>
    isDemoMode() ? 'demo-preview-token' : localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [loading, setLoading] = useState(() =>
    Boolean(isDemoMode() || localStorage.getItem(TOKEN_STORAGE_KEY))
  );

  const logout = useCallback(() => {
    disableDemoMode();
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const refreshUser = useCallback(async () => {
    if (isDemoMode()) {
      setUser(getDemoUser());
      setToken('demo-preview-token');
      setLoading(false);
      return getDemoUser();
    }

    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setLoading(false);
      return null;
    }

    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('taskflow:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('taskflow:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (credentials) => {
    disableDemoMode();
    const result = await loginUser(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };

  const register = async (payload) => {
    disableDemoMode();
    const result = await registerUser(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };

  const loginWithGoogle = async (credential) => {
    disableDemoMode();
    const result = await googleLogin(credential);
    localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };

  const enterDemo = () => {
    enableDemoMode();
    const demoUser = getDemoUser();
    setToken('demo-preview-token');
    setUser(demoUser);
    setLoading(false);
    return demoUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        loginWithGoogle,
        register,
        enterDemo,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
