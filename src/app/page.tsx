import Image from "next/image";
import { HealthcareGlobe } from "@/components/HealthcareGlobe";

export default function Home() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-linear-to-br from-[#033935] via-[#032e2b] to-[#011d1b] text-white flex flex-col justify-between">
      {/* Subtle top medical cross (+ / x) grid pattern matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[48vh] opacity-30"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='56' height='56' viewBox='0 0 56 56' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%2300b398' stroke-width='1.5' stroke-opacity='0.35'%3E%3Cpath d='M14 10v8M10 14h8'/%3E%3Cpath d='M39 39l6 6M45 39l-6 6'/%3E%3C/g%3E%3C/svg%3E")`,
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* Ambient radial glow behind globe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-135 w-135 sm:h-180 sm:w-180 rounded-full bg-[#00b398]/20 blur-[120px]"
      />

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-12 px-6 py-14 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-16">
        {/* Left Column: Coming Soon Messaging & Logo */}
        <section className="flex max-w-xl flex-col items-center text-center lg:items-start lg:text-left">
          {/* Coming Soon Pill */}
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#00c8ad]/30 bg-[#00b398]/10 px-4 py-1.5 backdrop-blur-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f59e0b] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#7efce8]">
              Coming Soon
            </span>
          </div>

          {/* Display Headline */}
          <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Get Ready for a
            <span className="block text-white">Healthcare Revolution</span>
          </h1>

          {/* Public Logo */}
          <div className="mt-4 w-full max-w-85 sm:max-w-115 lg:max-w-130 aspect-[2.9/1] overflow-hidden flex items-center justify-center">
            <Image
              src="/logo/logo05.png"
              alt="GRONX Healthcare Business Development"
              width={2880}
              height={1440}
              priority
              className="h-auto w-full scale-[1.45] origin-center object-contain"
            />
          </div>

          {/* Brand Pillars */}
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.26em] text-[#e59a24] sm:text-sm">
            Brand &middot; Sales &middot; Market Access
          </p>

          {/* Subtle Launch Note */}
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#b2dad4]/85 sm:text-base">
            We are crafting a new digital experience for global healthcare
            growth and market access. Stay tuned for our launch.
          </p>
        </section>

        {/* Right Column: Glowing Dotted Healthcare Globe */}
        <section
          aria-label="Global healthcare connectivity visualization"
          className="relative flex items-center justify-center lg:translate-y-6 lg:translate-x-4"
        >
          <HealthcareGlobe />
        </section>
      </main>

      {/* Minimalist Footer */}
      <footer className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-6 pt-2 sm:px-10 lg:px-16">
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-[#8cbcb5]/75 sm:flex-row">
          <span>
            &copy; 2026 GRONX Healthcare Business Development.
          </span>
          <span className="tracking-wide text-[#8cbcb5]/65">
            All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
