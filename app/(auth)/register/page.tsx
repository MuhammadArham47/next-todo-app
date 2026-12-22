'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  ListTodo,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  Sun,
  Moon,
  Loader2,
} from 'lucide-react';

/* ----------------------------- Types ----------------------------- */

type FormFields = 'name' | 'email' | 'password' | 'confirmPassword';

interface ToastState {
  message: string;
  type: 'success' | 'error';
  visible: boolean;
}

/* --------------------------- Helpers --------------------------- */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STRENGTH_META = [
  { label: 'Too short', bar: 'bg-stone-300 dark:bg-stone-600', text: 'text-stone-500 dark:text-stone-400' },
  { label: 'Weak', bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400' },
  { label: 'Fair', bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' },
  { label: 'Good', bar: 'bg-sky-500', text: 'text-sky-600 dark:text-sky-400' },
  { label: 'Strong', bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' },
];

function getStrength(password: string) {
  if (password.length === 0) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

/* ----------------------------- Field ----------------------------- */

interface FieldProps {
  id: string;
  label: string;
  icon: typeof Mail;
  type?: string;
  value: string;
  placeholder: string;
  autoComplete?: string;
  error?: string;
  autoFocus?: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
  trailing?: React.ReactNode;
}

function Field({
  id,
  label,
  icon: Icon,
  type = 'text',
  value,
  placeholder,
  autoComplete,
  error,
  autoFocus,
  onChange,
  onBlur,
  trailing,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-sm font-medium text-stone-900 dark:text-stone-50"
      >
        {label} <span className="text-rose-500 dark:text-rose-400">*</span>
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          autoFocus={autoFocus}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-11 w-full rounded-lg border bg-white dark:bg-stone-800 pl-10 ${
            trailing ? 'pr-11' : 'pr-3.5'
          } text-sm text-stone-900 dark:text-stone-50 transition-all duration-200 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-stone-900 ${
            error
              ? 'border-rose-400 focus-visible:ring-rose-500'
              : 'border-stone-200 dark:border-stone-500 focus-visible:border-stone-400 focus-visible:ring-stone-400'
          }`}
        />
        {trailing && (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-xs text-rose-500">
          {error}
        </p>
      )}
    </div>
  );
}

/* ----------------------------- Page ----------------------------- */

export default function RegisterPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [touched, setTouched] = useState<Record<FormFields, boolean>>({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    message: '',
    type: 'success',
    visible: false,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const themeToggle = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const showToast = (message: string, type: ToastState['type']) => {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500);
  };

  /* --- Validation --- */
  const errors = useMemo(() => {
    const e: Partial<Record<FormFields, string>> = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name.';
    if (!EMAIL_REGEX.test(form.email.trim()))
      e.email = 'Enter a valid email address.';
    if (form.password.length < 8)
      e.password = 'Password must be at least 8 characters.';
    if (form.confirmPassword !== form.password || form.confirmPassword === '')
      e.confirmPassword = 'Passwords do not match.';
    return e;
  }, [form]);

  const strength = getStrength(form.password);
  const strengthMeta = STRENGTH_META[strength];

  const setField = (field: FormFields) => (value: string) =>
    setForm((f) => ({ ...f, [field]: value }));
  const blurField = (field: FormFields) => () =>
    setTouched((t) => ({ ...t, [field]: true }));
  const errorFor = (field: FormFields) =>
    touched[field] ? errors[field] : undefined;

  /* --- Submit --- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        showToast('Account created successfully ✅', 'success');
        setTimeout(() => router.push('/login'), 2000);
      } else {
        showToast(data?.message || 'Could not create account ❌', 'error');
      }
    } catch (error) {
      console.log(error);
      showToast('Something went wrong. Try again ❌', 'error');
    } finally {
      setLoading(false);
    }
  };

  const eyeButton = (visible: boolean, toggle: () => void, name: string) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={visible ? `Hide ${name}` : `Show ${name}`}
      className="flex h-8 w-8 items-center justify-center rounded-md text-stone-500 dark:text-stone-400 transition-all duration-200 ease-out hover:bg-stone-100 dark:hover:bg-stone-700 hover:text-stone-900 dark:hover:text-stone-50 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 cursor-pointer"
    >
      {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <div className="min-h-screen w-full bg-stone-50 dark:bg-black text-stone-900 transition-colors duration-500">
      {/* Ambient backdrop */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full !bg-emerald-200/30 dark:!bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full !bg-sky-200/30 dark:!bg-sky-500/10 blur-3xl" />
      </div>

      {/* Toast */}
      <span
        role="status"
        aria-live="polite"
        className={`fixed top-5 right-5 z-50 rounded-lg border border-dashed bg-white dark:bg-stone-900 px-3 py-2 font-bold shadow-xl transition-opacity duration-300 ${
          toast.type === 'success'
            ? 'border-stone-500 text-stone-900 dark:text-stone-50'
            : 'border-rose-400 text-rose-600 dark:text-rose-400'
        } ${toast.visible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        {toast.message}
      </span>

      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 py-6 sm:px-6 sm:py-10">
        {/* Header */}
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-900 text-stone-50 shadow-sm dark:bg-white transition-colors">
              <ListTodo className="h-5 w-5 text-stone-50 dark:text-stone-900" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl text-stone-900 dark:text-stone-50">
                Tasks
              </h1>
              <p className="text-sm text-stone-500 dark:text-stone-400">
                Plan your day, your way
              </p>
            </div>
          </div>

          <button
            onClick={themeToggle}
            aria-label="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-lg border dark:border-stone-200 dark:bg-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-stone-200 border-stone-700 bg-stone-900 text-stone-50 cursor-pointer"
          >
            {mounted &&
              (theme === 'dark' ? (
                <Sun className="h-[18px] w-[18px]" />
              ) : (
                <Moon className="h-[18px] w-[18px]" />
              ))}
          </button>
        </header>

        {/* Card */}
        <main className="flex flex-1 items-center py-8">
          <div className="w-full animate-[fadeSlideIn_0.35s_ease-out_both] rounded-xl border border-stone-200 dark:border-stone-500 bg-white dark:bg-stone-900 p-5 shadow-sm sm:p-6">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-5"
              aria-label="Create account form"
            >
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                  Create your account
                </h2>
                <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
                  Sign up to start organizing your tasks.
                </p>
              </div>

              <Field
                id="register-name"
                label="Full name"
                icon={User}
                value={form.name}
                onChange={setField('name')}
                onBlur={blurField('name')}
                error={errorFor('name')}
                placeholder="e.g. Ali Raza"
                autoComplete="name"
                autoFocus
              />

              <Field
                id="register-email"
                label="Email"
                icon={Mail}
                type="email"
                value={form.email}
                onChange={setField('email')}
                onBlur={blurField('email')}
                error={errorFor('email')}
                placeholder="you@example.com"
                autoComplete="email"
              />

              <div className="flex flex-col gap-2">
                <Field
                  id="register-password"
                  label="Password"
                  icon={Lock}
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={setField('password')}
                  onBlur={blurField('password')}
                  error={errorFor('password')}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  trailing={eyeButton(
                    showPassword,
                    () => setShowPassword((s) => !s),
                    'password'
                  )}
                />
                {/* Strength meter */}
                {form.password.length > 0 && (
                  <div className="flex items-center gap-3" aria-live="polite">
                    <div className="grid flex-1 grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((i) => (
                        <span
                          key={i}
                          className={`h-1.5 rounded-full transition-colors duration-300 ${
                            strength >= i
                              ? strengthMeta.bar
                              : 'bg-stone-200 dark:bg-stone-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span
                      className={`w-16 text-right text-xs font-medium ${strengthMeta.text}`}
                    >
                      {strengthMeta.label}
                    </span>
                  </div>
                )}
              </div>

              <Field
                id="register-confirm"
                label="Confirm password"
                icon={Lock}
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={setField('confirmPassword')}
                onBlur={blurField('confirmPassword')}
                error={errorFor('confirmPassword')}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                trailing={eyeButton(
                  showConfirm,
                  () => setShowConfirm((s) => !s),
                  'confirm password'
                )}
              />

              <button
                type="submit"
                disabled={loading}
                className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-stone-900 dark:bg-stone-50 px-5 text-sm font-medium text-stone-50 dark:text-stone-900 shadow-sm transition-all duration-200 ease-out hover:bg-stone-800 dark:hover:bg-stone-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-stone-900 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Create account
                  </>
                )}
              </button>

              <p className="text-center text-sm text-stone-500 dark:text-stone-400">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-medium text-stone-900 dark:text-stone-50 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 rounded-sm"
                >
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </main>

        {/* Footer */}
        <footer className="text-center text-xs text-stone-400">
          A calm space for your tasks
        </footer>
      </div>
    </div>
  );
}