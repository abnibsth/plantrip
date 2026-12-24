import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

// docs/DESIGN.md section 3. Loading only the weights the design uses keeps the
// font payload small; the landing page has a 180 KB JavaScript budget.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PlanTrip — Liburan bareng, tanpa ribut di grup chat",
    template: "%s · PlanTrip",
  },
  description:
    "Pilih tempat, susun jadwal, dan bagi biaya di satu ruang yang bisa diedit semua orang.",
};

export const viewport: Viewport = {
  // The one hex outside globals.css, and it has to be one: the browser reads
  // this value before any stylesheet, so a var() would resolve to nothing.
  // Keep it equal to --color-rimba.
  themeColor: "#14463B",
};

/**
 * Deliberately thin. ToastProvider used to live here, which put the toast
 * runtime and its icons into the shared chunk of every route including the
 * landing page, where nothing raises a toast. It now sits in the layout of
 * each section of the site that actually uses it.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
