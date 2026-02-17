import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import ProtectedRoute from "@/components/ProtectedRoute"
import Link from "next/link"
import { BookOpen, TrendingUp, Trophy, Mic, Calendar, Clock } from "lucide-react"

type ExamType = "ielts" | "sat" | "ap"

interface PageProps {
  params: { examType: ExamType }
}

const examTypesMap: Record<string, "IELTS" | "SAT" | "AP"> = {
  ielts: "IELTS",
  sat: "SAT",
  ap: "AP",
}

const examColors = {
  ielts: { primary: "bg-blue-100 text-blue-700", accent: "bg-blue-600" },
  sat: { primary: "bg-purple-100 text-purple-700", accent: "bg-purple-600" },
  ap: { primary: "bg-green-100 text-green-700", accent: "bg-green-600" },
}

export default async function ExamZonePage({ params }: PageProps) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  const examTypeUpper = examTypesMap[params.examType.toLowerCase()]

  if (!examTypeUpper) {
    redirect("/dashboard")
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  })

  if (!user) {
    redirect("/auth/signin")
  }

  const userExamTypes: string[] = JSON.parse(user.examTypes || "[]")
  
  if (!userExamTypes.includes(examTypeUpper)) {
    return (
      <ProtectedRoute examType={examTypeUpper}>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <p className="text-yellow-800">
            You need to add {examTypeUpper} to your profile to access this zone.
          </p>
          <Link href="/dashboard/profile" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
            Update Profile →
          </Link>
        </div>
      </ProtectedRoute>
    )
  }

  const practiceSessions = await prisma.practiceSession.findMany({
    where: {
      userId: session.user.id,
      examType: examTypeUpper,
    },
    take: 5,
    orderBy: { startedAt: "desc" },
  })

  const totalQuestions = await prisma.question.count({
    where: { examType: examTypeUpper },
  })

  const avgAccuracy = practiceSessions.length > 0
    ? practiceSessions.reduce((sum, s) => sum + s.accuracy, 0) / practiceSessions.length
    : 0

  const focusTime = await prisma.focusTime.findMany({
    where: {
      userId: session.user.id,
      examType: examTypeUpper,
    },
    take: 7,
    orderBy: { date: "desc" },
  })

  const totalFocusMinutes = focusTime.reduce((sum, f) => sum + f.minutes, 0)

  const colors = examColors[params.examType.toLowerCase() as keyof typeof examColors] || examColors.ielts

  // Get personal scores for IELTS
  const personalScores = examTypeUpper === "IELTS" && user ? {
    overall: user.ieltsOverall,
    reading: user.ieltsReading,
    listening: user.ieltsListening,
    writing: user.ieltsWriting,
    speaking: user.ieltsSpeaking,
  } : null

  return (
    <ProtectedRoute examType={examTypeUpper}>
      <div className="animate-fade-in">
        <div className={`inline-block ${colors.primary} px-4 py-2 rounded-lg font-semibold mb-4`}>
          {examTypeUpper} Zone
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {examTypeUpper} Exam Preparation
        </h1>
        <p className="text-gray-600 mb-8">
          Practice, track progress, and compete with peers preparing for {examTypeUpper}.
        </p>

        {params.examType.toLowerCase() === "ielts" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Link href={`/exam/${params.examType}/reading`} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all group">
              <h4 className="text-lg font-semibold mb-2">Reading</h4>
              <p className="text-sm text-gray-500">Practice Cambridge reading tests and passages.</p>
            </Link>

            <Link href={`/exam/${params.examType}/listening`} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all group">
              <h4 className="text-lg font-semibold mb-2">Listening</h4>
              <p className="text-sm text-gray-500">Try listening sections with audio and transcripts.</p>
            </Link>

            <Link href={`/exam/${params.examType}/speaking`} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all group">
              <h4 className="text-lg font-semibold mb-2">Speaking</h4>
              <p className="text-sm text-gray-500">Schedule or practice speaking tasks.</p>
            </Link>

            <Link href={`/exam/${params.examType}/writing`} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all group">
              <h4 className="text-lg font-semibold mb-2">Writing</h4>
              <p className="text-sm text-gray-500">Practice essays and task 1/2 prompts.</p>
            </Link>
          </div>
        )}

        {personalScores && personalScores.overall && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Personal Scores</h2>
            <div className="grid grid-cols-5 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Overall</p>
                <p className="text-3xl font-bold text-primary-600">{personalScores.overall}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Reading</p>
                <p className="text-3xl font-bold text-primary-600">{personalScores.reading}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Listening</p>
                <p className="text-3xl font-bold text-primary-600">{personalScores.listening}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Writing</p>
                <p className="text-3xl font-bold text-primary-600">{personalScores.writing}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Speaking</p>
                <p className="text-3xl font-bold text-primary-600">{personalScores.speaking}</p>
              </div>
            </div>
            <Link href="/dashboard/profile" className="text-primary-600 hover:text-primary-700 mt-4 inline-block text-sm">
              Update Scores →
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-700">Total Questions</h3>
              <BookOpen className="w-6 h-6 text-primary-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalQuestions}</p>
            <p className="text-sm text-gray-500 mt-1">Available to practice</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-700">Average Accuracy</h3>
              <TrendingUp className="w-6 h-6 text-primary-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {avgAccuracy > 0 ? avgAccuracy.toFixed(1) : "0"}%
            </p>
            <p className="text-sm text-gray-500 mt-1">From recent sessions</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-700">Focus Time</h3>
              <Clock className="w-6 h-6 text-primary-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {Math.floor(totalFocusMinutes / 60)}h {totalFocusMinutes % 60}m
            </p>
            <p className="text-sm text-gray-500 mt-1">This week</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            href={`/exam/${params.examType}/practice`}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:scale-105 group"
          >
            <BookOpen className="w-10 h-10 text-primary-600 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Practice</h3>
            <p className="text-gray-600 mb-4">
              Start practicing with real exam-style questions
            </p>
            <div className="text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
              Start Practice →
            </div>
          </Link>

          <Link
            href={`/exam/${params.examType}/progress`}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:scale-105 group"
          >
            <TrendingUp className="w-10 h-10 text-primary-600 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Progress</h3>
            <p className="text-gray-600 mb-4">
              View detailed analytics and track improvements
            </p>
            <div className="text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
              View Progress →
            </div>
          </Link>

          <Link
            href={`/exam/${params.examType}/leaderboard`}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:scale-105 group"
          >
            <Trophy className="w-10 h-10 text-primary-600 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Leaderboard</h3>
            <p className="text-gray-600 mb-4">
              Compare with peers taking {examTypeUpper}
            </p>
            <div className="text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
              View Rankings →
            </div>
          </Link>

          {params.examType.toLowerCase() === "ielts" && (
            <Link
              href={`/exam/${params.examType}/speaking`}
              className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:scale-105 group"
            >
              <Mic className="w-10 h-10 text-primary-600 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Speaking</h3>
              <p className="text-gray-600 mb-4">
                Practice IELTS speaking with live sessions
              </p>
              <div className="text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
                Start Session →
              </div>
            </Link>
          )}

          <Link
            href={`/exam/${params.examType}/schedule`}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:scale-105 group"
          >
            <Calendar className="w-10 h-10 text-primary-600 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Schedule Test</h3>
            <p className="text-gray-600 mb-4">
              Plan your test and commit to accountability
            </p>
            <div className="text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
              Schedule Now →
            </div>
          </Link>

          <Link
            href={`/exam/${params.examType}/focus-time`}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:scale-105 group"
          >
            <Clock className="w-10 h-10 text-primary-600 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Focus Time</h3>
            <p className="text-gray-600 mb-4">
              Track your focused study time with Athlio
            </p>
            <div className="text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
              View Stats →
            </div>
          </Link>
        </div>

        {practiceSessions.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Practice Sessions</h2>
            <div className="space-y-3">
              {practiceSessions.map((session) => (
                <div
                  key={session.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">
                        {session.category || "Mixed Practice"} - {new Date(session.startedAt).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {session.totalQuestions} questions • {session.timeSpent ? `${Math.floor(session.timeSpent / 60)}m` : "N/A"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary-600">
                        {session.accuracy.toFixed(1)}%
                      </p>
                      <p className="text-sm text-gray-500">
                        {session.correctAnswers}/{session.totalQuestions}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}
