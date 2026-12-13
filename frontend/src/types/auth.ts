export type UserRole = 'PATIENT' | 'PHARMACY' | 'ADMIN';

export interface User {
  id: number;
  fullName: string;
  email?: string;
  mobileNumber?: string;
  role: UserRole;
  enabled?: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
  error?: string;
}

export interface OtpSendResponse {
  success: boolean;
  message: string;
  mobile?: string;
  email?: string;
  error?: string;
}

export interface OtpVerifyResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
  error?: string;
}

export interface SignupData {
  fullName: string;
  email?: string;
  mobileNumber?: string;
  password?: string;
  role?: UserRole;
}

export interface LoginData {
  identifier: string;
  password?: string;
}
