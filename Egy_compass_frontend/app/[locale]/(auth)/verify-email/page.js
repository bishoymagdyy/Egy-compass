import { Suspense } from "react";
import { VerifyEmailLayout } from "../../../../src/modules/auth/components/VerifyEmailLayout";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-8"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div></div>}>
      <VerifyEmailLayout />
    </Suspense>
  );
}
