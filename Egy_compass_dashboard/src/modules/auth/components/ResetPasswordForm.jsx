"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { resetPasswordSchema } from "../validators/auth.schema";
import { useResetPassword } from "../hooks/useAuth";
import { Button } from "@/src/components/shared/ui/Button";
import { Input } from "@/src/components/shared/ui/Input";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Link } from "@/src/i18n/navigation";
import { ShieldCheck, CheckCircle2, Circle, Eye, EyeOff } from "lucide-react";

export function ResetPasswordForm({ token }) {
  const t = useTranslations("Auth");
  const { mutate: performReset, isPending } = useResetPassword();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const pwd = watch("password");

  const isLengthValid = pwd?.length >= 12;
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd || "");

  const onSubmit = (data) => {
    performReset({ token, password: data.password, confirmPassword: data.confirmPassword });
  };

  return (
    <div className="glass-panel rounded-xl p-6 md:p-10 shadow-2xl relative border border-outline-variant/10">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="space-y-3">
          <Typography.Label>{t("fields.new_password")}</Typography.Label>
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
              className="absolute inset-y-0 me-4 end-0 flex items-center text-on-surface-variant/50 group-focus-within:text-primary transition-colors focus:outline-none"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <div className={`flex items-center gap-2 transition-opacity ${isLengthValid ? "opacity-100" : "opacity-40"}`}>
              {isLengthValid ? (
                <CheckCircle2 size={14} className="text-primary" />
              ) : (
                <Circle size={14} className="text-on-surface-variant" />
              )}
              <span className="font-mono text-[9px] text-on-surface/60 uppercase">{t("validation.min_chars")}</span>
            </div>
            <div className={`flex items-center gap-2 transition-opacity ${hasSpecial ? "opacity-100" : "opacity-40"}`}>
              {hasSpecial ? (
                <CheckCircle2 size={14} className="text-primary" />
              ) : (
                <Circle size={14} className="text-on-surface-variant" />
              )}
              <span className="font-mono text-[9px] text-on-surface/60 uppercase">{t("validation.special_symbol")}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-start gap-4 p-4 rounded-xl bg-surface-container-lowest/50 border border-outline-variant/10">
          <ShieldCheck size={20} className="text-primary shrink-0" />
          <div>
            <h4 className="font-label text-[11px] text-primary tracking-widest uppercase mb-1">{t("technical.session")}</h4>
            <p className="text-[11px] text-on-surface/50 leading-relaxed">
              {t("technical.session_desc")}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <Typography.Label>{t("fields.confirm_password")}</Typography.Label>
          <Input
            type={showPassword ? "text" : "password"}
            placeholder={t("fields.cipher_placeholder")}
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
            disabled={isPending}
          />
        </div>

        <div className="pt-4">
          <Button 
            type="submit" 
            disabled={isPending || !token}
            className="w-full"
          >
            {isPending ? t("validating") : t("establishing")}
          </Button>
        </div>

        <div className="text-center pt-4">
          <Link href="/login" className="text-[10px] font-mono text-outline hover:text-primary transition-colors uppercase tracking-widest">
            {t("return_to_login")}
          </Link>
        </div>
      </form>

      <div className="absolute -bottom-1 -right-1 w-12 h-12 border-b-2 border-r-2 border-primary/20 rounded-br-xl pointer-events-none rtl:right-auto rtl:left-1 rtl:border-r-0 rtl:border-l-2 rtl:rounded-br-0 rtl:rounded-bl-xl"></div>
    </div>
  );
}
