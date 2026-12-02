"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Key,
  AlertCircle,
  Eye,
  EyeOff,
  Globe,
  CheckCircle,
  Loader2,
  Lock,
  ArrowRight,
  Warehouse,
} from "lucide-react";
import LanguageSelector from "../components/LanguageSelector";
import { useTranslation } from "../i18n/LanguageContext";

function ResetPasswordForm() {
  const { t: tx, locale: uiLocale } = useTranslation();
  const { t, language } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "invalid" | "valid" | "success">("loading");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!token) { setStatus("invalid"); return; }

    const validateToken = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/auth/validate-reset-token?token=${token}`
        );
        const data = await res.json();
        if (data.valid) { setUserName(data.name || ""); setStatus("valid"); }
        else setStatus("invalid");
      } catch { setStatus("invalid"); }
    };

    validateToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError(tx("passwordsDoNotMatch"));
      return;
    }
    if (password.length < 8) {
      setError(tx("passwordMinLength"));
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/auth/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, newPassword: password }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || tx("ui520"));
      setStatus("success");
    } catch (err: any) {
      setError(err.message || tx("ui522"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
        <p className="text-on-surface-variant text-sm">
          {tx("ui258")}
        </p>
      </div>
    );
  }

  if (status === "invalid") {
    return (
      <div className="w-full max-w-sm animate-fadeIn">
        <div className="bg-white border border-outline-variant rounded-2xl shadow-sm p-8 text-center space-y-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6 text-red-500" />
          </div>
          <h1 className="text-xl font-black text-on-surface">
            {tx("ui259")}
          </h1>
          <p className="text-on-surface-variant text-sm">
            {tx("ui260")}
          </p>
          <button
            onClick={() => router.push("/login")}
            className="btn-secondary w-full py-2.5 rounded-xl mt-2"
          >
            {tx("ui254")}
          </button>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="w-full max-w-sm animate-fadeIn">
        <div className="bg-white border border-outline-variant rounded-2xl shadow-sm p-8 text-center space-y-4">
          <div className="w-12 h-12 bg-green-50 border border-green-200 rounded-xl flex items-center justify-center mx-auto">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <h1 className="text-xl font-black text-on-surface">
            {tx("ui261")}
          </h1>
          <p className="text-on-surface-variant text-sm">
            {tx("ui262")}
          </p>
          <button
            onClick={() => router.push("/login")}
            className="btn-primary w-full py-3 rounded-xl font-bold shadow-md"
          >
            {tx("ui263")} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm animate-fadeIn">
      <div className="mb-8">
        <div className="w-10 h-10 bg-primary-container rounded-xl flex items-center justify-center mb-4">
          <Lock className="w-5 h-5 text-on-primary-container" />
        </div>
        <h1 className="text-2xl font-black text-on-surface tracking-tight">
          {tx("newPasswordLabel")}
        </h1>
        <p className="text-on-surface-variant text-sm mt-1">
          {userName}: {tx("chooseNewPassword")}
        </p>
      </div>

      <div className="bg-white border border-outline-variant rounded-2xl shadow-sm p-8 space-y-5">
        {error && (
          <div className="bg-error-container border border-error/30 text-on-error-container p-3 rounded-xl flex items-start gap-2.5 text-sm animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
              {tx("newPasswordLabel")}
            </label>
            <div className="relative">
              <Key className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl pl-10 pr-11 py-2.5 text-sm text-on-surface outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
              {tx("confirmPasswordLabel")}
            </label>
            <div className="relative">
              <Key className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-on-surface outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3 rounded-xl font-bold shadow-md mt-2"
          >
            {isSubmitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> {tx("ui264")}</>
            ) : (
              tx("ui265")
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  const { t: tx, locale: uiLocale } = useTranslation();
  const { language, changeLanguage } = useTranslation();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative" suppressHydrationWarning>
      {/* Language Switcher */}
      <div className="absolute top-5 right-5 flex items-center gap-2 bg-white border border-outline-variant px-3 py-1.5 rounded-lg shadow-sm z-10">
        <Globe className="w-3.5 h-3.5 text-on-surface-variant" />
          <LanguageSelector />
      </div>

      {/* Brand */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
          <Warehouse className="w-5 h-5 text-white" />
        </div>
        <span className="font-black text-on-surface text-lg">{tx("appName")}</span>
      </div>

      <Suspense
        fallback={
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>

      <p className="text-center text-[11px] text-outline mt-8">
        {tx("ui245")}</p>
    </div>
  );
}
