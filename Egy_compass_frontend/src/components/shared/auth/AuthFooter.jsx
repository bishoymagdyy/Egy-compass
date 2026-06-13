import { Link } from "@/src/i18n/navigation";

export function AuthFooter() {
  return (
    <footer className="w-full px-12 py-10 grid grid-cols-1 md:grid-cols-2 lg:flex lg:justify-between items-end border-t border-primary/10 bg-surface-container/40 backdrop-blur-sm relative z-10 mt-auto">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Egy-Compass" className="w-8 h-8 object-contain" />
          <div className="text-lg font-headline font-black uppercase tracking-widest brand-gradient-text">
            EGY COMPASS
          </div>
        </div>
        <p className="text-neutral-500 uppercase text-[11px] tracking-widest max-w-xs leading-relaxed">
          © {new Date().getFullYear()} Egy-Compass. Curating the Nile's Eternal Legacy.
        </p>
      </div>
      <div className="mt-8 lg:mt-0 flex flex-wrap gap-8">
        <Link href="/" className="text-neutral-500 uppercase text-[11px] tracking-widest hover:text-white transition-colors duration-500">
          The Great Library
        </Link>
        <Link href="/" className="text-neutral-500 uppercase text-[11px] tracking-widest hover:text-white transition-colors duration-500">
          Antique Archives
        </Link>
        <Link href="/" className="text-neutral-500 uppercase text-[11px] tracking-widest hover:text-white transition-colors duration-500">
          Heritage Conservation
        </Link>
        <Link href="/" className="text-neutral-500 uppercase text-[11px] tracking-widest hover:text-white transition-colors duration-500">
          Legal Scroll
        </Link>
      </div>
    </footer>
  );
}
