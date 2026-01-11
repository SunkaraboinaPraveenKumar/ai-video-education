"use client";

import { useEffect, useState, use } from "react";
import { Header } from "@/components/Header";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Loader2, 
  AlertCircle, 
  Layout, 
  BarChart, 
  Sparkles
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";

interface Chapter {
  chapterId: string;
  chapterTitle: string;
  subContent: string[];
}

interface CourseData {
  courseId: string;
  courseName: string;
  courseDescription: string;
  level: string;
  type: string;
  courseLayout: {
    chapters: Chapter[];
  };
  slides: any[];
}

export default function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const { isLoaded } = useUser();
  
  console.log("CoursePage: courseId from params:", courseId);
  
  const [course, setCourse] = useState<CourseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingChapter, setGeneratingChapter] = useState<string | null>(null);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<boolean>(false);
  const [autoRefreshCount, setAutoRefreshCount] = useState(0);
  const MAX_AUTO_REFRESH = 30; // Stop after 5 minutes (30 * 10 seconds)

  const fetchCourse = async () => {
    try {
      console.log("Fetching course with courseId:", courseId);
      if (!courseId) {
        console.error("CourseId is undefined!");
        return; // Don't show error toast, just wait for courseId
      }
      
      const response = await axios.get(`/api/course?courseId=${courseId}`);
      setCourse(response.data);
      
      // Check if slides are still being generated (some chapters have no slides)
      const hasIncompleteChapters = response.data.courseLayout?.chapters?.some((chapter: Chapter) => {
        const chapterSlides = response.data.slides?.filter((slide: any) => slide.chapterId === chapter.chapterId);
        return !chapterSlides || chapterSlides.length === 0;
      });
      
      // Manage auto-refresh based on completion status
      if (hasIncompleteChapters && autoRefreshCount < MAX_AUTO_REFRESH) {
        if (!autoRefreshInterval) {
          console.log(`Some chapters are still being generated, starting auto-refresh...`);
          setAutoRefreshInterval(true);
        }
        setAutoRefreshCount(prev => prev + 1);
      } else {
        // All chapters are complete or max attempts reached, stop auto-refresh
        if (autoRefreshInterval) {
          console.log("Stopping auto-refresh");
          setAutoRefreshInterval(false);
          setAutoRefreshCount(0);
          
          if (autoRefreshCount >= MAX_AUTO_REFRESH) {
            toast.error("Auto-generation seems to be stuck. Try manual generation using the buttons.");
          }
        }
      }
      
    } catch (error) {
      console.error("Failed to fetch course:", error);
      toast.error("Failed to load course details");
      
      // Stop auto-refresh on error
      setAutoRefreshInterval(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoaded && courseId) {
      fetchCourse();
    }
  }, [courseId, isLoaded]);

  // Separate effect for auto-refresh
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (autoRefreshInterval) {
      interval = setInterval(() => {
        console.log(`Auto-refreshing... (${autoRefreshCount}/${MAX_AUTO_REFRESH})`);
        fetchCourse();
      }, 10000);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [autoRefreshInterval]);

  const handleTestTTS = async () => {
    if (!courseId) {
      toast.error("Course ID not available yet, please wait...");
      return;
    }
    
    console.log("Testing TTS with Fonada Labs...");
    const toastId = toast.loading("Regenerating audio for ALL slides...");
    
    try {
      const response = await axios.post("/api/test-tts", {
        text: "Hello, this is a test of the Fonada Labs text-to-speech system. If you can hear this, the audio generation is working correctly.",
        courseId: courseId // Pass courseId to update existing slides
      });
      
      console.log("TTS test successful:", response.data);
      toast.success(`TTS successful! Regenerated audio for ${response.data.updatedSlides} slides.`, { id: toastId });
      
      // Refresh course data to show updated audio URLs
      setTimeout(() => fetchCourse(), 1000);
    } catch (error: any) {
      console.error("TTS test failed:", error);
      const errorMessage = error.response?.data?.error || error.message || "TTS test failed";
      toast.error(errorMessage, { id: toastId });
    }
  };

  const handleSimpleAutoGeneration = async () => {
    if (!courseId) {
      toast.error("Course ID not available yet, please wait...");
      return;
    }
    
    console.log("Triggering SIMPLE auto-generation for course:", courseId);
    const toastId = toast.loading("Starting SIMPLE auto-generation (no TTS/storage)...");
    
    try {
      const response = await axios.post("/api/simple-auto-generate", {
        courseId,
      });
      
      console.log("Simple auto-generation completed:", response.data);
      toast.success("Simple auto-generation completed! Slides should appear now.", { id: toastId });
      
      // Reset auto-refresh counter and start monitoring
      setAutoRefreshCount(0);
      setTimeout(() => fetchCourse(), 2000); // Refresh after 2 seconds
    } catch (error: any) {
      console.error("Failed to trigger simple auto-generation:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.error || error.message || "Failed to trigger simple auto-generation";
      toast.error(errorMessage, { id: toastId });
    }
  };

  const handleTriggerAutoGeneration = async () => {
    if (!courseId) {
      toast.error("Course ID not available yet, please wait...");
      return;
    }
    
    console.log("Manually triggering auto-generation for course:", courseId);
    const toastId = toast.loading("Triggering auto-generation for all chapters...");
    
    try {
      const response = await axios.post("/api/trigger-auto-generation", {
        courseId,
      });
      
      console.log("Auto-generation triggered successfully:", response.data);
      toast.success("Auto-generation started! Check console for progress.", { id: toastId });
      
      // Reset auto-refresh counter and start monitoring
      setAutoRefreshCount(0);
      setTimeout(() => fetchCourse(), 2000); // Refresh after 2 seconds
    } catch (error: any) {
      console.error("Failed to trigger auto-generation:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.error || error.message || "Failed to trigger auto-generation";
      toast.error(errorMessage, { id: toastId });
    }
  };

  const handleSimpleGeneration = async (chapter: Chapter) => {
    console.log("Starting simple generation test for:", chapter);
    const toastId = toast.loading(`Simple Test: Generating ${chapter.chapterTitle}...`);
    
    try {
      const response = await axios.post("/api/simple-generate", {
        courseId,
        chapter,
      });
      
      console.log("Simple generation successful:", response.data);
      toast.success("Simple generation completed! Check console for details.", { id: toastId });
      fetchCourse(); // Refresh to see if slides were created
    } catch (error: any) {
      console.error("Simple generation failed:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.error || error.message || "Simple generation failed";
      toast.error(errorMessage, { id: toastId });
    }
  };

  const handleGenerateChapter = async (chapter: Chapter) => {
    setGeneratingChapter(chapter.chapterId);
    const toastId = toast.loading(`Generating content for: ${chapter.chapterTitle}...`);
    
    console.log("Starting chapter generation for:", {
      chapterId: chapter.chapterId,
      chapterTitle: chapter.chapterTitle,
      courseId
    });
    
    try {
      const response = await axios.post("/api/generate-video-content", {
        chapter,
        courseId,
      });
      
      console.log("Chapter generation successful:", response.data);
      toast.success("Chapter content generated!", { id: toastId });
      fetchCourse(); // Refresh to get new slides
    } catch (error: any) {
      console.error("Chapter generation failed:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.error || error.message || "Failed to generate content";
      toast.error(errorMessage, { id: toastId });
      
      // Show more detailed error in console for debugging
      if (error.response?.data?.details) {
        console.error("Error details:", error.response.data.details);
      }
    } finally {
      setGeneratingChapter(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-4">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold">Course not found</h1>
        <Button onClick={() => window.location.href = "/"} className="mt-4">Back to Home</Button>
      </div>
    );
  }

  const allSlides = [...(course.slides || [])]
    .sort((a, b) => {
      const chapterA = course.courseLayout.chapters.findIndex(c => c.chapterId === a.chapterId);
      const chapterB = course.courseLayout.chapters.findIndex(c => c.chapterId === b.chapterId);
      if (chapterA !== chapterB) return chapterA - chapterB;
      return a.slideIndex - b.slideIndex;
    })
    // Ensure unique slide IDs as a safety measure
    .map((slide, index) => ({
      ...slide,
      slideId: slide.slideId || `${slide.chapterId}_slide_${index + 1}`
    }));

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      <Header />
      
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Course Header */}
        <div className="mb-12 bg-gradient-to-br from-blue-900/20 to-purple-900/20 p-8 rounded-3xl border border-white/10 backdrop-blur-xl">
          <div className="flex flex-wrap gap-3 mb-6">
            <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-blue-500/20 px-3 py-1">
              <BarChart className="h-3 w-3 mr-1" />
              {course.level}
            </Badge>
            <Badge variant="secondary" className="bg-purple-500/10 text-purple-400 border-purple-500/20 px-3 py-1">
              <Layout className="h-3 w-3 mr-1" />
              {course.courseLayout.chapters.length} Chapters
            </Badge>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            {course.courseName}
          </h1>
          <p className="text-lg text-slate-400 max-w-3xl leading-relaxed">
            {course.courseDescription}
          </p>
        </div>

        {/* Course Layout - Updated to match design */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Video Player */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
              <div className="relative bg-slate-900 rounded-2xl overflow-hidden border border-white/10">
                <VideoPlayer slides={allSlides} />
              </div>
            </div>
            
            {/* Course Info */}
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-400" />
                About this course
              </h3>
              <p className="text-slate-400 leading-relaxed mb-4">
                This AI-generated course provides a comprehensive overview of {course.courseName}. 
                Watch the video above to go through all chapters sequentially, or explore individual 
                chapters in the sidebar.
              </p>
              
              {/* Debug: Show slides info */}
              {course.slides && course.slides.length > 0 && (
                <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <h4 className="text-sm font-semibold text-blue-400 mb-2">Debug: Slides Data</h4>
                  <p className="text-xs text-blue-300">
                    Found {course.slides.length} slides: {course.slides.map(s => s.slideId).join(', ')}
                  </p>
                  <p className="text-xs text-blue-300 mt-1">
                    Chapters with slides: {[...new Set(course.slides.map(s => s.chapterId))].join(', ')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Course Content */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <h2 className="text-lg font-bold mb-4 flex items-center justify-between">
                <span className="truncate">Course Content</span>
                <span className="text-xs font-normal text-slate-500 ml-2 flex-shrink-0">
                  {course.slides?.length || 0} slides
                </span>
              </h2>
              
              {/* Auto-generation trigger buttons */}
              <div className="mb-4 space-y-2">
                <Button 
                  onClick={handleTestTTS}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-xs"
                  size="sm"
                >
                  🎵 Test TTS
                </Button>
                <Button 
                  onClick={handleSimpleAutoGeneration}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-xs"
                  size="sm"
                >
                  🧪 Simple Generation
                </Button>
                <Button 
                  onClick={handleTriggerAutoGeneration}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-xs"
                  size="sm"
                >
                  🚀 Full Generation
                </Button>
              </div>
              
              {/* Chapter List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {course.courseLayout.chapters.map((chapter, idx) => {
                  const chapterSlides = course.slides?.filter(slide => slide.chapterId === chapter.chapterId) || [];
                  const isGenerated = chapterSlides.length > 0;
                  const isGenerating = generatingChapter === chapter.chapterId;
                  const isAutoGenerating = !isGenerated && !isGenerating;
                  
                  return (
                    <Card 
                      key={chapter.chapterId} 
                      className={`bg-white/5 border-white/10 overflow-hidden transition-all hover:bg-white/10 cursor-pointer ${
                        isGenerating ? 'ring-2 ring-blue-500/50' : 
                        isAutoGenerating ? 'ring-2 ring-yellow-500/50' : ''
                      }`}
                    >
                      <CardHeader className="p-3">
                        <div className="flex items-center gap-2">
                          <div className={`h-6 w-6 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                            isGenerated ? 'bg-emerald-500/20 text-emerald-400' : 
                            isAutoGenerating ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {isGenerated ? '✓' : isAutoGenerating ? '⏳' : idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-sm text-white line-clamp-1">
                              {chapter.chapterTitle}
                            </CardTitle>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                              {isGenerated ? `${chapterSlides.length} slides ready` :
                               isAutoGenerating ? 'Auto-generating...' :
                               `${chapter.subContent.length} sections`}
                            </p>
                          </div>
                        </div>
                        
                        {/* Chapter Actions */}
                        {!isGenerated && !isAutoGenerating && (
                          <div className="flex gap-1 mt-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-6 px-2 text-xs hover:bg-orange-500/20 hover:text-orange-400 flex-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSimpleGeneration(chapter);
                              }}
                              disabled={!!generatingChapter}
                            >
                              🧪 Test
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-6 px-2 text-xs hover:bg-blue-500/20 hover:text-blue-400 flex-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleGenerateChapter(chapter);
                              }}
                              disabled={!!generatingChapter}
                            >
                              {isGenerating ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Sparkles className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        )}
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
