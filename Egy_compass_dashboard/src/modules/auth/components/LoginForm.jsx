"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { loginSchema } from "../validators/auth.schema";
import { useLogin } from "../hooks/useAuth";
import { Button } from "@/src/components/shared/ui/Button";
import { Input } from "@/src/components/shared/ui/Input";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Link } from "@/src/i18n/navigation";
import { Compass, Mail, Eye, EyeOff, ArrowRight } from "lucide-react";

export function LoginForm() {
  const t = useTranslations("Auth");
  const { mutate: login, isPending } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data) => {
    login({ email: data.email, password: data.password });
  };

  return (
    <div className="glass-panel w-full max-w-md p-6 md:p-10 rounded-xl relative z-10 shadow-[0_32px_64px_rgba(0,0,0,0.6)]">

      {/* Header */}
      <div className="flex flex-col items-center mb-6 md:mb-10 text-center">
        <div className="w-16 h-16 bg-surface-container rounded-xl mb-6 flex items-center justify-center shadow-[0_0_20px_rgba(230,196,121,0.1)] overflow-hidden p-2">
          <img src="/logo.svg" alt="Egy-Compass Premium Logo" className="w-full h-full object-contain" />
        </div>
        <Typography.Headline level={2} className="mb-2">{t("login_title")}</Typography.Headline>
        <Typography.HeaderMono className="opacity-60">{t("login_subtitle")}</Typography.HeaderMono>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Email Input */}
        <Input
          label={t("fields.credentials")}
          type="email"
          placeholder={t("fields.credentials_placeholder")}
          {...register("email")}
          error={errors.email?.message}
          icon={Mail}
          disabled={isPending}
        />

        {/* Password Input */}
        <div className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <Typography.Label>{t("fields.cipher")}</Typography.Label>
            <Link href="/forgot-password" className="font-label text-[10px] uppercase tracking-widest text-primary hover:underline underline-offset-4">
              {t("fields.lost_protocol")}
            </Link>
          </div>
          <div className="relative group">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={t("fields.cipher_placeholder")}
              {...register("password")}
              error={errors.password?.message}
              disabled={isPending}
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 me-4 end-0 flex items-center text-on-surface-variant/50 hover:text-primary transition-colors focus:outline-none"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isPending}
          className="w-full group mt-8"
        >
          <span>{isPending ? t("validating") : t("enter_sanctuary")}</span>
          {!isPending && (
            <ArrowRight className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 ms-3" size={18} />
          )}
        </Button>
      </form>

      {/* Footer Request Access */}
      <div className="mt-8 pt-8 flex flex-col items-center border-t border-outline-variant/10">
        <Typography.HeaderMono className="opacity-40 mb-4">{t("request_access")}</Typography.HeaderMono>
        <button className="text-xs font-label uppercase tracking-widest text-primary/80 hover:text-primary transition-colors">
          {t("initial_onboarding")}
        </button>
      </div>
    </div>
  );
}
