"use client"

import { BookOpen, ChevronRight, Search } from "lucide-react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface Course {
  id: string
  title: string
  description: string
  level: "beginner" | "intermediate" | "advanced"
  lessonCount: number
  duration: string
  icon: string
  progress: number
}

const courses: Course[] = [
  {
    id: "basics",
    title: "Options Basics",
    description: "Learn the fundamentals of options trading, including calls, puts, and basic strategies.",
    level: "beginner",
    lessonCount: 8,
    duration: "2-3 hours",
    icon: "📚",
    progress: 0,
  },
  {
    id: "strategies",
    title: "Trading Strategies",
    description: "Master fundamental and advanced options trading strategies for different market conditions.",
    level: "intermediate",
    lessonCount: 12,
    duration: "4-5 hours",
    icon: "📈",
    progress: 0,
  },
  {
    id: "greeks",
    title: "Greeks & Risk Management",
    description: "Understand Delta, Gamma, Theta, and Vega - essential metrics for options trading.",
    level: "intermediate",
    lessonCount: 10,
    duration: "3-4 hours",
    icon: "🎯",
    progress: 0,
  },
  {
    id: "advanced",
    title: "Advanced Derivatives",
    description: "Deep dive into complex strategies, exotic options, and advanced trading techniques.",
    level: "advanced",
    lessonCount: 15,
    duration: "6-8 hours",
    icon: "⚡",
    progress: 0,
  },
  {
    id: "blockchain",
    title: "Aptos & Web3 Trading",
    description: "Learn how to trade options on the Aptos blockchain and leverage decentralized markets.",
    level: "intermediate",
    lessonCount: 8,
    duration: "2-3 hours",
    icon: "🔗",
    progress: 0,
  },
  {
    id: "psychology",
    title: "Trading Psychology",
    description: "Master the mental and emotional aspects of successful options trading.",
    level: "beginner",
    lessonCount: 6,
    duration: "1-2 hours",
    icon: "🧠",
    progress: 0,
  },
]

const glossaryTerms = [
  {
    term: "Call Option",
    definition: "A right to buy an underlying asset at a specified price (strike price) on or before expiration.",
  },
  {
    term: "Put Option",
    definition: "A right to sell an underlying asset at a specified price (strike price) on or before expiration.",
  },
  {
    term: "Strike Price",
    definition:
      "The price at which the underlying asset can be bought (call) or sold (put) when the option is exercised.",
  },
  {
    term: "Premium",
    definition: "The price paid by the buyer to the seller to acquire the option contract.",
  },
  {
    term: "In-the-Money (ITM)",
    definition: "When a call option's strike is below the current price, or a put option's strike is above it.",
  },
  {
    term: "Out-of-the-Money (OTM)",
    definition: "When a call option's strike is above the current price, or a put option's strike is below it.",
  },
]

export default function LearnPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedLevel, setSelectedLevel] = useState<"all" | "beginner" | "intermediate" | "advanced">("all")

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLevel = selectedLevel === "all" || course.level === selectedLevel
    return matchesSearch && matchesLevel
  })

  const filteredGlossary = glossaryTerms.filter((item) => item.term.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold">Learning Hub</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Master options trading with our comprehensive courses, tutorials, and glossary.
        </p>
      </div>

      {/* Search and Filter */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search courses or glossary terms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {(["all", "beginner", "intermediate", "advanced"] as const).map((level) => (
                <Button
                  key={level}
                  variant={selectedLevel === level ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedLevel(level)}
                  className="capitalize"
                >
                  {level}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Courses Grid */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Courses</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <Link key={course.id} href={`/learn/${course.id}`}>
              <Card className="h-full cursor-pointer hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-3xl">{course.icon}</span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        course.level === "beginner"
                          ? "bg-green-500/10 text-green-700"
                          : course.level === "intermediate"
                            ? "bg-amber-500/10 text-amber-700"
                            : "bg-red-500/10 text-red-700"
                      }`}
                    >
                      {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                    </span>
                  </div>
                  <CardTitle>{course.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{course.description}</p>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{course.lessonCount} lessons</span>
                    <span>{course.duration}</span>
                  </div>
                  {course.progress > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Progress</span>
                        <span>{course.progress}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <Button variant="ghost" className="w-full justify-between">
                    {course.progress > 0 ? "Continue" : "Start"} <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Glossary */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Glossary</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {filteredGlossary.map((item, idx) => (
            <Card key={idx}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{item.term}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{item.definition}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
