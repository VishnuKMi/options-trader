"use client"

import { useWallet } from "@aptos-labs/wallet-adapter-react"
import { Lock } from "lucide-react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

// Trading Dashboard Component
const TradingDashboard = () => {
  const [selectedTab, setSelectedTab] = useState<"calls" | "puts">("calls")
  const [selectedTimeframe, setSelectedTimeframe] = useState<"1h" | "4h" | "1d">("1d")

  const mockChartData = [
    { time: "00:00", price: 10.2 },
    { time: "04:00", price: 10.8 },
    { time: "08:00", price: 10.5 },
    { time: "12:00", price: 11.2 },
    { time: "16:00", price: 10.9 },
    { time: "20:00", price: 11.5 },
  ]

  const mockOrderBook = {
    calls: [
      { strike: 10.0, bid: 0.35, ask: 0.42, volume: 1250 },
      { strike: 10.5, bid: 0.28, ask: 0.35, volume: 2100 },
      { strike: 11.0, bid: 0.18, ask: 0.25, volume: 1840 },
    ],
    puts: [
      { strike: 9.5, bid: 0.22, ask: 0.29, volume: 950 },
      { strike: 10.0, bid: 0.32, ask: 0.39, volume: 1680 },
      { strike: 10.5, bid: 0.42, ask: 0.49, volume: 2320 },
    ],
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Trading Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        {/* Price Chart */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>APT/USD Price</CardTitle>
              <div className="flex gap-2">
                {(["1h", "4h", "1d"] as const).map((tf) => (
                  <Button
                    key={tf}
                    size="sm"
                    variant={selectedTimeframe === tf ? "default" : "outline"}
                    onClick={() => setSelectedTimeframe(tf)}
                  >
                    {tf}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-3xl font-bold">$11.50</div>
              <div className="flex gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">24h High:</span>
                  <span className="ml-2 font-semibold">$11.80</span>
                </div>
                <div>
                  <span className="text-muted-foreground">24h Low:</span>
                  <span className="ml-2 font-semibold">$10.20</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Volume:</span>
                  <span className="ml-2 font-semibold">2.4M APT</span>
                </div>
              </div>
              {/* Simple Chart */}
              <div className="h-64 flex items-end gap-1">
                {mockChartData.map((data, idx) => (
                  <div
                    key={idx}
                    className="flex-1 bg-gradient-to-t from-primary/80 to-primary/40 rounded-t"
                    style={{
                      height: `${((data.price - 10) / 1.5) * 100}%`,
                    }}
                    title={`${data.time}: $${data.price}`}
                  />
                ))}
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                {mockChartData.map((data) => (
                  <span key={data.time}>{data.time}</span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Form */}
        <Card>
          <CardHeader>
            <CardTitle>Create Order</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Order Type</label>
              <div className="flex gap-2 mt-2">
                {(["calls", "puts"] as const).map((type) => (
                  <Button
                    key={type}
                    size="sm"
                    variant={selectedTab === type ? "default" : "outline"}
                    onClick={() => setSelectedTab(type)}
                    className="flex-1 capitalize"
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Strike Price</label>
              <input
                type="number"
                defaultValue="10.50"
                step="0.10"
                className="w-full mt-2 px-3 py-2 border rounded-lg bg-background"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Quantity</label>
              <input
                type="number"
                defaultValue="1"
                step="1"
                className="w-full mt-2 px-3 py-2 border rounded-lg bg-background"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Expiry</label>
              <select className="w-full mt-2 px-3 py-2 border rounded-lg bg-background">
                <option>1 Hour</option>
                <option>4 Hours</option>
                <option>1 Day</option>
                <option>7 Days</option>
              </select>
            </div>

            <div className="pt-4 border-t space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Estimated Price:</span>
                <span className="font-semibold">$0.35</span>
              </div>
              <Button className="w-full">Place Order</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Book */}
      <Card>
        <CardHeader>
          <CardTitle>{selectedTab.toUpperCase()} Order Book</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Strike</th>
                  <th className="text-right py-2">Bid</th>
                  <th className="text-right py-2">Ask</th>
                  <th className="text-right py-2">Volume</th>
                  <th className="text-right py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {mockOrderBook[selectedTab].map((order, idx) => (
                  <tr key={idx} className="border-b hover:bg-muted/50 transition-colors">
                    <td className="py-2">${order.strike.toFixed(2)}</td>
                    <td className="text-right">${order.bid.toFixed(2)}</td>
                    <td className="text-right">${order.ask.toFixed(2)}</td>
                    <td className="text-right">{order.volume.toLocaleString()}</td>
                    <td className="text-right">
                      <Button size="sm" variant="outline">
                        Buy
                      </Button>
                    </td>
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
          <p className="text-muted-foreground mb-6">You need to connect your wallet to access the trading dashboard.</p>
          <Link href="/">
            <Button className="w-full">Go to Home</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}

export default function TradePage() {
  const { connected } = useWallet()

  if (!connected) {
    return <UnconnectedMessage />
  }

  return <TradingDashboard />
}
