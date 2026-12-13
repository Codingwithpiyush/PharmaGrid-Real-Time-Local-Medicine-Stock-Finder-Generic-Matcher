import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/auth';

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string; error_description?: string }) => void;
            error_callback?: (error: { type?: string; message?: string }) => void;
          }) => {
            requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

interface AuthCardProps {
  onLoginSuccess?: () => void;
}

export const AuthCard: React.FC<AuthCardProps> = ({ onLoginSuccess }) => {
  const {
    requestOtp,
    loginWithOtp,
    requestEmailOtp,
    loginWithEmailOtp,
    loginWithGoogle,
    loginWithPassword,
    signupWithPassword,
  } = useAuth();

  // Sub-view in auth: 'mobile' | 'email_otp_entry' | 'otp' | 'email_login' | 'email_signup'
  const [authView, setAuthView] = useState<'mobile' | 'email_otp_entry' | 'otp' | 'email_login' | 'email_signup'>('mobile');
  const [otpChannel, setOtpChannel] = useState<'mobile' | 'email'>('mobile');
  const isMobileTab = authView === 'mobile' || (authView === 'otp' && otpChannel === 'mobile');

  // Form states
  const [mobileNumber, setMobileNumber] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('PATIENT');

  // Status & feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(45);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Resend countdown timer
  useEffect(() => {
    let timer: any;
    if (authView === 'otp' && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [authView, countdown]);

  // Format mobile number with friendly spacing (e.g. "98765 43210")
  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 10);
    if (raw.length > 5) {
      setMobileNumber(`${raw.slice(0, 5)} ${raw.slice(5)}`);
    } else {
      setMobileNumber(raw);
    }
    setErrorMsg(null);
  };

  const getCleanMobile = () => mobileNumber.replace(/\D/g, '');

  // Step 1: Send OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanNumber = getCleanMobile();

    if (!cleanNumber || cleanNumber.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const fullMobile = `+91${cleanNumber}`;
      await requestOtp(fullMobile);
      setOtpChannel('mobile');
      setSuccessMsg(`Verification code sent to +91 ${cleanNumber}`);
      setCountdown(45);
      setOtpDigits(['', '', '', '', '', '']);
      setAuthView('otp');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send OTP. Please check backend connection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1b: Send Email OTP
  const handleSendEmailOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await requestEmailOtp(cleanEmail);
      setOtpChannel('email');
      setSuccessMsg(`Verification code sent to ${cleanEmail}`);
      setCountdown(45);
      setOtpDigits(['', '', '', '', '', '']);
      setAuthView('otp');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send Email OTP. Please check backend connection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Handle OTP digit input
  const handleOtpDigitChange = (index: number, val: string) => {
    const char = val.replace(/\D/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = char;
    setOtpDigits(newDigits);
    setErrorMsg(null);

    // Auto-advance to next input
    if (char && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (paste) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < paste.length; i++) {
        newDigits[i] = paste[i];
      }
      setOtpDigits(newDigits);
      if (paste.length === 6) {
        otpInputRefs.current[5]?.focus();
      }
    }
  };

  // Step 3: Verify OTP and log in
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const code = otpDigits.join('');

    if (code.length < 6) {
      setErrorMsg('Please enter the complete 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      if (otpChannel === 'email') {
        await loginWithEmailOtp(email.trim().toLowerCase(), code, fullName.trim() || undefined);
      } else {
        const fullMobile = `+91${getCleanMobile()}`;
        await loginWithOtp(fullMobile, code, fullName.trim() || undefined);
      }
      setSuccessMsg('Successfully authenticated! Welcome to PharmaGrid.');
      if (onLoginSuccess) onLoginSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed. Please check the code.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 4: Email / Password Auth Handlers
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Email and password are required.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    try {
      await loginWithPassword({ identifier: email.trim(), password });
      setSuccessMsg('Successfully logged in!');
      if (onLoginSuccess) onLoginSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Invalid credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMsg('Full Name, Email, and Password are required.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    try {
      await signupWithPassword({
        fullName: fullName.trim(),
        email: email.trim(),
        mobileNumber: getCleanMobile() ? `+91${getCleanMobile()}` : undefined,
        password,
        role,
      });
      setSuccessMsg('Account created successfully! Welcome to PharmaGrid.');
      if (onLoginSuccess) onLoginSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 5: Live Google OAuth Sign-In
  const handleGoogleSignIn = () => {
    const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!clientId) {
      setErrorMsg(
        'Google Sign-In is not configured yet. Add VITE_GOOGLE_CLIENT_ID in frontend/.env and restart the frontend.'
      );
      return;
    }

    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2) {
      setErrorMsg('Google Sign-In library is still loading or blocked. Please refresh and try again.');
      return;
    }

    setIsLoading(true);
    const tokenClient = oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: async (tokenResponse) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          setErrorMsg(tokenResponse.error_description || 'Google Sign-In was cancelled or failed.');
          setIsLoading(false);
          return;
        }

        try {
          await loginWithGoogle(tokenResponse.access_token);
          setSuccessMsg('Signed in with Google! Welcome to PharmaGrid.');
          if (onLoginSuccess) onLoginSuccess();
        } catch (err: any) {
          setErrorMsg(err.message || 'Google Sign-In failed on backend.');
        } finally {
          setIsLoading(false);
        }
      },
      error_callback: () => {
        setErrorMsg('Google Sign-In popup was closed or blocked by your browser.');
        setIsLoading(false);
      },
    });

    tokenClient.requestAccessToken({ prompt: 'select_account' });
  };

  const renderGoogleDividerAndButton = () => (
    <>
      <div className="auth-divider">
        <div className="divider-line" />
        <span className="divider-text">OR</span>
        <div className="divider-line" />
      </div>

      <button
        type="button"
        className="btn-google"
        disabled={isLoading}
        onClick={handleGoogleSignIn}
      >
        <svg width="18" height="18" viewBox="0 0 48 48">
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
        Continue with Google
      </button>
    </>
  );

  return (
    <div className="auth-card">
      {/* Top Segmented Navigation Tabs */}
      <div className="segmented-nav-tabs">
        <button
          type="button"
          className={`nav-tab-btn ${isMobileTab ? 'active' : ''}`}
          onClick={() => {
            setAuthView('mobile');
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
        >
          Login with Mobile
        </button>
        <button
          type="button"
          className={`nav-tab-btn ${!isMobileTab ? 'active' : ''}`}
          onClick={() => {
            setAuthView('email_otp_entry');
            setOtpChannel('email');
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
        >
          Login with Email
        </button>
      </div>

      {/* Authentication Flows */}
      <>
          {/* Alerts */}
          {errorMsg && (
            <div className="alert-box alert-error">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="alert-box alert-success">
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Flow 1: Mobile Number Input (Exact Screenshot Reference) */}
          {authView === 'mobile' && (
            <form onSubmit={handleSendOtp}>
              <div className="form-group">
                <label className="form-label" htmlFor="mobileNumberInput">
                  Mobile Number
                </label>
                <div className="phone-input-row">
                  <span className="phone-prefix">+91</span>
                  <div className="phone-divider" />
                  <input
                    id="mobileNumberInput"
                    type="tel"
                    className="phone-field"
                    placeholder="98765 43210"
                    value={mobileNumber}
                    onChange={handleMobileChange}
                    autoComplete="tel"
                    autoFocus
                  />
                </div>
                <p className="form-helper-text">
                  We'll send a 6-digit one-time verification code
                </p>
              </div>

              {/* Primary Green CTA Button */}
              <button
                type="submit"
                className="btn-primary-cta"
                disabled={isLoading || getCleanMobile().length < 10}
              >
                {isLoading ? (
                  <div className="spinner" />
                ) : (
                  <>
                    Continue with OTP
                    <ArrowRight size={17} strokeWidth={2.3} />
                  </>
                )}
              </button>

              {renderGoogleDividerAndButton()}

              {/* Legal Terms Disclaimer */}
              <p className="auth-terms-footer">
                By continuing, you agree to PharmaGrid's{' '}
                <a href="#terms" onClick={(e) => e.preventDefault()}>
                  Terms of Clinical Service
                </a>{' '}
                &{' '}
                <a href="#privacy" onClick={(e) => e.preventDefault()}>
                  Privacy Policy
                </a>
                .
              </p>
            </form>
          )}

          {/* Flow 1b: Email OTP Entry */}
          {authView === 'email_otp_entry' && (
            <form onSubmit={handleSendEmailOtp}>
              <div className="form-group">
                <label className="form-label" htmlFor="emailOtpInput">
                  Email Address (Gmail)
                </label>
                <input
                  id="emailOtpInput"
                  type="email"
                  className="input-field-standard"
                  style={{ marginBottom: 6 }}
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  autoComplete="email"
                  autoFocus
                />
                <p className="form-helper-text">
                  We'll send a 6-digit one-time verification code to your email
                </p>
              </div>

              <button
                type="submit"
                className="btn-primary-cta"
                disabled={isLoading || !email.trim()}
              >
                {isLoading ? (
                  <div className="spinner" />
                ) : (
                  <>
                    Continue with OTP
                    <ArrowRight size={17} strokeWidth={2.3} />
                  </>
                )}
              </button>

              {renderGoogleDividerAndButton()}

              <div className="email-auth-toggle" style={{ marginTop: 14 }}>
                <button
                  type="button"
                  className="btn-link-toggle"
                  onClick={() => {
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    setAuthView('email_login');
                  }}
                >
                  Or sign in with Email & Password
                </button>
              </div>
            </form>
          )}

          {/* Flow 2: 6-Digit OTP Verification Screen (Mobile & Email) */}
          {authView === 'otp' && (
            <div className="otp-step-container">
              <div className="otp-header-row">
                <div>
                  <div className="otp-title">Enter Verification Code</div>
                  <div className="otp-subtitle">
                    Sent to {otpChannel === 'email' ? email.trim().toLowerCase() : `+91 ${mobileNumber}`}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-change-mobile"
                  onClick={() => {
                    setAuthView(otpChannel === 'email' ? 'email_otp_entry' : 'mobile');
                    setErrorMsg(null);
                  }}
                >
                  {otpChannel === 'email' ? 'Edit email' : 'Edit number'}
                </button>
              </div>

              {/* 6 Digit Input Boxes */}
              <div className="otp-boxes-row" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    className="otp-box"
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    autoFocus={idx === 0}
                  />
                ))}
              </div>

              {/* Optional Name for first-time profile creation */}
              <div style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: 12.5 }}>
                  Your Full Name (Optional)
                </label>
                <input
                  type="text"
                  className="input-field-standard"
                  style={{ height: 42, marginBottom: 0 }}
                  placeholder="e.g. Rahul Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="btn-primary-cta"
                onClick={() => handleVerifyOtp()}
                disabled={isLoading || otpDigits.join('').length < 6}
              >
                {isLoading ? (
                  <div className="spinner" />
                ) : (
                  <>
                    Verify & Continue
                    <ArrowRight size={17} strokeWidth={2.3} />
                  </>
                )}
              </button>

              <div className="otp-actions-row">
                <span>Didn't receive the code?</span>
                <button
                  type="button"
                  className="btn-resend-otp"
                  disabled={countdown > 0 || isLoading}
                  onClick={() => (otpChannel === 'email' ? handleSendEmailOtp() : handleSendOtp())}
                >
                  {countdown > 0 ? (
                    `Resend in ${countdown}s`
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <RefreshCw size={12} /> Resend Code
                    </span>
                  )}
                </button>
              </div>

              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <button
                  type="button"
                  className="btn-link-toggle"
                  onClick={() => setAuthView(otpChannel === 'email' ? 'email_otp_entry' : 'mobile')}
                >
                  {otpChannel === 'email' ? '← Back to email entry' : '← Back to phone entry'}
                </button>
              </div>
            </div>
          )}

          {/* Flow 3: Email & Password Login */}
          {authView === 'email_login' && (
            <form onSubmit={handleEmailLogin}>
              <div className="otp-title" style={{ marginBottom: 14 }}>
                Sign In with Email
              </div>

              <label className="form-label">Email or Mobile</label>
              <input
                type="text"
                className="input-field-standard"
                placeholder="name@example.com or 10-digit mobile"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />

              <label className="form-label">Password</label>
              <input
                type="password"
                className="input-field-standard"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="submit"
                className="btn-primary-cta"
                disabled={isLoading}
                style={{ marginTop: 6 }}
              >
                {isLoading ? <div className="spinner" /> : 'Sign In'}
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
                <button
                  type="button"
                  className="btn-link-toggle"
                  onClick={() => {
                    setErrorMsg(null);
                    setAuthView('email_signup');
                  }}
                >
                  Create an account
                </button>
                <button
                  type="button"
                  className="btn-link-toggle"
                  onClick={() => {
                    setErrorMsg(null);
                    setAuthView('email_otp_entry');
                  }}
                >
                  Use Email OTP
                </button>
              </div>
            </form>
          )}

          {/* Flow 4: Email & Password Sign Up */}
          {authView === 'email_signup' && (
            <form onSubmit={handleEmailSignup}>
              <div className="otp-title" style={{ marginBottom: 14 }}>
                Create PharmaGrid Account
              </div>

              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="input-field-standard"
                placeholder="e.g. Dr. Priya Patel"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoFocus
              />

              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="input-field-standard"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label className="form-label">Mobile Number</label>
              <input
                type="tel"
                className="input-field-standard"
                placeholder="9876543210"
                value={mobileNumber}
                onChange={handleMobileChange}
              />

              <label className="form-label">Password</label>
              <input
                type="password"
                className="input-field-standard"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Account Type</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setRole('PATIENT')}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: `1.5px solid ${role === 'PATIENT' ? '#056b46' : '#cbd5e1'}`,
                      background: role === 'PATIENT' ? '#f0fdf4' : '#ffffff',
                      color: role === 'PATIENT' ? '#056b46' : '#475569',
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    Patient / Individual
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('PHARMACY')}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: `1.5px solid ${role === 'PHARMACY' ? '#056b46' : '#cbd5e1'}`,
                      background: role === 'PHARMACY' ? '#f0fdf4' : '#ffffff',
                      color: role === 'PHARMACY' ? '#056b46' : '#475569',
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    Pharmacy Partner
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary-cta"
                disabled={isLoading}
              >
                {isLoading ? <div className="spinner" /> : 'Create Account'}
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
                <button
                  type="button"
                  className="btn-link-toggle"
                  onClick={() => {
                    setErrorMsg(null);
                    setAuthView('email_login');
                  }}
                >
                  Already have an account? Sign in
                </button>
                <button
                  type="button"
                  className="btn-link-toggle"
                  onClick={() => {
                    setErrorMsg(null);
                    setAuthView('email_otp_entry');
                  }}
                >
                  Use Email OTP
                </button>
              </div>
            </form>
          )}
      </>
    </div>
  );
};
