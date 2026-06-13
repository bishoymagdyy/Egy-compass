"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Typography } from "../../../components/shared/ui/Typography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function HeroSectionCinematicScroll() {
  const t = useTranslations("Home.Cinematic");
  
  const FRAMES = [
    { label: t("era_ancient"),  year: t("year_1"),  dot: 0 },
    { label: t("era_ancient"),  year: t("year_2"),  dot: 1 },
    { label: t("era_islamic"),  year: t("year_3"),  dot: 2 },
    { label: t("era_modern"),   year: t("year_4"),  dot: 3 },
  ];

  const containerRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [particles, setParticles] = useState([]);

  // Generate random particles only on the client to prevent SSR hydration errors
  React.useEffect(() => {
    const generatedParticles = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: Math.random() * 110 - 5,
      y: Math.random() * 110 - 5,
      size: Math.random() * 2.5 + 0.5,
      duration: Math.random() * 15 + 8,
      delay: Math.random() * -15,
      opacity: Math.random() * 0.4 + 0.2,
    }));
    setParticles(generatedParticles);
  }, []);

  // derive current frame index from progress
  const frameIdx = progress < 0.25 ? 0
                 : progress < 0.55 ? 1
                 : progress < 0.78 ? 2
                 : 3;

  const currentFrame = FRAMES[frameIdx];

  useGSAP(() => {
    // Ambient Sand Particles — perpetual slow drift
    gsap.utils.toArray(".sand-particle").forEach((p) => {
      gsap.to(p, {
        x: `+=${Math.random() * 200 + 80}`,
        y: `+=${Math.random() * 60 - 30}`,
        rotation: Math.random() * 360,
        opacity: 0,
        duration: parseFloat(p.dataset.duration),
        delay: parseFloat(p.dataset.delay),
        repeat: -1,
        ease: "none",
      });
    });

    // ════════════════════════════════════════════
    // THE MASTER SCROLL TIMELINE
    // ════════════════════════════════════════════
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=500%",
        pin: true,
        scrub: 1.2,
        onUpdate: (self) => setProgress(self.progress),
      },
    });

    // ── FRAME 1: THE HOOK ──────────────────────
    // Image already visible on load, just gentle zoom
    // Text: "4,500 years of history…"
    tl
      // Gentle zoom on already-visible image
      .fromTo(".img-f1", { scale: 1.05 }, { scale: 1, duration: 4, ease: "power2.out" })
      // Text rises into view
      .fromTo(".text-f1", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 3, ease: "power3.out" }, "-=3")
      // Sub-text label
      .fromTo(".sub-f1", { opacity: 0 }, { opacity: 1, duration: 2 }, "-=1")
      // Hold for a beat
      .to({}, { duration: 2 })

      // ── FRAME 2: ANCIENT POWER ─────────────────
      // Pyramids → Karnak Temple, golden lighting
      // Text: "Built to outlive time."
      // Exit Frame 1 text
      .to(".text-f1", { opacity: 0, y: -60, duration: 2 })
      .to(".sub-f1", { opacity: 0, duration: 1 }, "<")
      // Crossfade images — Frame 1 zooms out slightly while Frame 2 fades in
      .to(".img-f1", { opacity: 0, scale: 1.2, duration: 4 }, "<")
      .fromTo(".img-f2", { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 4, ease: "power2.out" }, "<")
      // Frame 2 text enters
      .fromTo(".text-f2", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 3, ease: "power3.out" }, "-=2")
      .fromTo(".sub-f2", { opacity: 0 }, { opacity: 1, duration: 2 }, "-=1")
      // Hold
      .to({}, { duration: 2 })

      // ── FRAME 3: CIVILIZATION SHIFT ────────────
      // Sand fades → city textures, domes + minarets
      // Text: "A culture that evolved…"
      .to(".text-f2", { opacity: 0, y: -60, duration: 2 })
      .to(".sub-f2", { opacity: 0, duration: 1 }, "<")
      // Sand particles fade away
      .to(".sand-layer", { opacity: 0, duration: 3 }, "<")
      // Image crossfade
      .to(".img-f2", { opacity: 0, scale: 1.2, duration: 4 }, "<")
      .fromTo(".img-f3", { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 4, ease: "power2.out" }, "<")
      .fromTo(".text-f3", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 3, ease: "power3.out" }, "-=2")
      .fromTo(".sub-f3", { opacity: 0 }, { opacity: 1, duration: 2 }, "-=1")
      .to({}, { duration: 2 })

      // ── FRAME 4: MODERN مصر ────────────────────
      // Skyline emerges, lights turn on
      // Text: "…and never stopped."
      .to(".text-f3", { opacity: 0, y: -60, duration: 2 })
      .to(".sub-f3", { opacity: 0, duration: 1 }, "<")
      .to(".img-f3", { opacity: 0, scale: 1.2, duration: 4 }, "<")
      .fromTo(".img-f4", { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 4, ease: "power2.out" }, "<")
      .fromTo(".text-f4", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 3, ease: "power3.out" }, "-=2")
      .fromTo(".sub-f4", { opacity: 0 }, { opacity: 1, duration: 2 }, "-=1")
      .to({}, { duration: 2 })

      // ── FINAL FRAME: HANDOFF TO MAP ────────────
      .to(".text-f4", { opacity: 0, y: -60, duration: 2 })
      .to(".sub-f4", { opacity: 0, duration: 1 }, "<")
      .to(".img-f4", { opacity: 0.3, duration: 3 }, "<")
      .to(".final-overlay", { opacity: 1, duration: 3 }, "<")
      .fromTo(".text-final", { opacity: 0, y: 30, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 3, ease: "power3.out" }, "-=1.5")
      .to({}, { duration: 1 });

  }, { scope: containerRef });

  return (
    <section ref={containerRef} className="relative w-full h-[100dvh] overflow-hidden">
      {/* ═══════════════════════════════════════════
          BASE CONTAINER (pinned by GSAP)
          ═══════════════════════════════════════════ */}
      <div className="absolute inset-0 w-full h-full bg-black">

        {/* ───── LAYER 1: CINEMATIC IMAGES ───── */}
        <div className="absolute inset-0 z-0">
          <img src="/frame1_pyramid.png" className="img-f1 absolute inset-0 w-full h-full object-cover opacity-100 will-change-transform" alt="Great Pyramid of Giza" />
          <img src="/frame2_karnak.png" className="img-f2 absolute inset-0 w-full h-full object-cover opacity-0 will-change-transform" alt="Karnak Temple" />
          <img src="/frame3_islamic.png" className="img-f3 absolute inset-0 w-full h-full object-cover opacity-0 will-change-transform" alt="Islamic Cairo" />
          <img src="/frame4_modern.png" className="img-f4 absolute inset-0 w-full h-full object-cover opacity-0 will-change-transform" alt="Modern Cairo" />
        </div>

        {/* ───── LAYER 2: OVERLAYS ───── */}
        {/* Cinematic vignette for depth */}
        <div className="absolute inset-0 z-[4] pointer-events-none" style={{ boxShadow: 'inset 0 0 200px 60px rgba(0,0,0,0.7)' }} />
        {/* Bottom gradient for text readability */}
        <div className="absolute inset-0 z-[5] bg-gradient-to-t from-black via-black/40 to-black/30 pointer-events-none" />
        {/* Top gradient so navbar blends */}
        <div className="absolute inset-x-0 top-0 h-32 z-[5] bg-gradient-to-b from-black/70 to-transparent pointer-events-none" />
        {/* Final darkening overlay */}
        <div className="final-overlay absolute inset-0 z-[5] bg-background opacity-0 pointer-events-none" />

        {/* ───── LAYER 3: SAND PARTICLES ───── */}
        <div className="sand-layer absolute inset-0 z-[6] pointer-events-none overflow-hidden">
          {particles.map((p) => (
            <div
              key={p.id}
              className="sand-particle absolute rounded-full"
              data-duration={p.duration}
              data-delay={p.delay}
              style={{
                left: `${p.x}vw`,
                top: `${p.y}vh`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: "#e6c479",
                boxShadow: `0 0 ${p.size * 3}px #e6c479`,
                opacity: p.opacity,
              }}
            />
          ))}
        </div>

        {/* ───── LAYER 4: STORYTELLING TEXT ───── */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none px-6">

          {/* Frame 1 */}
          <div className="text-f1 absolute flex flex-col items-center text-center opacity-0 translate-y-12">
            <Typography.Body className="font-mono text-xs md:text-sm tracking-[0.4em] uppercase text-[#e6c479]/80 mb-4 drop-shadow-lg">{t("frame1_subtitle")}</Typography.Body>
            <Typography.Headline level={1} className="font-headline text-5xl md:text-7xl lg:text-[90px] font-bold text-white leading-[1.05] tracking-tight drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
              {t("frame1_title")}
            </Typography.Headline>
            <Typography.Body className="mt-6 max-w-xl text-white/50 text-base md:text-lg font-serif drop-shadow-lg">{t("frame1_desc")}</Typography.Body>
          </div>
          <Typography.Body className="sub-f1 absolute bottom-[22%] font-serif italic text-lg md:text-2xl text-white/60 opacity-0 drop-shadow-lg">
            {t("frame1_caption")}
          </Typography.Body>

          {/* Frame 2 */}
          <div className="text-f2 absolute flex flex-col items-center text-center opacity-0 translate-y-12">
            <Typography.Body className="font-mono text-xs md:text-sm tracking-[0.4em] uppercase text-[#e6c479]/80 mb-4 drop-shadow-lg">{t("frame2_subtitle")}</Typography.Body>
            <Typography.Headline level={1} className="font-headline text-5xl md:text-7xl lg:text-[100px] font-black text-[#e6c479] leading-none tracking-tight drop-shadow-[0_4px_40px_rgba(230,196,121,0.5)]">
              {t("frame2_title")}
            </Typography.Headline>
            <Typography.Body className="mt-6 max-w-xl text-white/50 text-base md:text-lg font-serif drop-shadow-lg">{t("frame2_desc")}</Typography.Body>
          </div>
          <Typography.Body className="sub-f2 absolute bottom-[22%] font-serif italic text-lg md:text-2xl text-white/60 opacity-0 drop-shadow-lg">
            {t("frame2_caption")}
          </Typography.Body>

          {/* Frame 3 */}
          <div className="text-f3 absolute flex flex-col items-center text-center opacity-0 translate-y-12">
            <Typography.Body className="font-mono text-xs md:text-sm tracking-[0.4em] uppercase text-[#e6c479]/80 mb-4 drop-shadow-lg">{t("frame3_subtitle")}</Typography.Body>
            <Typography.Headline level={1} className="font-serif italic text-5xl md:text-7xl lg:text-[90px] font-light text-white leading-[1.1] tracking-tight drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
              {t("frame3_title")}
            </Typography.Headline>
            <Typography.Body className="mt-6 max-w-xl text-white/50 text-base md:text-lg font-serif drop-shadow-lg">{t("frame3_desc")}</Typography.Body>
          </div>
          <Typography.Body className="sub-f3 absolute bottom-[22%] font-serif italic text-lg md:text-2xl text-white/60 opacity-0 drop-shadow-lg">
            {t("frame3_caption")}
          </Typography.Body>

          {/* Frame 4 */}
          <div className="text-f4 absolute flex flex-col items-center text-center opacity-0 translate-y-12">
            <Typography.Body className="font-mono text-xs md:text-sm tracking-[0.4em] uppercase text-[#60a5fa]/80 mb-4 drop-shadow-lg">{t("frame4_subtitle")}</Typography.Body>
            <Typography.Headline level={1} className="font-headline text-5xl md:text-7xl lg:text-[100px] font-black text-white leading-none tracking-tight drop-shadow-[0_4px_40px_rgba(0,0,0,0.8)]">
              {t("frame4_title")}
            </Typography.Headline>
            <Typography.Body className="mt-6 max-w-xl text-white/50 text-base md:text-lg font-serif drop-shadow-lg">{t("frame4_desc")}</Typography.Body>
          </div>
          <Typography.Body className="sub-f4 absolute bottom-[22%] font-serif italic text-lg md:text-2xl text-[#60a5fa]/80 opacity-0 drop-shadow-lg">
            {t("frame4_caption")}
          </Typography.Body>

          {/* Final Handoff */}
          <div className="text-final absolute flex flex-col items-center opacity-0 scale-95">
            <Typography.Body className="font-serif italic text-3xl md:text-5xl lg:text-6xl text-primary drop-shadow-[0_4px_30px_rgba(230,196,121,0.4)] mb-10 text-center">
              {t("explore_prompt")}
            </Typography.Body>
            <div className="w-14 h-14 rounded-full border-2 border-primary flex items-center justify-center animate-bounce text-primary bg-background/50 backdrop-blur-sm shadow-[0_0_30px_var(--primary)]">
              <ChevronDown size={28} />
            </div>
          </div>

        </div>

        {/* ── LAYER 6: ERA LABEL (TOP LEFT) ───────────────── */}
        <div className="absolute top-24 left-6 md:left-12 z-20 pointer-events-none flex items-center gap-4">
          <div className="w-8 h-px bg-[#e6c479]" />
          <Typography.HeaderMono className="text-[10px] md:text-xs tracking-[0.3em] uppercase text-[#e6c479] font-bold transition-all duration-700">
            {currentFrame.label}
          </Typography.HeaderMono>
        </div>

        {/* ── LAYER 7: YEAR (TOP RIGHT) ────────────────────── */}
        <div className="absolute top-24 right-6 md:right-12 z-20 pointer-events-none">
          <Typography.HeaderMono className="text-[10px] md:text-xs tracking-[0.3em] uppercase text-white/40 font-bold transition-all duration-700">
            {currentFrame.year}
          </Typography.HeaderMono>
        </div>

        {/* ── LAYER 8: VISUAL TIMELINE BAR (BOTTOM CENTER) ── */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-3">
          <div className="flex items-center gap-0">
            {FRAMES.map((f, i) => (
              <React.Fragment key={i}>
                {/* Dot */}
                <div className="flex flex-col items-center gap-1.5">
                  <Typography.HeaderMono className={`font-mono text-[9px] tracking-widest uppercase transition-all duration-700 ${frameIdx === i ? 'text-[#e6c479] opacity-100' : 'text-white/30 opacity-60'}`}>
                    {f.year}
                  </Typography.HeaderMono>
                  <div
                    className={`w-2 h-2 rounded-full transition-all duration-500 ${
                      frameIdx === i
                        ? 'bg-[#e6c479] shadow-[0_0_8px_#e6c479] scale-150'
                        : frameIdx > i
                        ? 'bg-[#e6c479]/60'
                        : 'bg-white/20'
                    }`}
                  />
                </div>
                {/* Connector line (not after last) */}
                {i < FRAMES.length - 1 && (
                  <div className="w-16 md:w-24 h-px mx-1 relative overflow-hidden bg-white/10">
                    <div
                      className="absolute top-0 left-0 h-full bg-[#e6c479] transition-all duration-700 ease-out"
                      style={{ width: frameIdx > i ? '100%' : '0%' }}
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* ── LAYER 9: SCROLL HINT ────────────────────────── */}
        {progress < 0.05 && (
          <div className="absolute bottom-28 right-6 md:right-12 z-20 flex items-center gap-3 opacity-60 pointer-events-none animate-pulse">
            <Typography.HeaderMono className="text-[10px] tracking-[0.25em] uppercase text-white">{t("scroll_hint")}</Typography.HeaderMono>
            <ChevronDown size={14} className="text-white" />
          </div>
        )}

      </div>
    </section>
  );
}
