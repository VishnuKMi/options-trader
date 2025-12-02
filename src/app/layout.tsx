import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Toaster } from "@/components/ui/toaster"
import { WrongNetworkAlert } from "@/components/WrongNetworkAlert"
import { ReactQueryProvider } from "@/providers/ReactQueryProvider"
import { WalletProvider } from "@/providers/WalletProvider"
import { Navigation } from "@/components/navigation"

import "./globals.css"

export const metadata: Metadata = {
  applicationName: "Options Trader",
  title: "Options Trader - Aptos Options Trading Platform",
  description:
    "Trade CALL and PUT options on Aptos blockchain with real-time pricing, instant settlement, and comprehensive educational resources.",
  manifest: "/manifest.json",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          <ReactQueryProvider>
            <Navigation />
            <div id="root">{children}</div>
            <WrongNetworkAlert />
            <Toaster />
          </ReactQueryProvider>
        </WalletProvider>
      </body>
    </html>
  )
}
