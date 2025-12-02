"use client"

import { useWallet } from "@aptos-labs/wallet-adapter-react"
import { ArrowRight, Lock, Plus, Search, Zap, BookOpen, TrendingUp, Brain } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"
import { DashboardStats } from "@/components/dashboard-stats"
import { PriceTicker } from "@/components/price-ticker"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">Aptos Options</span>
          </div>
          <Link href="/marketplace">
            <Button variant="outline">Browse Options</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-2xl mx-auto text-center space-y-6 mb-16">
          <div className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            Trade Options on Aptos
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-balance leading-tight">Options Trading Reimagined</h1>
          <p className="text-xl text-muted-foreground text-pretty">
            Create, trade, and manage CALL and PUT options with real-time pricing, instant settlement, and educational
            resources.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/create">
              <Button size="lg" className="gap-2">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/learn">
              <Button size="lg" variant="outline" className="gap-2 bg-transparent">
                Learn More <BookOpen className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-16">
          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg">Create Options</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Create CALL or PUT options with custom parameters and earn premiums from buyers.
              </p>
            </CardContent>
          </Card>

          <Card className="border-accent/20 hover:border-accent/40 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                  <Search className="h-5 w-5 text-accent" />
                </div>
                <CardTitle className="text-lg">Trade Marketplace</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Browse and trade options in the marketplace with real-time pricing.
              </p>
            </CardContent>
          </Card>

          <Card className="border-amber-500/20 hover:border-amber-500/40 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                  <TrendingUp className="h-5 w-5 text-amber-500" />
                </div>
                <CardTitle className="text-lg">Manage Positions</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Track and manage your positions with real-time profit/loss calculations.
              </p>
            </CardContent>
          </Card>

          <Card className="border-green-500/20 hover:border-green-500/40 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                  <Brain className="h-5 w-5 text-green-500" />
                </div>
                <CardTitle className="text-lg">Learn Trading</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Access comprehensive educational resources to master options trading.
              </p>
            </CardContent>
          </Card>

          <Card className="border-blue-500/20 hover:border-blue-500/40 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                  <Zap className="h-5 w-5 text-blue-500" />
                </div>
                <CardTitle className="text-lg">Real-Time Feeds</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Live price updates and market data to make informed trading decisions.
              </p>
            </CardContent>
          </Card>

          <Card className="border-violet-500/20 hover:border-violet-500/40 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                  <Lock className="h-5 w-5 text-violet-500" />
                </div>
                <CardTitle className="text-lg">Secure Trading</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Built on Aptos blockchain with secure wallet integration and settlement.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="text-2xl">How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Connect Wallet</h4>
                  <p className="text-sm text-muted-foreground">
                    Connect your Aptos wallet to get started trading options.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Create or Trade</h4>
                  <p className="text-sm text-muted-foreground">
                    Create options to earn premiums or buy from the marketplace.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Exercise & Settle</h4>
                  <p className="text-sm text-muted-foreground">
                    Exercise profitable options or settle at expiry for instant returns.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-8 md:p-12 text-center space-y-4">
          <h2 className="text-3xl font-bold">Ready to Trade?</h2>
          <p className="text-muted-foreground text-lg">Connect your wallet and start trading options on Aptos today.</p>
          <Link href="/create">
            <Button size="lg" className="gap-2">
              Start Trading <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t mt-16 py-8 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-4 mb-8">
            <div>
              <h4 className="font-bold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/create" className="hover:text-foreground">
                    Create
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace" className="hover:text-foreground">
                    Marketplace
                  </Link>
                </li>
                <li>
                  <Link href="/positions" className="hover:text-foreground">
                    Positions
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Learning</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/learn" className="hover:text-foreground">
                    Education Hub
                  </Link>
                </li>
                <li>
                  <Link href="/learn" className="hover:text-foreground">
                    Courses
                  </Link>
                </li>
                <li>
                  <Link href="/glossary" className="hover:text-foreground">
                    Glossary
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground">
                    API
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground">
                    Blog
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Community</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground">
                    Discord
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground">
                    Twitter
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground">
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2025 Aptos Options. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// function WalletConnectionGate() {
//   const { connect, wallets } = useWallet()
//   const [isConnecting, setIsConnecting] = useState(false)

