import { Link } from "@/src/i18n/navigation";

export function AuthHeader() {
  return (
    <header className="w-full px-8 py-8 flex justify-between items-center relative z-10">
      <Link href="/" className="text-2xl font-headline italic text-primary tracking-tight hover:opacity-80 transition-opacity">
        Egy Compass
      </Link>
      <div className="font-label text-[10px] tracking-[0.2em] text-on-surface-variant uppercase">
        The Gilded Curator
      </div>
    </header>
  );
}
