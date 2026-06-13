import Image from "next/image";

export function AuthBackground() {
  return (
    <div className="fixed inset-0 z-0">
      {/* Light Mode: Morning Pyramids (Approved AI Generation) */}
      <img
        src="/landmarks/morning_pyramids_auth_bg_v2.png"
        alt="Morning view of the Great Pyramids"
        className="w-full h-full object-cover block dark:hidden"
      />

      {/* Dark Mode: Centered Pyramid Night (Original Google Image) */}
      <img
        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAeELRE5pQBERqKAjCT00jfam5xU1k0G8P1YBhcbWM4VTEaY6tmGZ_-N2SmDW9bedxhYv1ZGmwZW7Jy2MKaVGVmnHWN9xDhCoZJNjhdExe1JiSjV5XjEND88FUo6nN_rzdnEZjFZz9FAAPHyhLQ7wBCN2uxp9KsuNSazoGOkVfyNtuaNbRg9VF8ZrKif0gbQY4wn18l0wHgUkDxdYAagvHByB537__lbM54-jKjEqUDFGi66mhS_irBIzDVoR-2a0CWbq059JSJmSNT"
        alt="Night view of the Great Pyramids"
        className="w-full h-full object-cover hidden dark:block"
      />

      {/* Hero Gradient exclusively for dark mode */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 to-background/95 hidden dark:block"></div>
    </div>
  );
}
