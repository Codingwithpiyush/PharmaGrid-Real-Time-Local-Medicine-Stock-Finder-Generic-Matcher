import { apiClient } from './api';
import type { AuthResponse, OtpSendResponse, OtpVerifyResponse, SignupData, LoginData, User } from '../types/auth';

export const authService = {
  // Mobile OTP Workflow
  async sendOtp(mobile: string): Promise<OtpSendResponse> {
    return apiClient<OtpSendResponse>('/api/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ mobile }),
    });
  },

  async verifyOtp(mobile: string, otp: string, fullName?: string): Promise<OtpVerifyResponse> {
    return apiClient<OtpVerifyResponse>('/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ mobile, otp, fullName }),
    });
  },

  // Email / Password Registration & Login
  async signup(data: SignupData): Promise<AuthResponse> {
    return apiClient<AuthResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async login(data: LoginData): Promise<AuthResponse> {
    return apiClient<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Authenticated profile verification
  async getCurrentUser(): Promise<User> {
    return apiClient<User>('/api/auth/me', {
      method: 'GET',
    });
  },

  saveAuth(token: string, user: User) {
    sessionStorage.setItem('pharmagrid_token', token);
    sessionStorage.setItem('pharmagrid_user', JSON.stringify(user));
    localStorage.removeItem('pharmagrid_token');
    localStorage.removeItem('pharmagrid_user');
  },

  clearAuth() {
    sessionStorage.removeItem('pharmagrid_token');
    sessionStorage.removeItem('pharmagrid_user');
    localStorage.removeItem('pharmagrid_token');
    localStorage.removeItem('pharmagrid_user');
  },

  getStoredToken(): string | null {
    // Purge any stale legacy localStorage token so opening the website shows the login screen first
    localStorage.removeItem('pharmagrid_token');
    return sessionStorage.getItem('pharmagrid_token');
  },

  getStoredUser(): User | null {
    localStorage.removeItem('pharmagrid_user');
    const raw = sessionStorage.getItem('pharmagrid_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
};
