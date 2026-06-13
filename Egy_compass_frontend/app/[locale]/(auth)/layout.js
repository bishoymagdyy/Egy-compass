import { AuthLayout as UnifiedAuthLayout } from "@/src/modules/auth/components/AuthLayout";

export default function AuthLayout({ children }) {
  return (
    <UnifiedAuthLayout>
      {children}
    </UnifiedAuthLayout>
  );
}
