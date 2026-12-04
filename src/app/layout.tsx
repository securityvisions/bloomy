import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "بلومی | همراه هوشمند قهوه تخصصی",
  description:
    "کشف قهوه و کافه بر اساس ذائقه، محاسبه نیمه‌عمر کافئین، دفترچه تمبر، کارت مهر دیجیتال، رسپی دم‌آوری و استودیو استوری.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#F6F3EC",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-dvh antialiased selection:bg-red selection:text-paper">
        {children}
      </body>
    </html>
  );
}
