import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Providers } from "./providers"
import AgreementModal from "@/components/AgreementModal"
import Sidebar from "@/components/Sidebar"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "RiyadaX - IELTS, SAT & AP Practice Platform",
  description: "Modern educational platform for IELTS, SAT, and AP exam preparation",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Sidebar />
          <div className="ml-64">
            {children}
          </div>
          <AgreementModal />
        </Providers>
      </body>
    </html>
  )
}