//   const isWalletInstalled = (wallet) => {
//     if ("installed" in wallet) {
//       return Boolean(
//         (wallet as AdapterWallet & { installed?: boolean }).installed ??
//           wallet.readyState === WalletReadyState.Installed,
//       )
//     }

//     return wallet.readyState === WalletReadyState.Installed
//   }

//   type AptosWindow = typeof window & {
//     aptos?: Record<string, unknown>
//     petra?: Record<string, unknown>
//   }

//   useEffect(() => {
//     if (!wallets) {
//       console.warn("[WalletGate] Wallet adapter did not return any wallets")
//     } else {
//       console.log(
//         "[WalletGate] Wallet list update",
//         wallets.map((wallet) => ({
//           name: wallet.name,
//           installed: isWalletInstalled(wallet),
//           readyState: wallet.readyState,
//         })),
//       )
//     }

//     if (typeof window !== "undefined") {
//       const globalWindow = window as AptosWindow
//       const hasAptos = Boolean(globalWindow.aptos)
//       const hasPetra = Boolean(globalWindow.petra)

//       console.log("[WalletGate] window.aptos detected:", hasAptos)
//       console.log("[WalletGate] window.petra detected:", hasPetra)

//       if (hasAptos) {
//         console.log("[WalletGate] window.aptos keys:", Object.keys(globalWindow.aptos ?? {}))
//       }
//     }
//   }, [wallets])

//   const handleConnect = async (walletName) => {
//     try {
//       console.log("[WalletGate] Attempting wallet connection", { walletName })
//       setIsConnecting(true)
//       await connect(walletName)
//       console.log("[WalletGate] Wallet connection succeeded", { walletName })
//     } catch (error) {
//       console.error("[WalletGate] Failed to connect", { walletName, error })
//     } finally {
//       setIsConnecting(false)
//       console.log("[WalletGate] Connection flow finished", { walletName })
//     }
//   }

//   return (
//     <div className="container mx-auto px-4 py-8">
//       <div className="min-h-[80vh] flex items-center justify-center">
//         <Card className="max-w-2xl w-full border-2">
//           <CardHeader className="text-center space-y-4 pb-8">
//             <div className="flex justify-center">
//               <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
//                 <Lock className="h-10 w-10 text-primary" />
//               </div>
//             </div>
//             <div>
//               <CardTitle className="text-3xl mb-2">Connect Your Wallet</CardTitle>
//               <p className="text-muted-foreground text-lg">Access Aptos Options trading platform</p>
//             </div>
//           </CardHeader>
//           <CardContent className="space-y-6">
//             <div className="bg-muted/50 rounded-lg p-4 space-y-2">
//               <p className="text-sm font-medium">What you can do:</p>
//               <ul className="space-y-1.5 text-sm text-muted-foreground">
//                 <li className="flex items-center gap-2">
//                   <div className="h-1.5 w-1.5 rounded-full bg-primary" />
//                   Create CALL and PUT options with custom parameters
//                 </li>
//                 <li className="flex items-center gap-2">
//                   <div className="h-1.5 w-1.5 rounded-full bg-primary" />
//                   Trade options in the marketplace
//                 </li>
//                 <li className="flex items-center gap-2">
//                   <div className="h-1.5 w-1.5 rounded-full bg-primary" />
//                   Monitor and manage your positions in real-time
//                 </li>
//                 <li className="flex items-center gap-2">
//                   <div className="h-1.5 w-1.5 rounded-full bg-primary" />
//                   Exercise profitable options before expiry
//                 </li>
//               </ul>
//             </div>

//             <div className="space-y-3">
//               <p className="text-sm font-medium text-center mb-4">Select a wallet to connect:</p>
//               {wallets && wallets.length > 0 ? (
//                 <div className="grid gap-3">
//                   {wallets.map((wallet) => {
//                     const installed = isWalletInstalled(wallet)

