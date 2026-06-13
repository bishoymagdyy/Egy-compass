"use client";

import React, { useRef } from "react";
import { useTranslations } from "next-intl";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Users } from "lucide-react";
import { Link } from "../../../i18n/navigation";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "../../../components/shared/ui/Typography";

gsap.registerPlugin(ScrollTrigger);

export default function JoinUs() {
  const t = useTranslations("Home.JoinUs");
  const sectionRef = useRef(null);

  useGSAP(() => {
    gsap.fromTo(
      ".join-us-content",
      { opacity: 0, y: 50 },
      {
        opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
          toggleActions: "play none none reverse",
        },
      }
    );
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative py-32 overflow-hidden border-t border-outline-variant/30"
    >
      {/* ── Background ──────────────────────────────────── */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-surface-container-low to-primary/10 pointer-events-none" />

      {/* Decorative circles */}
      <div className="absolute top-12 left-12 w-64 h-64 border border-primary/10 rounded-full pointer-events-none" />
      <div className="absolute top-16 left-16 w-56 h-56 border border-primary/5 rounded-full pointer-events-none" />
      <div className="absolute bottom-12 right-12 w-80 h-80 border border-primary/10 rounded-full pointer-events-none hidden md:block" />
      <div className="absolute bottom-16 right-16 w-72 h-72 border border-primary/5 rounded-full pointer-events-none hidden md:block" />

      {/* Ambient glows */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[400px] h-[400px] bg-primary/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[300px] h-[300px] bg-primary/6 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10">

        {/* ── Content ────────────────────────────────────── */}
        <div className="join-us-content text-center flex flex-col items-center gap-8 opacity-0">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 border border-primary/20 text-primary">
            <Users size={16} />
            <Typography.HeaderMono className="text-xs font-bold uppercase tracking-widest">{t("badge")}</Typography.HeaderMono>
          </div>

          {/* Title */}
          <Typography.Headline level={2} className="font-headline text-4xl md:text-5xl lg:text-6xl font-black text-on-surface leading-tight max-w-3xl">
            {t("title")}
          </Typography.Headline>

          {/* Description */}
          <Typography.Body className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
            {t("desc")}
          </Typography.Body>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-4">
            <Link href="/guides/apply">
              <Button className="gap-3 group h-14 px-10 text-lg rounded-xl shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all">
                {t("cta_primary")}
                <ArrowRight size={20} className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/about">
              <Button
                variant="outline"
                className="gap-3 group h-14 px-10 text-lg rounded-xl border-outline-variant hover:border-primary hover:bg-primary/5 transition-all text-on-surface"
              >
                {t("cta_secondary")}
              </Button>
            </Link>
          </div>

        </div>

      </div>
    </section>
  );
}
