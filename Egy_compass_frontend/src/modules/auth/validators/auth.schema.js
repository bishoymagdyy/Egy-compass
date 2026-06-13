import { z } from "zod";
import { useTranslations } from "next-intl";

export const useAuthSchemas = () => {
  const t = useTranslations("UserAuth.validation");

  const registerSchema = z.object({
    firstName: z.string().min(2, { message: t("firstName_min") }),
    lastName: z.string().min(2, { message: t("lastName_min") }),
    email: z.string().email({ message: t("email_invalid") }),
    password: z
      .string()
      .min(8, { message: t("password_min") })
      .regex(/\d/, { message: t("password_number") }),
    confirmPassword: z.string().min(1, { message: t("confirm_required") }),
  }).refine((data) => data.password === data.confirmPassword, {
    message: t("passwords_mismatch"),
    path: ["confirmPassword"],
  });

  const loginSchema = z.object({
    email: z.string().email({ message: t("email_invalid") }),
    password: z.string().min(1, { message: t("password_required") })
  });

  const forgotPasswordSchema = z.object({
    email: z.string().email({ message: t("email_invalid") }),
  });

  const resetPasswordSchema = z.object({
    password: z
      .string()
      .min(8, { message: t("password_min") })
      .regex(/\d/, { message: t("password_number") })
      .regex(/[!@#$%^&*(),.?":{}|<>]/, { message: t("password_symbol") }),
    confirmPassword: z.string().min(1, { message: t("confirm_required") }),
  }).refine((data) => data.password === data.confirmPassword, {
    message: t("passwords_mismatch"),
    path: ["confirmPassword"],
  });

  return {
    registerSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema
  };
};
