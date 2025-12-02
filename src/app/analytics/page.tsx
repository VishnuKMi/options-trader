"use client"

import { useWallet } from "@aptos-labs/wallet-adapter-react"
import { Lock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

function PortfolioAnalytics() {
  const mockPortfolioData = {
    totalValue: 12450.5,
    totalChange: 2450.5,
    changePercent: 24.5,
    cashBalance: 5000,
    positionsValue: 7450.5,
  }

  const mockPositions = [
    {
      id: "1",
      type: "CALL",
      asset: "APT",
      strike: 10.5,
      quantity: 50,
      entryPrice: 0.35,
      currentPrice: 0.52,
      totalCost: 17.5,
      currentValue: 26,
      pnl: 8.5,
      pnlPercent: 48.6,
      expiry: "2025-12-24",
      status: "Open",
    },
    {
      id: "2",
      type: "PUT",
      asset: "APT",
      strike: 9.5,
      quantity: 30,
      entryPrice: 0.28,
      currentPrice: 0.15,
      totalCost: 8.4,
      currentValue: 4.5,
      pnl: -3.9,
      pnlPercent: -46.4,
      expiry: "2025-12-24",
      status: "Open",
    },
    {
      id: "3",
      type: "CALL",
      asset: "APT",
      strike: 11.0,
      quantity: 20,
      entryPrice: 0.22,
      currentPrice: 0.45,
      totalCost: 4.4,
      currentValue: 9,
      pnl: 4.6,
      pnlPercent: 104.5,
      expiry: "2025-12-31",
      status: "Open",
    },
  ]

  const mockPerformanceMetrics = [
    { label: "Total Trades", value: "47" },
    { label: "Win Rate", value: "63.8%" },
    { label: "Profit Factor", value: "2.14" },
    { label: "Avg Win", value: "$124.50" },
    { label: "Avg Loss", value: "-$58.20" },
    { label: "Max Drawdown", value: "-$342.10" },
  ]

  const mockMonthlyData = [
    { month: "Jan", returns: -2.5 },
    { month: "Feb", returns: 5.2 },
    { month: "Mar", returns: -1.8 },
    { month: "Apr", returns: 8.4 },
    { month: "May", returns: 12.5 },
    { month: "Jun", returns: 24.5 },
  ]

  const maxReturn = Math.max(...mockMonthlyData.map((d) => d.returns))
  const minReturn = Math.min(...mockMonthlyData.map((d) => d.returns))

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Portfolio Analytics</h1>
        <p className="text-muted-foreground">Track your performance, positions, and trading metrics in real-time.</p>
      </div>

      {/* Portfolio Overview */}
      <div className="grid gap-6 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${mockPortfolioData.totalValue.toLocaleString("en-US", { maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-green-600 mt-1">
              +${mockPortfolioData.totalChange.toLocaleString("en-US", { maximumFractionDigits: 2 })} (
              {mockPortfolioData.changePercent}%)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Positions Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${mockPortfolioData.positionsValue.toLocaleString("en-US", { maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Across {mockPositions.length} positions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Cash Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${mockPortfolioData.cashBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Available for trading</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              +${mockPortfolioData.totalChange.toLocaleString("en-US", { maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All-time performance</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Returns Chart */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Monthly Returns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-end gap-2 h-40">
              {mockMonthlyData.map((data) => (
                <div key={data.month} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full relative">
                    <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center">
                      <div
                        className={`w-full rounded-t ${data.returns >= 0 ? "bg-green-500/60" : "bg-red-500/60"}`}
                        style={{
                          height: `${(Math.abs(data.returns) / Math.max(Math.abs(maxReturn), Math.abs(minReturn))) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs font-medium">{data.month}</span>
                  <span className={`text-xs font-bold ${data.returns >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {data.returns >= 0 ? "+" : ""}
                    {data.returns}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        {mockPerformanceMetrics.map((metric, idx) => (
          <Card key={idx}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Positions */}
      <Card>
        <CardHeader>
          <CardTitle>Active Positions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Asset</th>
                  <th className="text-right py-2">Type</th>
                  <th className="text-right py-2">Strike</th>
                  <th className="text-right py-2">Qty</th>
                  <th className="text-right py-2">Entry</th>
                  <th className="text-right py-2">Current</th>
                  <th className="text-right py-2">P&L</th>
                  <th className="text-right py-2">%</th>
                  <th className="text-right py-2">Expiry</th>
                </tr>
              </thead>
              <tbody>
                {mockPositions.map((pos) => (
                  <tr key={pos.id} className="border-b hover:bg-muted/50 transition-colors">
                    <td className="py-3">{pos.asset}</td>
                    <td className="text-right">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          pos.type === "CALL" ? "bg-green-500/10 text-green-700" : "bg-red-500/10 text-red-700"
                        }`}
                      >
                        {pos.type}
                      </span>
                    </td>
                    <td className="text-right">${pos.strike.toFixed(2)}</td>
                    <td className="text-right">{pos.quantity}</td>
                    <td className="text-right">${pos.entryPrice.toFixed(2)}</td>
                    <td className="text-right">${pos.currentPrice.toFixed(2)}</td>
                    <td className={`text-right font-semibold ${pos.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {pos.pnl >= 0 ? "+" : ""} ${Math.abs(pos.pnl).toFixed(2)}
                    </td>
                    <td className={`text-right ${pos.pnlPercent >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {pos.pnlPercent >= 0 ? "+" : ""}
                      {pos.pnlPercent.toFixed(1)}%
                    </td>
                    <td className="text-right">{pos.expiry}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function UnconnectedMessage() {
  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Lock className="h-8 w-8 text-primary" />
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-2">Connect Wallet</h2>
          <p className="text-muted-foreground mb-6">
            You need to connect your wallet to view your portfolio analytics.
          </p>
          <Link href="/">
            <Button className="w-full">Go to Home</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}

export default function AnalyticsPage() {
  const { connected } = useWallet()

  if (!connected) {
    return <UnconnectedMessage />
  }

  return <PortfolioAnalytics />
}
