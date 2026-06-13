"use client";

import React, { useRef } from "react";
import { useTranslations } from "next-intl";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Sparkles, Compass, MapPin, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "../../../components/shared/ui/Typography";

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

export default function AIShowcase() {
  const t = useTranslations("Home.AIShowcase");
  const containerRef = useRef(null);
  
  // Animation Refs
  const userMsgRef = useRef(null);
  const typingRef = useRef(null);
  const aiResponseRef = useRef(null);
  const aiCardRef = useRef(null);

  useGSAP(() => {
    // 1. Setup the main timeline attached to the scroll trigger
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 65%", // Triggers when the top of the section is 65% down the viewport
        toggleActions: "play none none reverse",
      }
    });

    // 2. User Message pops in
    tl.fromTo(userMsgRef.current, 
      { opacity: 0, y: 30, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.2)" }
    )
    
    // 3. Typing indicator shows up
    .fromTo(typingRef.current,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.3 }
    )
    
    // 4. Fake delay (AI is "thinking")
    .to({}, { duration: 1.5 })
    
    // 5. Typing indicator hides
    .to(typingRef.current, { opacity: 0, duration: 0.2, display: "none" })
    
    // 6. AI Text Response pops in
    .fromTo(aiResponseRef.current,
      { opacity: 0, y: 20, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.2)" }
    );

    // Bouncing dots animation (loops continuously while visible)
    gsap.to(".typing-dot", {
      y: -6,
      duration: 0.4,
      stagger: 0.15,
      yoyo: true,
      repeat: -1,
      ease: "power1.inOut"
    });

  }, { scope: containerRef });

  return (
    <section 
      ref={containerRef} 
      className="relative py-32 bg-surface-lowest overflow-hidden border-t border-outline-variant/30"
    >
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* ─── LEFT: Text Content ─── */}
          <div className="flex flex-col items-start gap-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary">
              <Sparkles size={16} />
              <Typography.HeaderMono className="text-xs font-bold uppercase tracking-widest">{t("badge")}</Typography.HeaderMono>
            </div>
            
            <Typography.Headline level={2} className="font-headline text-4xl md:text-5xl lg:text-6xl font-black text-on-surface leading-tight">
              {t("title")}
            </Typography.Headline>
            
            <Typography.Body className="font-body text-xl text-on-surface-variant leading-relaxed">
              {t("desc")}
            </Typography.Body>

            <ul className="flex flex-col gap-5 mt-4">
              {[
                { icon: Compass, text: t("feat1") },
                { icon: Clock, text: t("feat2") },
                { icon: MapPin, text: t("feat3") },
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-4 group">
                  <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all shadow-sm">
                    <item.icon size={20} />
                  </div>
                  <span className="font-headline text-lg font-bold text-on-surface-variant group-hover:text-on-surface transition-colors">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>

            <Button className="mt-8 gap-3 group h-14 px-8 text-lg rounded-xl shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all">
              {t("cta")}
              <ArrowRight size={20} className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </Button>
          </div>

          {/* ─── RIGHT: Mock Chat Interface ─── */}
          <div className="relative w-full aspect-[4/5] sm:aspect-square lg:aspect-[4/5] bg-surface-container-lowest border border-outline-variant/50 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            
            {/* Chat Header */}
            <div className="flex items-center gap-4 px-6 py-5 bg-surface-container-low border-b border-outline-variant shadow-sm z-10">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
                <Sparkles className="text-on-primary" size={24} />
              </div>
              <div>
                <Typography.Headline level={3} className="font-headline font-bold text-on-surface text-lg leading-tight">{t("badge")}</Typography.Headline>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <Typography.Body className="font-mono text-xs text-on-surface-variant font-bold tracking-widest uppercase">{t("online")}</Typography.Body>
                </div>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto hide-scrollbar bg-gradient-to-b from-surface-lowest to-surface-container-low/30 relative">
              
              {/* User Message */}
              <div ref={userMsgRef} className="self-end max-w-[85%] bg-primary text-on-primary rounded-2xl rounded-tr-sm px-5 py-4 shadow-md opacity-0">
                <Typography.Body className="font-body text-sm leading-relaxed text-on-primary">
                  {t("mockUser")}
                </Typography.Body>
              </div>

              {/* AI Typing Indicator */}
              <div ref={typingRef} className="self-start bg-surface-container text-on-surface rounded-2xl rounded-tl-sm px-6 py-5 shadow-sm opacity-0 flex items-center gap-1.5 h-12 border border-outline-variant/30">
                <div className="typing-dot w-2 h-2 rounded-full bg-primary/70" />
                <div className="typing-dot w-2 h-2 rounded-full bg-primary/70" />
                <div className="typing-dot w-2 h-2 rounded-full bg-primary/70" />
              </div>

              {/* AI Text Response */}
              <div ref={aiResponseRef} className="self-start max-w-[90%] bg-surface-container border border-outline-variant/50 text-on-surface rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm opacity-0">
                <Typography.Body className="font-body text-sm leading-relaxed text-on-surface-variant mb-2">
                  {t("mockAiHead")}
                </Typography.Body>
                <Typography.Body className="font-body text-sm leading-relaxed text-on-surface-variant">
                  {t("mockAiDay")}: {t("mockAiDesc")}
                </Typography.Body>
              </div>

            </div>

            {/* Chat Input (Fake) */}
            <div className="px-6 py-5 bg-surface-container border-t border-outline-variant flex items-center gap-3 z-10">
              <div className="flex-1 h-12 rounded-xl bg-surface-lowest border border-outline-variant/50 px-4 flex items-center">
                <span className="font-body text-sm text-on-surface-variant/40 animate-pulse">{t("promptPlaceholder")}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg hover:shadow-primary/30 hover:scale-105 transition-all cursor-pointer">
                <ArrowRight className="text-on-primary rtl:rotate-180" size={20} />
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
