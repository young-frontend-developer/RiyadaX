import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import ProtectedRoute from "@/components/ProtectedRoute"
import ProgressCharts from "@/components/ProgressCharts"

type ExamType = "ielts" | "sat" | "ap"

interface PageProps {
  params: { examType: ExamType }
}

const examTypesMap: Record<string, "IELTS" | "SAT" | "AP"> = {
  ielts: "IELTS",
  sat: "SAT",
  ap: "AP",
}

export default async function ProgressPage({ params }: PageProps) {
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
    redirect("/dashboard")
  }

  const practiceSessions = await prisma.practiceSession.findMany({
    where: {
      userId: session.user.id,
      examType: examTypeUpper,
    },
    orderBy: { startedAt: "desc" },
    take: 30,
  })

  const categoryStats = await prisma.practiceSession.groupBy({
    by: ["category"],
    where: {
      userId: session.user.id,
      examType: examTypeUpper,
    },
    _avg: {
      accuracy: true,
      correctAnswers: true,
    },
    _count: {
      id: true,
    },
  })

  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  const weeklySessions = practiceSessions.filter(
    (s) => new Date(s.startedAt) >= sevenDaysAgo
  )
  const monthlySessions = practiceSessions.filter(
    (s) => new Date(s.startedAt) >= thirtyDaysAgo
  )

  const weeklyAvg = weeklySessions.length > 0
    ? weeklySessions.reduce((sum, s) => sum + s.accuracy, 0) / weeklySessions.length
    : 0

  const monthlyAvg = monthlySessions.length > 0
    ? monthlySessions.reduce((sum, s) => sum + s.accuracy, 0) / monthlySessions.length
    : 0

  const totalAccuracy = practiceSessions.length > 0
    ? practiceSessions.reduce((sum, s) => sum + s.accuracy, 0) / practiceSessions.length
    : 0

  const totalQuestions = practiceSessions.reduce((sum, s) => sum + s.totalQuestions, 0)
  const totalCorrect = practiceSessions.reduce((sum, s) => sum + s.correctAnswers, 0)

  return (
    <ProtectedRoute examType={examTypeUpper}>
      <div className="animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{examTypeUpper} Progress</h1>
        <p className="text-gray-600 mb-8">
          Track your improvements and identify areas for growth.
        </p>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Overall Accuracy</h3>
            <p className="text-3xl font-bold text-gray-900">{totalAccuracy.toFixed(1)}%</p>
            <p className="text-sm text-gray-500 mt-1">All time</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Weekly Average</h3>
            <p className="text-3xl font-bold text-gray-900">{weeklyAvg.toFixed(1)}%</p>
            <p className="text-sm text-gray-500 mt-1">Last 7 days</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Monthly Average</h3>
            <p className="text-3xl font-bold text-gray-900">{monthlyAvg.toFixed(1)}%</p>
            <p className="text-sm text-gray-500 mt-1">Last 30 days</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Total Questions</h3>
            <p className="text-3xl font-bold text-gray-900">{totalQuestions}</p>
            <p className="text-sm text-gray-500 mt-1">{totalCorrect} correct</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Progress Over Time</h2>
          <ProgressCharts sessions={practiceSessions} />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Category Performance</h2>
            {categoryStats.length === 0 ? (
              <p className="text-gray-500">No category data available yet.</p>
            ) : (
              <div className="space-y-4">
                {categoryStats.map((stat) => (
                  <div key={stat.category || "Mixed"} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-900">{stat.category || "Mixed"}</h3>
                      <span className="text-sm font-medium text-primary-600">
                        {stat._avg.accuracy?.toFixed(1) || 0}%
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{stat._count.id} sessions</span>
                      <span>
                        Avg: {stat._avg.correctAnswers?.toFixed(1) || 0} correct
                      </span>
                    </div>
                    <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${stat._avg.accuracy || 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Sessions</h2>
            {practiceSessions.length === 0 ? (
              <p className="text-gray-500">No practice sessions yet. Start practicing!</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {practiceSessions.slice(0, 10).map((session) => (
                  <div
                    key={session.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">
                          {session.category || "Mixed Practice"}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(session.startedAt).toLocaleDateString()}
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
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
