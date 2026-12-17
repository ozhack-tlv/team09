import type { Metadata } from "next";
import { Varela_Round } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const varela = Varela_Round({ weight: "400", subsets: ["hebrew", "latin"], variable: "--font-varela" });

export const metadata: Metadata = {
  title: "Triple | פחות גלילה, יותר יציאה",
  description: "מתכננים את היציאה המושלמת לכל החברים: התאמה חכמה לפי תקציב, מיקום, תחבורה, אוכל ונגישות.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className={`h-full antialiased ${varela.variable}`}>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="mt-16 border-t-2 border-forest/15 px-6 py-8 text-center text-sm text-soft">
          <p>
            <span className="font-round text-forest">Triple</span> · נבנה באהבה על ידי ניצן, דנה ומעין · OZ HACK 2026
          </p>
          <p className="mt-1 text-xs">
            המקומות נאספו מאתרי העסקים (המקור מופיע בכל כרטיס). מחירים ושעות עלולים להשתנות, ו<b>זמני הנסיעה הם הערכה</b>.
          </p>
        </footer>
      </body>
    </html>
  );
}
