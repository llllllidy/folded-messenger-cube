import type { Metadata } from "next";
import "./globals.css";

const assetPrefix = process.env.PAGES_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "折叠信使 · 魔方地图解谜",
  description: "转动掌中的迷你魔方，让脚下的四面世界同步折叠。",
  icons: {
    icon: `${assetPrefix}/favicon.svg`,
    shortcut: `${assetPrefix}/favicon.svg`,
  },
  openGraph: {
    title: "折叠信使 · 魔方地图解谜",
    description: "四面世界，一只掌中魔方，以及一封尚未送达的信。",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
