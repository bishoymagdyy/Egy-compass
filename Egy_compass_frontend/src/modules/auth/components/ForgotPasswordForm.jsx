"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthSchemas } from "../validators/auth.schema";
import { useForgotPassword } from "../hooks/useAuth";
import { Link } from "../../../i18n/navigation";
import { useTranslations } from "next-intl";

import { Input } from "../../../components/shared/ui/Input";
import { Button } from "../../../components/shared/ui/Button";
import { Typography } from "../../../components/shared/ui/Typography";

export function ForgotPasswordForm() {
  const t = useTranslations("UserAuth.forgot");
  const tLogin = useTranslations("UserAuth.login");
  const tRegister = useTranslations("UserAuth.register");
  const { mutate: forgotPasswordMutation, isPending, isSuccess } = useForgotPassword();

  const { forgotPasswordSchema } = useAuthSchemas();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (data) => forgotPasswordMutation(data);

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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <Typography.Body className="text-on-surface font-medium mb-1">{t("success_title")}</Typography.Body>
          <Typography.Body className="mb-4">{t("success_desc")}</Typography.Body>
          <span className="text-on-surface-variant/60 text-[10px] font-mono uppercase tracking-wider">{t("expires")}</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          
          <Input
            label={tLogin("email_label")}
            type="email"
            placeholder={tLogin("email_placeholder")}
            {...register("email")}
            error={errors.email?.message}
            disabled={isPending}
          />

          <Button
            type="submit"
            isLoading={isPending}
            className="w-full mt-3 flex items-center justify-center gap-2"
          >
            {t("submit")} {!isPending && <span>→</span>}
          </Button>
        </form>
      )}

      <div className="mt-6 pt-5 border-t border-outline/10 text-center">
        <Typography.Body className="text-xs">
          {t("remembered")}{" "}
          <Link href="/login" className="transition-colors font-medium text-primary hover:underline underline-offset-4">
            {tRegister("sign_in")}
          </Link>
        </Typography.Body>
      </div>

    </div>
  );
}
