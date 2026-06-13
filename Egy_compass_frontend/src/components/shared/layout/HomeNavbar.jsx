"use client";

import React, { useState, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Menu, X, Languages, User, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react';
import { Link } from '@/src/i18n/navigation';
import { Button } from '@/src/components/shared/ui/Button';
import { ThemeToggle } from '@/src/components/shared/ui/ThemeToggle';
import { LocaleModal } from '@/src/components/shared/ui/LocaleModal';
import { NotificationDropdown } from '@/src/components/shared/ui/NotificationDropdown';
import { useAuthStore } from '@/src/stores/authStore';
import { useLogout } from '@/src/modules/auth/hooks/useAuth';
import { Typography } from "../ui/Typography";

export default function HomeNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLocaleModalOpen, setIsLocaleModalOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const currentLocale = useLocale();
  const t = useTranslations("Home.Navbar");

  const { user, isAuthenticated } = useAuthStore();
  const logout = useLogout();

  // Premium scroll effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close profile menu on outside click
  useEffect(() => {
    if (!profileMenuOpen) return;
    const handler = () => setProfileMenuOpen(false);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [profileMenuOpen]);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: t("nav_destinations"), href: "/explore" },
    { name: t("nav_experiences"), href: "/itineraries" },
    { name: t("nav_guides", { defaultValue: "Guides" }), href: "/guides" },
  ];

  const displayName = user?.firstName || user?.email?.split("@")[0] || "Explorer";
  
  const getInitials = () => {
    if (!user) return "U";
    if (user.firstName && user.lastName) {
      return (user.firstName[0] + user.lastName[0]).toUpperCase();
    }
    if (user.firstName) {
      return user.firstName.substring(0, 2).toUpperCase();
    }
    return "U";
  };
  const initials = getInitials();

  return (
    <>
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-500 ease-in-out ${
          isScrolled
            ? "glass-panel shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] py-3"
            : "bg-transparent py-6"
        }`}
        dir={currentLocale === "ar" ? "rtl" : "ltr"}
      >
        <div className="container mx-auto px-6 md:px-12 flex justify-between items-center">

          {/* 1. BRAND */}
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/logo.svg"
              alt="Egy-Compass"
              className="w-10 h-10 object-contain group-hover:scale-105 transition-transform duration-500 ease-out drop-shadow-md"
            />
            <div className="font-headline tracking-[0.15em] uppercase font-black brand-gradient-text group-hover:opacity-80 transition-opacity hidden sm:block drop-shadow-sm">
              EGY COMPASS
            </div>
          </Link>

          {/* 2. DESKTOP NAV LINKS */}
          <div className="hidden md:flex items-center gap-2 bg-background/20 backdrop-blur-md rounded-full px-6 py-2 border border-outline/30 shadow-inner">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full text-on-background/80 hover:text-primary hover:bg-primary/10 font-label tracking-widest uppercase transition-all duration-300"
                >
                  {link.name}
                </Button>
              </Link>
            ))}
          </div>

          {/* 3. DESKTOP ACTIONS */}
          <div className="hidden md:flex items-center gap-3">

            {/* Language */}
            <div className="relative">
              <button
                onClick={() => setIsLocaleModalOpen(!isLocaleModalOpen)}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center group border ${
                  isLocaleModalOpen
                    ? "bg-surface-variant border-primary/40 text-primary shadow-inner"
                    : "hover:bg-surface-variant text-on-background/80 hover:text-primary border-transparent hover:border-primary/20 bg-background/20 backdrop-blur-md"
                }`}
                title={t("language", { locale: currentLocale })}
              >
                <div className="relative">
                  <Languages size={20} className="group-hover:scale-110 transition-transform duration-300" />
                  <span className="absolute -top-1.5 -right-2 text-[9px] font-bold uppercase bg-primary text-on-primary px-1 rounded shadow-sm">
                    {currentLocale}
                  </span>
                </div>
              </button>
              <LocaleModal isOpen={isLocaleModalOpen} onClose={() => setIsLocaleModalOpen(false)} />
            </div>

            {/* Divider */}
            <div className="h-6 w-px bg-outline/50 mx-1" />

            {/* Theme Toggle */}
            <div className="bg-background/20 backdrop-blur-md rounded-xl">
              <ThemeToggle className="hover:bg-primary/10 text-on-background/80 hover:text-primary" />
            </div>

            {/* ── Notifications ── */}
            {isAuthenticated && (
              <div className="bg-background/20 backdrop-blur-md rounded-xl ml-1">
                <NotificationDropdown />
              </div>
            )}


            {/* ── Auth Section ── */}
            {isAuthenticated ? (
              <div className="relative ml-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant/20 hover:border-primary/30 transition-all"
                >
                  {/* Avatar */}
                  <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center overflow-hidden">
                    {user?.profileImage ? (
                      <img src={user.profileImage} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Typography.HeaderMono className="text-[10px] font-black text-primary uppercase">{initials}</Typography.HeaderMono>
                    )}
                  </div>
                  <Typography.HeaderMono className="text-xs font-bold text-on-surface max-w-[80px] truncate">{displayName}</Typography.HeaderMono>
                  <ChevronDown size={12} className={`text-on-surface-variant transition-transform ${profileMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown */}
                {profileMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-surface-container rounded-2xl border border-outline-variant/10 shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-3 border-b border-outline-variant/10">
                      <Typography.Body className="font-body text-sm font-bold text-on-surface truncate">{displayName}</Typography.Body>
                      <Typography.Body className="font-mono text-[10px] text-on-surface-variant/60 truncate">{user?.email}</Typography.Body>
                    </div>
                    <Link href="/profile">
                      <button className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-on-surface hover:bg-surface-container-high transition-colors">
                        <User size={14} className="text-primary" />
                        <Typography.HeaderMono className="text-[11px] uppercase tracking-wider font-bold">{t("dashboard", { defaultValue: "Dashboard" })}</Typography.HeaderMono>
                      </button>
                    </Link>
                    <button
                      onClick={() => { logout.mutate(); setProfileMenuOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-error hover:bg-error/5 transition-colors border-t border-outline-variant/10"
                    >
                      <LogOut size={14} />
                      <Typography.HeaderMono className="text-[11px] uppercase tracking-wider font-bold">{t("sign_out", { defaultValue: "Sign Out" })}</Typography.HeaderMono>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="ml-2">
                <Button variant="default" className="rounded-full shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
                  {t("nav_sign_in")}
                </Button>
              </Link>
            )}
          </div>

          {/* 4. MOBILE TOGGLE & ACTIONS */}
          <div className="md:hidden flex items-center gap-2">
            {isAuthenticated && (
              <div className="flex items-center justify-center p-1 bg-background/20 backdrop-blur-md rounded-xl border border-outline/30">
                <NotificationDropdown />
              </div>
            )}
            <button
              className="p-2 text-on-background hover:text-primary transition-colors bg-background/20 backdrop-blur-md rounded-xl border border-outline/30"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* 5. MOBILE MENU BACKDROP */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-background/60 backdrop-blur-md z-[60] transition-all animate-in fade-in duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* 5. MOBILE MENU DRAWER */}
      <div
        className={`md:hidden fixed top-0 bottom-0 ${currentLocale === 'ar' ? 'right-0' : 'left-0'} w-[80%] max-w-[320px] bg-surface-container-lowest/80 backdrop-blur-2xl border-${currentLocale === 'ar' ? 'l' : 'r'} border-outline/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-[70] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col ${
          mobileMenuOpen ? "translate-x-0" : (currentLocale === 'ar' ? "translate-x-full" : "-translate-x-full")
        }`}
      >
        <div className="absolute top-0 left-0 w-full h-32 bg-primary/10 blur-[50px] -z-10 rounded-full pointer-events-none" />
        
        <div className="flex justify-between items-center p-6 pb-2">
          <div className="flex items-center gap-3">
            <img
              src="/logo.svg"
              alt="Egy-Compass"
              className="w-10 h-10 object-contain drop-shadow-md"
            />
            <div className="flex flex-col">
               <div className="font-headline tracking-[0.2em] uppercase font-black brand-gradient-text text-xl drop-shadow-sm">
                  EGY-COMPASS
               </div>
               <Typography.Body className="text-[10px] text-on-surface-variant/50 uppercase tracking-widest font-bold mt-1">
                  {t("mobile_tagline", { defaultValue: "Explore the Wonders" })}
               </Typography.Body>
            </div>
          </div>
          <button
            className="w-10 h-10 flex items-center justify-center text-on-surface hover:text-primary hover:bg-primary/10 transition-colors rounded-full shrink-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto flex flex-col p-6 gap-8">
          {/* Links */}
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group flex items-center gap-4 py-4 px-2 text-xl font-headline font-black text-on-surface/70 hover:text-primary transition-all rounded-2xl hover:bg-on-surface/5 relative overflow-hidden"
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className={`w-1 h-0 bg-primary absolute ${currentLocale === 'ar' ? 'right-0 rounded-l-full' : 'left-0 rounded-r-full'} group-hover:h-1/2 transition-all duration-300`} />
                <span className={`group-hover:${currentLocale === 'ar' ? '-translate-x-2' : 'translate-x-2'} transition-transform duration-300`}>{link.name}</span>
              </Link>
            ))}
          </div>

          <div className="flex-1" />

          {/* User Profile */}
          {isAuthenticated ? (
            <div className="flex flex-col gap-3">
              <Link href="/profile" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                <div className="w-full h-16 rounded-[20px] border border-on-surface/10 bg-on-surface/5 hover:bg-primary/10 hover:border-primary/30 transition-all flex items-center px-4 gap-4 cursor-pointer group">
                  <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0 overflow-hidden shadow-inner group-hover:scale-105 transition-transform">
                    {user?.profileImage ? (
                       <img src={user.profileImage} alt="" className="w-full h-full object-cover" />
                    ) : (
                       <Typography.HeaderMono className="text-sm font-black text-primary uppercase">{initials}</Typography.HeaderMono>
                    )}
                  </div>
                  <div className="flex flex-col justify-center flex-1 min-w-0">
                    <Typography.Body className="font-body font-bold text-on-surface text-sm truncate">{displayName}</Typography.Body>
                    <Typography.Body className="font-mono text-[10px] text-primary/80 uppercase tracking-widest truncate">{t("dashboard", { defaultValue: "Dashboard" })}</Typography.Body>
                  </div>
                </div>
              </Link>
              <Button
                variant="ghost"
                onClick={() => { logout.mutate(); setMobileMenuOpen(false); }}
                className="w-full h-12 rounded-[20px] text-error hover:bg-error/10 gap-3 text-sm font-bold uppercase tracking-widest"
              >
                <LogOut size={16} />
                {t("sign_out", { defaultValue: "Sign Out" })}
              </Button>
            </div>
          ) : (
            <div>
              <Link href="/login" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="default" className="w-full h-14 text-base rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20">{t("nav_sign_in")}</Button>
              </Link>
            </div>
          )}
          
          {/* Settings */}
          <div className="pt-2 flex items-center justify-center gap-6">
            <button
              onClick={() => setIsLocaleModalOpen(true)}
              className="flex items-center gap-2 text-on-surface/60 hover:text-primary transition-colors"
            >
              <Languages size={18} />
              <Typography.HeaderMono className="uppercase tracking-[0.2em] font-bold text-xs">{t("language", { locale: currentLocale })}</Typography.HeaderMono>
            </button>
            <div className="w-px h-4 bg-outline/20" />
            <div className="text-on-surface/60 hover:text-primary transition-colors">
              <ThemeToggle className="w-8 h-8 p-0" />
            </div>
          </div>
          <div className="block md:hidden">
            <LocaleModal isOpen={isLocaleModalOpen} onClose={() => setIsLocaleModalOpen(false)} />
          </div>
        </div>
      </div>
    </>
  );
}
