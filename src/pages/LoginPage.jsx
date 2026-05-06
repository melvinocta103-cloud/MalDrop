// FILE: src/pages/LoginPage.jsx
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Phone, ShieldCheck, ArrowLeft } from 'lucide-react';
import Layout from '../components/layout/Layout';
import InputField from '../components/form/InputField';
import Button from '../components/ui/Button';
import useAuth from '../hooks/useAuth';

// E.164: must start with +, followed by 7–15 digits
const E164_REGEX = /^\+[1-9]\d{6,14}$/;
const OTP_LENGTH = 6;
const SS_COUNTRY_CODE = '+211';

/**
 * Normalize phone input to E.164 format.
 * - Strips whitespace/dashes
 * - Auto-prepends +211 (South Sudan) if the user enters bare digits (e.g. 0912345678)
 */
const normalizePhone = (raw) => {
  let cleaned = raw.trim().replace(/[\s\-]/g, '');
  // If no +, assume South Sudan and prepend +211
  if (!cleaned.startsWith('+')) {
    // Strip leading 0 (local format: 0912... → 912...)
    if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);
    cleaned = SS_COUNTRY_CODE + cleaned;
  }
  return cleaned;
};

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sendOtp, verifyOtp } = useAuth();

  const returnTo = location.state?.returnTo || '/';

  // ── State ──────────────────────────────────────────────────
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const otpInputRef = useRef(null);

  // ── Resend cooldown timer ──────────────────────────────────
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // ── Auto-focus OTP field when entering step 2 ──────────────
  useEffect(() => {
    if (step === 'otp' && otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, [step]);

  // ── Step 1: Send OTP ───────────────────────────────────────
  const handleSendOtp = useCallback(async (e) => {
    if (e) e.preventDefault();
    setError('');

    const cleanPhone = normalizePhone(phone);
    if (!E164_REGEX.test(cleanPhone)) {
      setError('Please enter a valid phone number (e.g. +211912345678 or 0912345678)');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await sendOtp(cleanPhone);
      setIsNewUser(result.isNewUser);
      setStep('otp');
      setCountdown(60); // 60-second resend cooldown
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [phone, sendOtp]);

  // ── Step 2: Verify OTP ─────────────────────────────────────
  const handleVerifyOtp = useCallback(async (e) => {
    if (e) e.preventDefault();
    setError('');

    if (otp.length !== OTP_LENGTH || !/^\d+$/.test(otp)) {
      setError('Please enter the 6-digit code.');
      return;
    }

    if (isNewUser && (!name.trim() || name.trim().length < 2)) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyOtp({
        phone: normalizePhone(phone),
        otp,
        name: isNewUser ? name.trim() : undefined,
      });
      navigate(returnTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [otp, name, isNewUser, phone, verifyOtp, navigate, returnTo]);

  // ── Resend OTP ─────────────────────────────────────────────
  const handleResend = useCallback(async () => {
    if (countdown > 0) return;
    setError('');
    setOtp('');
    setIsSubmitting(true);
    try {
      await sendOtp(normalizePhone(phone));
      setCountdown(60);
    } catch (err) {
      setError(err.message || 'Failed to resend OTP.');
    } finally {
      setIsSubmitting(false);
    }
  }, [countdown, phone, sendOtp]);

  // ── Go back to phone step ─────────────────────────────────
  const handleBack = useCallback(() => {
    setStep('phone');
    setOtp('');
    setError('');
  }, []);

  return (
    <Layout>
      <div className="max-w-md mx-auto py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-brand-primary to-brand-primary/70 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            {step === 'phone' ? (
              <Phone size={28} className="text-white" />
            ) : (
              <ShieldCheck size={28} className="text-white" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-brand-secondary">
            {step === 'phone' ? 'Sign in to MalDrop' : 'Enter verification code'}
          </h1>
          <p className="text-sm text-ui-muted mt-1">
            {step === 'phone'
              ? 'We\'ll send a 6-digit code to your phone'
              : `Code sent to ${phone}`}
          </p>
        </div>

        {/* Message from /register redirect */}
        {location.state?.message && step === 'phone' && (
          <div className="bg-blue-50 border border-blue-200 rounded-card p-3 mb-4">
            <p className="text-sm text-blue-700">{location.state.message}</p>
          </div>
        )}

        {/* ── STEP 1: Phone Number ────────────────────────────── */}
        {step === 'phone' && (
          <form
            onSubmit={handleSendOtp}
            className="bg-ui-surface rounded-panel p-6 shadow-card space-y-4"
          >
            <InputField
              label="Phone Number"
              id="login-phone"
              type="tel"
              value={phone}
              onChange={(e) => { setPhone(e.target.value); setError(''); }}
              error=""
              placeholder="+211 912 345 678"
              disabled={isSubmitting}
              required
            />

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-card p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              className="w-full"
            >
              Send Code
            </Button>
          </form>
        )}

        {/* ── STEP 2: OTP Verification ────────────────────────── */}
        {step === 'otp' && (
          <form
            onSubmit={handleVerifyOtp}
            className="bg-ui-surface rounded-panel p-6 shadow-card space-y-4"
          >
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center gap-1 text-sm text-ui-muted hover:text-brand-primary transition-colors mb-2"
            >
              <ArrowLeft size={16} />
              Change number
            </button>

            <InputField
              label="6-digit Code"
              id="login-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                setOtp(val);
                setError('');
              }}
              error=""
              placeholder="000000"
              disabled={isSubmitting}
              required
              ref={otpInputRef}
            />

            {/* Name field — shown only for new users */}
            {isNewUser && (
              <InputField
                label="Your Name"
                id="login-name"
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(''); }}
                error=""
                placeholder="John Doe"
                disabled={isSubmitting}
                required
              />
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-card p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              className="w-full"
            >
              Verify &amp; Sign In
            </Button>

            <div className="text-center">
              {countdown > 0 ? (
                <p className="text-sm text-ui-muted">
                  Resend code in <span className="font-medium text-brand-secondary">{countdown}s</span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isSubmitting}
                  className="text-sm text-brand-primary font-medium hover:underline disabled:opacity-50"
                >
                  Resend Code
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
};

export default LoginPage;
