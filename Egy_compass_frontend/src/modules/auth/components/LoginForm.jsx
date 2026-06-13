"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthSchemas } from "../validators/auth.schema";
import { useLogin } from "../hooks/useAuth";
import { useGoogleLogin } from '@react-oauth/google';
import { Link } from "../../../i18n/navigation";
import { useTranslations } from "next-intl";

import { Input } from "../../../components/shared/ui/Input";
import { Button } from "../../../components/shared/ui/Button";
import { Checkbox } from "../../../components/shared/ui/Checkbox";
import { Typography } from "../../../components/shared/ui/Typography";

export function LoginForm() {
  const t = useTranslations("UserAuth.login");
  const { mutate: login, isPending, error: loginError } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const { loginSchema } = useAuthSchemas();
  const { register, handleSubmit, getValues, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data) => login({ email: data.email, password: data.password });

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const data = await userInfo.json();
        
        // Pass Google details to the backend
        login({
          email: data.email,
          googleId: data.sub,
          firstName: data.given_name,
          lastName: data.family_name,
          profileImage: data.picture
        });
      } catch (error) {
        console.error("Error fetching Google user info:", error);
      }
    },
    onError: errorResponse => console.error(errorResponse),
  });

  return (
    <div className="glass-panel w-full p-6 md:p-8 rounded-2xl shadow-2xl relative overflow-hidden transition-all duration-500">

      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      {/* Header Section */}
      <div className="mb-6 text-center">
        <Typography.HeaderMono className="mb-3">{t("welcome")}</Typography.HeaderMono>
        <Typography.Headline level={2} className="text-3xl md:text-4xl leading-tight">
          {t("title")}
        </Typography.Headline>
        <Typography.Body className="mt-3">
          {t("subtitle")}
        </Typography.Body>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* Email Field */}
        <Input
          label={t("email_label")}
          type="email"
          placeholder={t("email_placeholder")}
          error={errors.email?.message}
          {...register("email")}
          disabled={isPending}
        />

        {/* Password Field */}
        <Input
          label={t("password_label")}
          type={showPassword ? "text" : "password"}
          placeholder={t("password_placeholder")}
          error={errors.password?.message}
          rightElement={
            <Link href="/forgot-password" className="font-mono uppercase tracking-[0.1em] text-primary/70 hover:text-primary transition-colors">
              {t("forgot_link")}
            </Link>
          }
          endAdornment={
            <button
              type="button"
              className="text-on-surface-variant/50 hover:text-primary transition-colors p-1"
              onClick={() => setShowPassword(!showPassword)}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {showPassword ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                )}
              </svg>
            </button>
          }
          {...register("password")}
          disabled={isPending}
        />



        {/* Submit Button */}
        <Button
          type="submit"
          isLoading={isPending}
          className="w-full mt-3 flex items-center justify-center gap-2"
        >
          {isPending ? t("validating") : t("submit")} {!isPending && <span>→</span>}
        </Button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-4 my-5">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-outline/30" />
        <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-on-surface-variant/40">{t("or")}</span>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-outline/30" />
      </div>

      {/* Google Login */}
      <Button
        type="button"
        variant="surface"
        disabled={isPending}
        className="w-full h-12 flex items-center justify-center gap-3 shadow-sm font-body text-sm font-medium"
        onClick={() => googleLogin()}
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        {t("google")}
      </Button>

      <div className="mt-5 pt-5 border-t border-outline/10 text-center">
        <Typography.Body className="text-xs">
          {t("new_user")}{" "}
          <Link href="/register" className="transition-colors font-medium text-primary hover:underline underline-offset-4">
            {t("create_account")}
          </Link>
        </Typography.Body>
      </div>

    </div>
  );
}
