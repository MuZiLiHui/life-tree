import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Life Tree",
  description: "A personal life tree that grows with daily life signals.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
