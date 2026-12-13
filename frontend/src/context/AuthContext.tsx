import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, SignupData, LoginData } from '../types/auth';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithOtp: (mobile: string, otp: string, fullName?: string) => Promise<User>;
  requestOtp: (mobile: string) => Promise<{ message: string }>;
  loginWithEmailOtp: (email: string, otp: string, fullName?: string) => Promise<User>;
  requestEmailOtp: (email: string) => Promise<{ message: string }>;
  loginWithGoogle: (accessToken: string) => Promise<User>;
  loginWithPassword: (data: LoginData) => Promise<User>;
  signupWithPassword: (data: SignupData) => Promise<User>;
  loginAsDemoUser: () => User;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => authService.getStoredUser());
  const [token, setToken] = useState<string | null>(() => authService.getStoredToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function verifySession() {
      const storedToken = authService.getStoredToken();
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
        authService.saveAuth(storedToken, currentUser);
      } catch (err: any) {
        const msg = String(err?.message || '').toLowerCase();
        // Only clear session on actual auth failures (401/403), not transient backend restarts
        if (!msg.includes('unable to connect')) {
          console.warn('Session verification failed, cleared token:', err);
          authService.clearAuth();
          setUser(null);
          setToken(null);
        }
      } finally {
        setIsLoading(false);
      }
    }

    verifySession();
  }, []);

  const persistSession = (res: { token?: string; user?: User; error?: string }, fallbackError: string): User => {
    if (!res.token || !res.user) {
      throw new Error(res.error || fallbackError);
    }
    setToken(res.token);
    setUser(res.user);
    authService.saveAuth(res.token, res.user);
    return res.user;
  };

  const requestOtp = async (mobile: string) => {
    const res = await authService.sendOtp(mobile);
    return { message: res.message };
  };

  const loginWithOtp = async (mobile: string, otp: string, fullName?: string): Promise<User> => {
    const res = await authService.verifyOtp(mobile, otp, fullName);
    return persistSession(res, 'Authentication failed');
  };

  const requestEmailOtp = async (email: string) => {
    const res = await authService.sendEmailOtp(email);
    return { message: res.message };
  };

  const loginWithEmailOtp = async (email: string, otp: string, fullName?: string): Promise<User> => {
    const res = await authService.verifyEmailOtp(email, otp, fullName);
    return persistSession(res, 'Authentication failed');
  };

  const loginWithGoogle = async (accessToken: string): Promise<User> => {
    const res = await authService.loginWithGoogle(accessToken);
    return persistSession(res, 'Google sign-in failed');
  };

  const loginWithPassword = async (data: LoginData): Promise<User> => {
    const res = await authService.login(data);
    return persistSession(res, 'Login failed');
  };

  const signupWithPassword = async (data: SignupData): Promise<User> => {
    const res = await authService.signup(data);
    return persistSession(res, 'Registration failed');
  };

  const loginAsDemoUser = (): User => {
    const demoUser: User = {
      id: 1,
      fullName: 'Dr. Sagarika Rao',
      email: 'sagarika.rao@pharmagrid.health',
      mobileNumber: '+91 98450 12345',
      role: 'PHARMACY',
      enabled: true,
    };
    const demoToken = 'demo-jwt-token-pharmagrid-session-2026';
    setToken(demoToken);
    setUser(demoUser);
    authService.saveAuth(demoToken, demoUser);
    return demoUser;
  };

  const logout = () => {
    authService.clearAuth();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        requestOtp,
        loginWithOtp,
        requestEmailOtp,
        loginWithEmailOtp,
        loginWithGoogle,
        loginWithPassword,
        signupWithPassword,
        loginAsDemoUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
