import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GRONX | Healthcare Business Development — Coming Soon",
  description:
    "Get Ready for a Healthcare Revolution. GRONX Healthcare Business Development — Brand, Sales, Market Access. Launching Soon.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#022926] text-white selection:bg-[#00b398]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
