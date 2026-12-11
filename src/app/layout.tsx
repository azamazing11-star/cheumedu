import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0F766E",
};

export const metadata: Metadata = {
  title: "채움자격개발원 (CheumEdu) | 채움인지교육연구소 공식 자격·특강 웹앱",
  description:
    "채움인지교육연구소 부설 채움자격개발원. 시니어 두뇌훈련·건강걷기·웰빙웃음코칭·드론인지·병원동행·일상돌봄 자격증 및 숲체험·AI·전자책 특강 공식 웹앱.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "채움자격개발원",
  },
  formatDetection: {
    telephone: true,
  },
  icons: {
    icon: "/app-icon.svg",
    apple: "/app-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="min-h-screen overflow-x-hidden antialiased selection:bg-[#0F766E] selection:text-white">
        {children}
      </body>
    </html>
  );
}