//                     return (
//                       <Button
//                         key={wallet.name}
//                         variant="outline"
//                         size="lg"
//                         className="justify-start gap-3 h-auto py-4 hover:bg-accent transition-all bg-transparent"
//                         onClick={() => handleConnect(wallet.name)}
//                         disabled={!installed || isConnecting}
//                       >
//                         {wallet.icon && (
//                           <img src={wallet.icon || "/placeholder.svg"} alt={wallet.name} className="h-8 w-8" />
//                         )}
//                         <div className="text-left flex-1">
//                           <div className="font-semibold">{wallet.name}</div>
//                           {!installed && <div className="text-xs text-muted-foreground">Not installed</div>}
//                         </div>
//                         {installed && <ArrowRight className="h-5 w-5 text-muted-foreground" />}
//                       </Button>
//                     )
//                   })}
//                 </div>
//               ) : (
//                 <div className="text-center py-8 space-y-4">
//                   <div className="flex justify-center">
//                     <Wallet className="h-12 w-12 text-muted-foreground/50" />
//                   </div>
//                   <div>
//                     <p className="text-sm font-medium mb-2">No wallets detected</p>
//                     <p className="text-sm text-muted-foreground mb-4">
//                       Please install a compatible Aptos wallet to continue
//                     </p>
//                   </div>
//                   <div className="flex flex-col sm:flex-row gap-3 justify-center">
//                     <Button variant="outline" asChild>
//                       <a href="https://petra.app/" target="_blank" rel="noopener noreferrer">
//                         Install Petra Wallet
//                         <ArrowRight className="ml-2 h-4 w-4" />
//                       </a>
//                     </Button>
//                     <Button variant="outline" asChild>
//                       <a href="https://martianwallet.xyz/" target="_blank" rel="noopener noreferrer">
//                         Install Martian Wallet
//                         <ArrowRight className="ml-2 h-4 w-4" />
//                       </a>
//                     </Button>
//                   </div>
//                 </div>
//               )}
//             </div>

//             <div className="pt-4 border-t">
//               <p className="text-xs text-center text-muted-foreground">
//                 By connecting, you agree to our Terms of Service and acknowledge that you understand the risks involved
//                 in options trading.
//               </p>
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   )
// }

export default function DashboardPage() {
  const { connected } = useWallet()

  useEffect(() => {
    console.log("[DashboardPage] Wallet connected state changed", { connected })
  }, [connected])

  if (!connected) {
    return <LandingPage />
  }

  // Show dashboard when connected
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 text-balance">Welcome to Aptos Options</h1>
        <p className="text-lg text-muted-foreground text-pretty">
          Trade CALL and PUT options on APT with real-time pricing and instant settlement
        </p>
      </div>

      {/* Price and Stats Grid */}
      <div className="grid gap-6 md:grid-cols-4 mb-8">
        <div className="md:col-span-2">
          <PriceTicker />
        </div>
        <div className="md:col-span-2">
          <DashboardStats />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Card className="border-primary/20 hover:border-primary/40 transition-colors">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Plus className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>Create Option</CardTitle>
                <p className="text-sm text-muted-foreground">Set your terms and earn premiums</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Create CALL or PUT options with custom strike prices, premiums, and expiry times. Lock in collateral and
              start earning.
            </p>
            <Link href="/create">
              <Button className="w-full gap-2">
                Create Option
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-accent/20 hover:border-accent/40 transition-colors">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                <Search className="h-6 w-6 text-accent" />
              </div>
              <div>
                <CardTitle>Browse Options</CardTitle>
                <p className="text-sm text-muted-foreground">Find opportunities in the marketplace</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Explore active options, filter by type and profitability, and buy options that match your trading
              strategy.
            </p>
            <Link href="/marketplace">
              <Button variant="outline" className="w-full gap-2 bg-transparent">
                Browse Marketplace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                1
              </div>
              <div>
                <h4 className="font-semibold mb-1">Create or Buy</h4>
                <p className="text-sm text-muted-foreground">
                  Create options to earn premiums or buy options to speculate on price movements
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                2
              </div>
              <div>
                <h4 className="font-semibold mb-1">Monitor Positions</h4>
                <p className="text-sm text-muted-foreground">
                  Track your options in real-time with live profit/loss calculations and expiry countdowns
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                3
              </div>
              <div>
                <h4 className="font-semibold mb-1">Exercise or Settle</h4>
                <p className="text-sm text-muted-foreground">
                  Exercise in-the-money options for profit or settle expired options to reclaim collateral
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
