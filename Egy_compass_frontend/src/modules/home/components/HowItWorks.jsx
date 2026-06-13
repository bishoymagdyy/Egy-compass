"use client";

import React, { useRef } from "react";
import { useTranslations } from "next-intl";
import { Search, CalendarCheck, Compass, Sparkles } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Typography } from "../../../components/shared/ui/Typography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function HowItWorks() {
  const t = useTranslations("Home.HowItWorks");
  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const mobileLineRef = useRef(null);

  const steps = [
    {
      id: "step1",
      icon: Search,
      title: t("step1_title"),
      desc: t("step1_desc"),
    },
    {
      id: "step2",
      icon: CalendarCheck,
      title: t("step2_title"),
      desc: t("step2_desc"),
    },
    {
      id: "step3",
      icon: Compass,
      title: t("step3_title"),
      desc: t("step3_desc"),
    },
  ];

  useGSAP(() => {
    // Wait for the DOM to be fully ready
    if (!sectionRef.current) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 65%",
        end: "bottom 80%",
        toggleActions: "play none none reverse",
      },
    });

    // 1. Fade up the header
    tl.fromTo(
      ".hiw-header",
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.2 }
    );

    // 2. Draw the connecting lines
    tl.fromTo(
      lineRef.current,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.5, ease: "power2.inOut", transformOrigin: "left center" },
      "-=0.4"
    );

    // Mobile vertical line
    tl.fromTo(
      mobileLineRef.current,
      { scaleY: 0 },
      { scaleY: 1, duration: 1.5, ease: "power2.inOut", transformOrigin: "top center" },
      "<" // start at same time as horizontal line
    );

    // 3. Draw the circles and fade in content
    const stepElements = gsap.utils.toArray(".hiw-step");
    stepElements.forEach((step, index) => {
      // Time the circle draw based on the line's progress
      // The line takes 1.5s to cross. 
      // Step 0 is at 0%, Step 1 is at 50%, Step 2 is at 100%
      const offset = 0.4 + (index * 0.5); 
      
      const circle = step.querySelector(".hiw-circle-svg circle");
      const icon = step.querySelector(".hiw-icon");
      const text = step.querySelector(".hiw-text");

      // Draw SVG Circle border
      tl.fromTo(
        circle,
        { strokeDashoffset: 302 }, // approx circumference of r=48 (2 * pi * 48 = 301.5)
        { strokeDashoffset: 0, duration: 1, ease: "power2.out" },
        offset
      );

      // Pop in the icon
      tl.fromTo(
        icon,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)" },
        offset + 0.3
      );

      // Fade up the text
      tl.fromTo(
        text,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        offset + 0.5
      );
    });

  }, { scope: sectionRef });

  return (
    <section 
      ref={sectionRef} 
      className="py-32 bg-surface-lowest relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-24">
          <div className="hiw-header flex items-center gap-3 mb-4 opacity-0">
            <Sparkles size={16} className="text-primary animate-pulse" />
            <Typography.HeaderMono className="text-sm tracking-[0.3em] uppercase font-bold text-primary">
              {t("title")}
            </Typography.HeaderMono>
          </div>
          <Typography.Headline level={2} className="hiw-header opacity-0 font-headline text-4xl md:text-5xl lg:text-6xl font-black text-on-background tracking-tight">
            {t("subtitle")}
          </Typography.Headline>
        </div>

        {/* Steps Grid */}
        <div className="relative">
          
          {/* Desktop Connecting Line (Hidden on mobile) */}
          <div className="hidden md:block absolute top-[48px] left-[16.6%] w-[66.6%] h-px z-0">
            <div 
              ref={lineRef} 
              className="w-full h-full border-t-[2px] border-dashed border-primary/40 origin-left"
              style={{ transform: "scaleX(0)" }}
            />
          </div>

          {/* Mobile Connecting Line (Vertical) */}
          <div className="md:hidden absolute top-[48px] left-1/2 -translate-x-1/2 w-px h-[80%] z-0">
             <div 
              ref={mobileLineRef} 
              className="w-full h-full border-l-[2px] border-dashed border-primary/40 origin-top"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8 relative z-10">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.id} className="hiw-step flex flex-col items-center text-center">
                  
                  {/* Icon Circle */}
                  <div className="relative w-24 h-24 mb-8 flex items-center justify-center bg-background rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                    {/* The SVG Border that gets "drawn" */}
                    <svg className="hiw-circle-svg absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                      <circle 
                        cx="50%" cy="50%" r="48" 
                        stroke="var(--primary)" 
                        strokeWidth="3" 
                        fill="none" 
                        strokeDasharray="302" 
                        strokeDashoffset="302"
                        strokeLinecap="round"
                      />
                    </svg>

                    {/* Step Number Badge */}
                    <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-sm font-bold flex items-center justify-center shadow-lg border-2 border-background z-20">
                      {index + 1}
                    </div>

                    {/* The Icon */}
                    <Icon size={32} className="hiw-icon text-primary opacity-0" />
                  </div>

                  {/* Text Content */}
                  <div className="hiw-text opacity-0 max-w-[280px]">
                    <Typography.Headline level={3} className="font-headline text-2xl font-bold text-on-background mb-3">
                      {step.title}
                    </Typography.Headline>
                    <Typography.Body className="font-body text-on-surface-variant leading-relaxed">
                      {step.desc}
                    </Typography.Body>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
