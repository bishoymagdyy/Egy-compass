import { AuthFooter } from "@/src/components/shared/auth/AuthFooter";

export default function AuthLayout({ children }) {
  return (
    <div className="bg-background text-on-surface font-body min-h-screen flex flex-col selection:bg-primary/30 relative">
      <div className="grow flex flex-col w-full h-full"> 
        {children}
      </div>
      <AuthFooter />
    </div>
  );
}
