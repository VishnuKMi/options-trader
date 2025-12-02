// src/app/learn/[courseId]/page.tsx
import { notFound } from "next/navigation";
import { CourseContent } from "./CourseContent";

interface Lesson {
  id: string;
  title: string;
  duration: number;
  content: string;
  videoUrl?: string;
}

interface CourseDetail {
  id: string;
  title: string;
  description: string;
  level: string;
  lessons: Lesson[];
}

const courseDetails: Record<string, CourseDetail> = {
  basics: {
    id: "basics",
    title: "Options Basics",
    description:
      "Learn the fundamentals of options trading, including calls, puts, and basic strategies.",
    level: "beginner",
    lessons: [
      {
        id: "1",
        title: "What are Options?",
        duration: 15,
        content:
          "Options are financial instruments that give the holder the right (but not the obligation) to buy or sell an underlying asset at a predetermined price within a specific time period. They are derivative securities, meaning their value is derived from the underlying asset.",
      },
      {
        id: "2",
        title: "Calls vs Puts",
        duration: 12,
        content:
          "A call option gives the buyer the right to buy the underlying asset at the strike price. A put option gives the buyer the right to sell the underlying asset at the strike price. Both have expiration dates and a premium paid upfront.",
      },
    ],
  },
  strategies: {
    id: "strategies",
    title: "Trading Strategies",
    description: "Master fundamental and advanced options trading strategies.",
    level: "intermediate",
    lessons: [
      {
        id: "1",
        title: "Long Call Strategy",
        duration: 18,
        content:
          "A long call is when you buy a call option expecting the price to rise. Your profit is unlimited, but your loss is limited to the premium paid.",
      },
      {
        id: "2",
        title: "Long Put Strategy",
        duration: 16,
        content:
          "A long put is when you buy a put option expecting the price to fall. Your profit is limited, but your loss is limited to the premium paid.",
      },
    ],
  },
};

export async function generateStaticParams() {
  return Object.keys(courseDetails).map((courseId) => ({
    courseId,
  }));
}

export const revalidate = 3600; // 1 hour

export default function CoursePage({
  params,
}: {
  params: { courseId: string };
}) {
  const course = courseDetails[params.courseId];

  if (!course) {
    notFound();
  }

  return <CourseContent course={course} />;
}
