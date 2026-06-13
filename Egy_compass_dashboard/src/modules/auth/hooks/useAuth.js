import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "@/src/i18n/navigation";
import { toast } from "sonner";
import { authService } from "../services/auth.service";
import { useAuthStore } from "@/src/stores/authStore";

export const useLogin = () => {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (user) => {
      setUser(user);
      toast.success(`Welcome back, ${user.firstName || 'Curator'}!`);
      router.push("/");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || "Invalid credentials. Access denied.";
      toast.error(message);
    },
  });
};

export const useLogout = () => {
  const router = useRouter();
  const clearUser = useAuthStore((state) => state.clearUser);

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      clearUser();
      toast.success("Securely logged out.");
      router.push("/login");
    },
    onError: (error) => {
      console.error("Logout failed:", error);
      clearUser();
      router.push("/login");
    },
  });
};

export const useMe = (options = {}) => {
  return useQuery({
    queryKey: ["auth_me"],
    queryFn: authService.getMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
    // NOTE: onSuccess / onError were removed in React Query v5.
    // User state synchronization is handled in AuthProvider via useEffect.
    ...options,
  });
};

export const useUpdateAvatar = () => {
  const setUser = useAuthStore((state) => state.setUser);
  
  return useMutation({
    mutationFn: authService.updateAvatar,
    onSuccess: (updatedUser) => {
      // Update the global zustand store with the new user data (which has the new avatar)
      setUser(updatedUser);
      toast.success("Profile image updated successfully!");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || "Failed to update profile image.";
      toast.error(message);
    },
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: authService.forgotPassword,
    onSuccess: () => {
      toast.success("Security token sent. Please check your email.");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || "Failed to process request.";
      toast.error(message);
    },
  });
};

export const useResetPassword = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: ({ token, password, confirmPassword }) => authService.resetPassword(token, password, confirmPassword),
    onSuccess: () => {
      toast.success("Credentials restored successfully. Please log in.");
      router.push("/login");
    },
    onError: (error) => {
      const message = error?.response?.data?.message || "Invalid or expired recovery token.";
      toast.error(message);
    },
  });
};
