"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { forgotPasswordSchema } from "../validators/auth.schema";
import { useForgotPassword } from "../hooks/useAuth";
import { Button } from "@/src/components/shared/ui/Button";
import { Input } from "@/src/components/shared/ui/Input";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Link } from "@/src/i18n/navigation";
import { Mail, ArrowLeft } from "lucide-react";

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const { mutate: requestReset, isPending } = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (data) => {
    requestReset(data.email);
  };

  return (
    <div className="glass-panel rounded-xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
      {/* Subtle Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 relative z-10">
        <div className="space-y-3">
          <Input
            label={t("fields.registered_email")}
            type="email"
            placeholder="archeologist@sanctuary.eg"
            {...register("email")}
            error={errors.email?.message}
            icon={Mail}
            disabled={isPending}
          />
        </div>

        <div className="pt-2">
          <Button 
            type="submit" 
            disabled={isPending}
            className="w-full"
          >
            {isPending ? t("connecting") : t("send_recovery")}
          </Button>
        </div>
      </form>

      <div className="mt-10 pt-8 border-t border-outline-variant/10 flex justify-center relative z-10">
        <div className="flex justify-center">
          <Link href="/login" className="inline-flex items-center gap-2 font-label text-[10px] tracking-widest text-on-surface/40 hover:text-primary transition-colors uppercase py-2">
            <ArrowLeft size={14} />
            {t("return_to_login")}
          </Link>
        </div>
      </div>
    </div>
  );
}
