"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Lesson {
  id: string;
  title: string;
  duration: number;
  content: string;
  videoUrl?: string;
}

interface CourseContentProps {
  course: {
    id: string;
    title: string;
    description: string;
    level: string;
    lessons: Lesson[];
  };
}

export function CourseContent({ course }: CourseContentProps) {
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const currentLesson = course.lessons[currentLessonIndex];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link
            href="/learn"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to courses
          </Link>
          <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
          <p className="text-muted-foreground">{course.description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Lessons</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {course.lessons.map((lesson, index) => (
                    <Button
                      key={lesson.id}
                      variant={
                        index === currentLessonIndex ? "secondary" : "ghost"
                      }
                      className="w-full justify-start"
                      onClick={() => setCurrentLessonIndex(index)}
                    >
                      {lesson.title}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>{currentLesson.title}</CardTitle>
                  <span className="text-sm text-muted-foreground">
                    {currentLesson.duration} min
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  <p>{currentLesson.content}</p>
                </div>
                <div className="mt-6 flex justify-between">
                  {currentLessonIndex > 0 && (
                    <Button
                      variant="outline"
                      onClick={() =>
                        setCurrentLessonIndex(currentLessonIndex - 1)
                      }
                    >
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      Previous
                    </Button>
                  )}
                  {currentLessonIndex < course.lessons.length - 1 ? (
                    <Button
                      className="ml-auto"
                      onClick={() =>
                        setCurrentLessonIndex(currentLessonIndex + 1)
                      }
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  ) : (
                    <Button asChild>
                      <Link href="/learn">Finish Course</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
