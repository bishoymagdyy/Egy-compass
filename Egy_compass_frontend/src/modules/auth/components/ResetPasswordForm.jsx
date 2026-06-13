"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuthSchemas } from "../validators/auth.schema";
import { useResetPassword } from "../hooks/useAuth";
import { Link } from "../../../i18n/navigation";
import { useTranslations } from "next-intl";

import { Input } from "../../../components/shared/ui/Input";
import { Button } from "../../../components/shared/ui/Button";
import { Typography } from "../../../components/shared/ui/Typography";

export function ResetPasswordForm() {
  const t = useTranslations("UserAuth.reset");
  const tRegister = useTranslations("UserAuth.register");
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const { mutate: resetPasswordMutation, isPending, isSuccess } = useResetPassword();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const { resetPasswordSchema } = useAuthSchemas();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "", token },
  });

  const onSubmit = (data) => resetPasswordMutation({ ...data, token });

  return (
    <div className="glass-panel w-full max-w-md p-6 md:p-8 rounded-2xl shadow-2xl relative overflow-hidden transition-all duration-500">
      
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      {/* Header Section */}
      <div className="mb-6 text-center">
        <Typography.HeaderMono className="mb-3">{t("welcome")}</Typography.HeaderMono>
        <Typography.Headline level={2} className="text-3xl md:text-4xl leading-tight">
          {t("title")}
        </Typography.Headline>
        <Typography.Body className="mt-2">
          {t("subtitle")}
        </Typography.Body>
      </div>

      {isSuccess ? (
        <div className="text-center py-6 mb-2">
          <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-5 animate-in zoom-in duration-500">
            <svg className="w-7 h-7 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <Typography.Body className="text-on-surface font-medium mb-1">{t("success_title")}</Typography.Body>
          <Typography.Body className="mb-4">{t("success_desc")}</Typography.Body>
          <Button
            onClick={() => router.push("/login")}
            className="w-full mt-3"
          >
            {t("return_login")} →
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <input type="hidden" {...register("token")} />

          <Input
            label={t("new_password")}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            {...register("password")}
            error={errors.password?.message}
            disabled={isPending}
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
          />

          <Input
            label={tRegister("confirm_password")}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
            disabled={isPending}
          />

          <Button
            type="submit"
            isLoading={isPending}
            className="w-full mt-3 flex items-center justify-center gap-2"
          >
            {isPending ? t("securing") : t("submit")} {!isPending && <span>→</span>}
          </Button>
        </form>
      )}

      {!isSuccess && (
        <div className="mt-6 pt-5 border-t border-outline/10 text-center">
          <Typography.Body className="text-xs">
            {t("remembered")}{" "}
            <Link href="/login" className="transition-colors font-medium text-primary hover:underline underline-offset-4">
              {tRegister("sign_in")}
            </Link>
          </Typography.Body>
        </div>
      )}

    </div>
  );
}
