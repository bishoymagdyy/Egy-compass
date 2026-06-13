"use client";

import { useTranslations } from "next-intl";
import { ForgotPasswordForm } from "@/src/modules/auth/components/ForgotPasswordForm";
import { Typography } from "@/src/components/shared/ui/Typography";


export default function ForgotPasswordPage() {
  const t = useTranslations("Auth");

  return (
    <main className="grow flex items-center justify-center relative overflow-hidden px-6 py-24 min-h-screen w-full">


      <section className="relative z-10 w-full max-w-lg">
        <div className="mb-8 text-center md:text-start">
          <div className="inline-block mb-3">
            <span className="font-label text-[10px] tracking-[0.2em] uppercase text-primary opacity-80 border-l-2 border-primary rtl:border-l-0 rtl:border-r-2 ps-3 block py-0.5">
              {t("security_protocol")}
            </span>
          </div>
          <Typography.Headline level={2} className="mb-4 leading-tight">
            {t("forgot_title")}
          </Typography.Headline>
          <Typography.Body className="max-w-md text-base opacity-70">
            {t("forgot_subtitle")}
          </Typography.Body>
        </div>

        <ForgotPasswordForm />

        {/* Technical Metadata Footer for the Card */}
        <div className="mt-6 flex justify-between items-center px-2">
          <span className="font-mono text-[10px] text-on-surface-variant/40 tracking-tighter uppercase">{t("technical.encryption")}</span>
          <span className="font-mono text-[10px] text-on-surface-variant/40 tracking-tighter">REF_ID: 29.9792N_31.1342E</span>
        </div>
      </section>

      {/* Imagery Decoration Asymmetric */}
      <div className="fixed bottom-12 end-12 w-64 h-96 opacity-20 pointer-events-none hidden lg:block overflow-hidden rounded-xl grayscale transition-all duration-700">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBzLgVnezGWO6hzfw5pUtqJ6bUPN9PcuLP8c5fWVn9-iiM51ssuuTlA9UyJA1bN7P7gGMf0hUmS8Xvhs6qNNWcDVc5z1A9KrUaB6Zu4eWYjNV0PHEKqC9r5V1vZA-gBTiyON_nznba4dedvn9xwxvxTNVPWNajZr5-LBUkM-ale0gOBe6JSZ9rFHWb_RDngi1c_Cjxh5Qe5f5p9AOaPAqiY2XaWtAWF_Idrd4_O8ABCy-kwQ-fteLf8Qy-Zhe8o3dGhWCCQFcmxSH7j"
          alt="Egyptian Heritage Detail"
          className="w-full h-full object-cover"
        />
      </div>
    </main>
  );
}
