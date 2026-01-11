import { BookOpen, Clock, Users, Star } from "lucide-react";
import Link from "next/link";

export default function CoursesPage() {
  // Mock data - replace with actual data from your database
  const availableCourses = [
    {
      id: 4,
      title: "Full Stack Web Development",
      description: "Learn to build complete web applications from frontend to backend",
      duration: "8 weeks",
      students: 1250,
      rating: 4.8,
      price: "$99",
      level: "Intermediate",
      thumbnail: "/placeholder-course.jpg"
    },
    {
      id: 5,
      title: "Machine Learning Basics",
      description: "Introduction to ML concepts and practical implementation",
      duration: "6 weeks",
      students: 890,
      rating: 4.7,
      price: "$129",
      level: "Beginner",
      thumbnail: "/placeholder-course.jpg"
    },
    {
      id: 6,
      title: "Mobile App Development",
      description: "Build native mobile apps for iOS and Android",
      duration: "10 weeks",
      students: 650,
      rating: 4.9,
      price: "$149",
      level: "Advanced",
      thumbnail: "/placeholder-course.jpg"
    },
    {
      id: 7,
      title: "Data Science Fundamentals",
      description: "Learn data analysis, visualization, and statistical methods",
      duration: "7 weeks",
      students: 1100,
      rating: 4.6,
      price: "$119",
      level: "Intermediate",
      thumbnail: "/placeholder-course.jpg"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Explore Courses
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Discover new skills and advance your career
          </p>
        </div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {availableCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <BookOpen className="h-12 w-12 text-white/80" />
                </div>
                <div className="absolute top-3 left-3">
                  <span className="bg-white/20 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
                    {course.level}
                  </span>
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2 line-clamp-2">
                  {course.title}
                </h3>
                
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                  {course.description}
                </p>

                <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{course.students}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      {course.rating}
                    </span>
                  </div>
                  <span className="text-lg font-bold text-slate-900 dark:text-white">
                    {course.price}
                  </span>
                </div>

                <Link
                  href={`/course/${course.id}`}
                  className="block w-full text-center bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-2 px-4 rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
                >
                  Enroll Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}