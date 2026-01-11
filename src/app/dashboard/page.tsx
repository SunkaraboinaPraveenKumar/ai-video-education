"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { BookOpen, Clock, Trophy, Plus, Loader2, ArrowRight, Layers } from "lucide-react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import moment from "moment";

export default function DashboardPage() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/");
      return;
    }
    
    if (isLoaded && isSignedIn) {
      fetchCourses();
    }
  }, [isLoaded, isSignedIn, router]);

  const fetchCourses = async () => {
    try {
      const response = await axios.get("/api/courses");
      setCourses(response.data.courses || []);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      <Header />
      
      <div className="pt-20 px-4 sm:px-6 lg:px-8 py-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              My Courses
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Continue your learning journey
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {courses.length}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Total Courses
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <Trophy className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {courses.reduce((acc, course) => acc + (course.courseLayout?.chapters?.length || 0), 0)}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Total Chapters
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {courses.length > 0 ? moment(courses[0].createdAt).fromNow() : "N/A"}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Latest Course
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Course Grid */}
          {courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div
                  key={course.courseId}
                  className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow cursor-pointer group"
                  onClick={() => router.push(`/course/${course.courseId}`)}
                >
                  <div className="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 relative">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <BookOpen className="h-12 w-12 text-white/80" />
                    </div>
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-white/20 backdrop-blur-sm text-white border-none">
                        {course.courseLayout?.level || "Beginner"}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">
                      {course.courseName}
                    </h3>
                    
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                      {course.courseDescription}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 mb-4">
                      <div className="flex items-center gap-1">
                        <Layers className="h-4 w-4" />
                        <span>{course.courseLayout?.chapters?.length || 0} chapters</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{moment(course.createdAt).fromNow()}</span>
                      </div>
                    </div>

                    <Button className="w-full rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-700 dark:hover:bg-blue-600 text-slate-900 dark:text-white border-none group/btn transition-all">
                      Continue Learning
                      <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </div>
              ))}

              {/* Add New Course Card */}
              <div className="bg-white dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors cursor-pointer">
                <Link href="/" className="flex flex-col items-center justify-center h-full p-6 min-h-[300px]">
                  <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-full mb-4">
                    <Plus className="h-8 w-8 text-slate-600 dark:text-slate-400" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                    Create New Course
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
                    Generate a new AI-powered course on any topic
                  </p>
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
              <div className="bg-blue-100 dark:bg-blue-900/30 h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">No courses yet</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6">Start by creating your first AI-generated course!</p>
              <Button onClick={() => router.push("/")}>Create Your First Course</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}