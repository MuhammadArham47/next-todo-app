'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  ListTodo,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Sun,
  Moon,
  Loader2,
  Replace,
} from 'lucide-react';

/* ----------------------------- Types ----------------------------- */

type FormFields = 'email' | 'password';

interface ToastState {
  message: string;
  type: 'success' | 'error';
  visible: boolean;
}

/* --------------------------- Helpers --------------------------- */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  labelAside?: React.ReactNode;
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
  labelAside,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="text-sm font-medium text-stone-900 dark:text-stone-50"
        >
          {label} <span className="text-rose-500 dark:text-rose-400">*</span>
        </label>
        {labelAside}
      </div>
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

export default function LoginPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [form, setForm] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState<Record<FormFields, boolean>>({
    email: false,
    password: false,
  });
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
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
    if (!EMAIL_REGEX.test(form.email.trim()))
      e.email = 'Enter a valid email address.';
    if (form.password.length === 0) e.password = 'Enter your password.';
    return e;
  }, [form]);

  const setField = (field: FormFields) => (value: string) =>
    setForm((f) => ({ ...f, [field]: value }));
  const blurField = (field: FormFields) => () =>
    setTouched((t) => ({ ...t, [field]: true }));
  const errorFor = (field: FormFields) =>
    touched[field] ? errors[field] : undefined;

  /* --- Submit --- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        showToast('Signed in successfully ✅', 'success');
        setTimeout(() => {
          router.replace('/todomongoo');
        }, 1200);
      } else {
        showToast(data?.message || 'Incorrect email or password ❌', 'error');
      }
    } catch (error) {
      console.log(error);
      showToast('Something went wrong. Try again ❌', 'error');
    } finally {
      setLoading(false);
    }
  };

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
              aria-label="Sign in form"
            >
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                  Welcome back
                </h2>
                <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
                  Sign in to pick up where you left off.
                </p>
              </div>

              <Field
                id="login-email"
                label="Email"
                icon={Mail}
                type="email"
                value={form.email}
                onChange={setField('email')}
                onBlur={blurField('email')}
                error={errorFor('email')}
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
              />

              <Field
                id="login-password"
                label="Password"
                icon={Lock}
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={setField('password')}
                onBlur={blurField('password')}
                error={errorFor('password')}
                placeholder="Enter your password"
                autoComplete="current-password"
                labelAside={
                  <Link
                    href="/forgot-password"
                    className="rounded-sm text-xs font-medium text-stone-500 dark:text-stone-400 underline-offset-4 transition-colors hover:text-stone-900 dark:hover:text-stone-50 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
                  >
                    Forgot password?
                  </Link>
                }
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-stone-500 dark:text-stone-400 transition-all duration-200 ease-out hover:bg-stone-100 dark:hover:bg-stone-700 hover:text-stone-900 dark:hover:text-stone-50 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
              />

              {/* Remember me */}
              <label
                htmlFor="login-remember"
                className="flex w-fit cursor-pointer select-none items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300"
              >
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-stone-300 accent-stone-900 dark:accent-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
                />
                Keep me signed in
              </label>

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-stone-900 dark:bg-stone-50 px-5 text-sm font-medium text-stone-50 dark:text-stone-900 shadow-sm transition-all duration-200 ease-out hover:bg-stone-800 dark:hover:bg-stone-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-stone-900 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Sign in
                  </>
                )}
              </button>

              <p className="text-center text-sm text-stone-500 dark:text-stone-400">
                Don’t have an account?{' '}
                <Link
                  href="/register"
                  className="rounded-sm font-medium text-stone-900 dark:text-stone-50 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
                >
                  Create one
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