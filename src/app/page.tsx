"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Loader2, 
  Send, 
  PlayCircle, 
  Sparkles, 
  GraduationCap, 
  Layout, 
  Layers, 
  Clock,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Badge } from "@/components/ui/badge";
import moment from "moment";

const SUGGESTIONS = [
  "React Basics",
  "Python for Beginners",
  "HTML Fundamentals",
  "Tailwind CSS Mastery",
  "JavaScript Essentials",
  "Next.js Quick Start",
];

export default function Home() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [type, setType] = useState("Full Course");
  const [loading, setLoading] = useState(false);
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchMyCourses();
    } else if (isLoaded) {
      setLoadingCourses(false);
    }
  }, [isLoaded, isSignedIn]);

  const fetchMyCourses = async () => {
    try {
      const response = await axios.get("/api/courses");
      setMyCourses(response.data.courses || []);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleGenerate = async () => {
    if (!isSignedIn) {
      toast.error("Please sign in to generate a course");
      return;
    }

    if (!topic.trim()) {
      toast.error("Please enter a course topic");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Generating your course layout...");

    try {
      const response = await axios.post("/api/generate-course-layout", {
        userInput: topic,
        type,
      });

      toast.success("Course layout generated!", { id: toastId });
      router.push(`/course/${response.data.courseId}`);
    } catch (error: any) {
      console.error(error);
      const message = error.response?.data?.error || "Failed to generate course";
      toast.error(message, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <Header />
      
      <main className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Hero Section */}
          <div className="text-center mb-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-sm font-medium mb-6 animate-fade-in">
              <Sparkles className="h-4 w-4" />
              <span>AI-Powered Learning</span>
            </div>
            <h1 className="text-4xl sm:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
              Learn Smarter with <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                AI Video Courses
              </span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10">
              Turn any topic into a complete, professional educational course with AI-generated slides, 
              voiceovers, and interactive lessons in seconds.
            </p>

            {/* Input Section */}
            <div className="mx-auto max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-blue-500/10 border border-slate-200 dark:border-white/10 p-2 sm:p-4 z-10 relative">
              <div className="flex flex-col gap-4">
                <Textarea
                  placeholder="What do you want to learn today? (e.g. Advanced React Patterns, Introduction to Quantum Physics...)"
                  className="min-h-[120px] text-lg border-none focus-visible:ring-0 resize-none bg-transparent"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
                
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                  <div className="flex items-center gap-3 w-full sm:w-auto px-2">
                    <span className="text-sm font-medium text-slate-500">Course Type:</span>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger className="w-[180px] bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full Course">Full Course</SelectItem>
                        <SelectItem value="Quick Explainer Video">Quick Explainer Video</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button 
                    size="lg" 
                    className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25 transition-all active:scale-95"
                    onClick={handleGenerate}
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-5 w-5" />
                    )}
                    {loading ? "Generating..." : "Generate Course"}
                  </Button>
                </div>
              </div>
            </div>

            {/* Suggestion Chips */}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setTopic(s)}
                  className="px-4 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* My Courses Section */}
          {isSignedIn && (
            <div className="mt-32">
              <div className="flex items-center justify-between mb-10">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                    <Layout className="h-8 w-8 text-blue-500" />
                    My Courses
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 mt-2">Access your AI-generated learning library</p>
                </div>
                {myCourses.length > 0 && (
                  <Button variant="outline" onClick={() => router.push('/dashboard')}>View All</Button>
                )}
              </div>

              {loadingCourses ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-3xl" />
                  ))}
                </div>
              ) : myCourses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {myCourses.slice(0, 4).map((course) => (
                    <div 
                      key={course.courseId} 
                      className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
                      onClick={() => router.push(`/course/${course.courseId}`)}
                    >
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-none hover:bg-blue-500/10">
                            {course.courseLayout?.level || "Beginner"}
                          </Badge>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {moment(course.createdAt).fromNow()}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {course.courseName}
                        </h3>
                        <div className="flex items-center gap-4 mt-6 text-sm text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-1">
                            <Layers className="h-4 w-4" />
                            <span>{course.courseLayout?.chapters?.length || 0} Chapters</span>
                          </div>
                        </div>
                        <Button className="w-full mt-6 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 text-slate-900 dark:text-white border-none group/btn transition-all">
                          Watch Now
                          <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <div className="bg-blue-100 dark:bg-blue-900/30 h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <GraduationCap className="h-8 w-8 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">No courses yet</h3>
                  <p className="text-slate-500 dark:text-slate-400 mb-6">Start by entering a topic above to generate your first course!</p>
                  <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Get Started</Button>
                </div>
              )}
            </div>
          )}

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-40">
            {[
              { title: "AI Voiceovers", desc: "Realistic text-to-speech in 22+ languages", icon: PlayCircle },
              { title: "Animated Slides", desc: "Professionally designed HTML slides for every lesson", icon: Sparkles },
              { title: "Course Layouts", desc: "Structured chapters from beginner to advanced", icon: GraduationCap },
            ].map((f, i) => (
              <div key={i} className="p-8 rounded-3xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200 dark:border-white/10 text-center hover:bg-white dark:hover:bg-slate-900 transition-all shadow-sm hover:shadow-lg">
                <div className="mx-auto w-14 h-14 flex items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 mb-6 shadow-inner">
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{f.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
