import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@/src/i18n/navigation";
import { toast } from "sonner";
import { authService } from "../services/auth.service";
import { useAuthStore } from "@/src/stores/authStore";
import { useTranslations } from "next-intl";

export const useRegister = () => {
  const router = useRouter();
  const t = useTranslations("UserAuth.toasts");

  return useMutation({
    mutationFn: authService.register,
    onSuccess: () => {
      toast.success(t("register_success"));
      router.push("/verify-email");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || t("register_error");
      toast.error(message);
    },
  });
};

import { useSearchParams } from "next/navigation";

export const useLogin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((state) => state.setUser);
  const queryClient = useQueryClient();
  const t = useTranslations("UserAuth.toasts");

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (user) => {
      setUser(user);
      // Invalidate cached auth_me so AuthProvider re-fetches with the new httpOnly cookie.
      // This is critical for Google Login where the query might have stale error state.
      queryClient.invalidateQueries({ queryKey: ["auth_me"] });
      toast.success(t("login_success", { name: user.firstName || 'Explorer' }));
      
      let redirectUrl = searchParams.get("redirect") || "/";
      
      // Safety check: if the redirect URL already contains the locale (e.g. from an old link),
      // strip it before passing it to next-intl's router, which auto-prepends it.
      const match = redirectUrl.match(/^\/([a-z]{2})(?:\/|$)/);
      if (match) {
        redirectUrl = redirectUrl.substring(3);
        if (!redirectUrl) redirectUrl = "/";
        if (!redirectUrl.startsWith("/")) redirectUrl = "/" + redirectUrl;
      }
      
      router.push(redirectUrl);
    },
    onError: (error) => {
      const code = error?.response?.data?.code;
      const message = error?.response?.data?.message || t("login_error");
      
      if (code === 'ERR_EMAIL_NOT_VERIFIED') {
        toast.info(message);
        router.push("/verify-email");
        return;
      }
      
      toast.error(message);
    },
  });
};

export const useLogout = () => {
  const router = useRouter();
  const clearUser = useAuthStore((state) => state.clearUser);
  const t = useTranslations("UserAuth.toasts");

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      clearUser();
      toast.success(t("logout_success"));
      router.push("/login");
    },
    onError: (error) => {
      console.error("Logout failed:", error);
      clearUser();
      // When logout fails, the backend didn't clear the httpOnly cookies.
      // Use window.location.href with ?logout=true so the proxy's escape
      // hatch lets us reach the login page despite the stale cookie.
      if (typeof window !== 'undefined') {
        const locale = window.location.pathname.match(/^\/(ar|en|fr)(?:\/|$)/)?.[1] || 'en';
        window.location.href = `/${locale}/login?logout=true`;
      }
    },
  });
};

export const useMe = (options = {}) => {
  return useQuery({
    queryKey: ["auth_me"],
    queryFn: authService.getMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};

export const useVerifyEmail = () => {
  const router = useRouter();
  const t = useTranslations("UserAuth.toasts");

  return useMutation({
    mutationFn: ({ token }) => authService.verifyEmail(token),
    onSuccess: () => {
      toast.success(t("verify_success"));
      router.push("/login");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || t("verify_error");
      toast.error(message);
    },
  });
};

export const useResendVerificationEmail = () => {
  const t = useTranslations("UserAuth.toasts");

  return useMutation({
    mutationFn: ({ token }) => authService.resendVerificationEmail(token),
    onSuccess: () => {
      toast.success(t("resend_success") || "Verification email sent!");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || t("resend_error") || "Failed to resend email";
      toast.error(message);
    },
  });
};

export const useResendVerificationByEmail = () => {
  const t = useTranslations("UserAuth.toasts");

  return useMutation({
    mutationFn: ({ email }) => authService.resendVerificationByEmail(email),
    onSuccess: () => {
      toast.success(t("resend_success") || "Verification email sent!");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || t("resend_error") || "Failed to resend email";
      toast.error(message);
    },
  });
};

export const useForgotPassword = () => {
  const t = useTranslations("UserAuth.toasts");

  return useMutation({
    mutationFn: authService.forgotPassword,
    onSuccess: () => {
      toast.success(t("forgot_success"));
    },
    onError: (error) => {
      const message = error?.response?.data?.message || t("forgot_error");
      toast.error(message);
    },
  });
};

export const useResetPassword = () => {
  const router = useRouter();
  const t = useTranslations("UserAuth.toasts");

  return useMutation({
    mutationFn: ({ token, password, confirmPassword }) => 
      authService.resetPassword(token, password, confirmPassword),
    onSuccess: () => {
      toast.success(t("reset_success"));
      router.push("/login");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || t("reset_error");
      toast.error(message);
    },
  });
};

export const useUpdateAvatar = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: authService.updateAvatar,
    onSuccess: (updatedUser) => {
      // Optimistically update the global store with the new image URL
      setUser({ ...user, profileImage: updatedUser.profileImage });
      
      // Invalidate caches so other components relying on React Query get the fresh image
      queryClient.invalidateQueries({ queryKey: ["auth_me"] });
      queryClient.invalidateQueries({ queryKey: ["touristProfile"] });
    },
    onError: (error) => {
      console.error("Failed to update avatar", error);
      toast.error("Failed to update profile picture");
    }
  });
};
