"use client";

import { Search, TrendingUp, TrendingDown } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PriceData, usePriceFeeds } from "@/hooks/use-price-feed";

export default function MarketsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"price" | "change" | "volume">("price");

  const { data: priceFeeds, isLoading } = usePriceFeeds(["APT", "SOL", "ETH", "BTC"])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  const markets = Object.values(priceFeeds).filter(
    (m): m is PriceData => m !== null
  );

  const filteredMarkets = markets
    .filter((market) =>
      market.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (!a || !b) return 0;
      switch (sortBy) {
        case "change":
          return b.changePercent24h - a.changePercent24h;
        case "volume":
          return b.volume24h - a.volume24h;
        default:
          return b.price - a.price;
      }
    });

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Markets</h1>
        <p className="text-muted-foreground">
          Real-time price feeds and market data
        </p>
      </div>

      {/* Search and Sort */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search markets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background"
              />
            </div>

            <div className="flex gap-2">
              {(["price", "change", "volume"] as const).map((sort) => (
                <Button
                  key={sort}
                  variant={sortBy === sort ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy(sort)}
                  className="capitalize"
                >
                  {sort}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Markets Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {filteredMarkets.map((market) => (
          <Card
            key={market?.symbol}
            className="hover:shadow-lg transition-shadow"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{market?.symbol}</CardTitle>
                  <p className="text-xs text-muted-foreground">Crypto Asset</p>
                </div>
                {market && market.changePercent24h >= 0 ? (
                  <TrendingUp className="h-5 w-5 text-green-500" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-500" />
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-2xl font-bold">
                  $
                  {market?.price.toLocaleString("en-US", {
                    maximumFractionDigits: 2,
                  })}
                </div>
                <div
                  className={`text-sm font-medium ${
                    market && market.changePercent24h >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {market && market.changePercent24h >= 0 ? "+" : ""}
                  {market?.changePercent24h.toFixed(2)}% ($
                  {market?.change24h.toFixed(2)})
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>24h High:</span>
                  <span className="font-medium">
                    ${market?.high24h.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>24h Low:</span>
                  <span className="font-medium">
                    ${market?.low24h.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>24h Volume:</span>
                  <span className="font-medium">
                    {(market ? market.volume24h / 1000000 : 0).toFixed(1)}M
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full bg-transparent"
              >
                Trade
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
