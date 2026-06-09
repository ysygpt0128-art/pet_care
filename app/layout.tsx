import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "绒绒宠护｜宠物护洗美容店",
  description:
    "绒绒宠护是一家提供宠物洗护、美容修剪、皮毛护理和到店预约服务的宠物护洗店。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
