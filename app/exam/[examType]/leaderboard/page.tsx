import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import ProtectedRoute from "@/components/ProtectedRoute"
import { Trophy, Medal, Award } from "lucide-react"

type ExamType = "ielts" | "sat" | "ap"

interface PageProps {
  params: { examType: ExamType }
}

const examTypesMap: Record<string, "IELTS" | "SAT" | "AP"> = {
  ielts: "IELTS",
  sat: "SAT",
  ap: "AP",
}

export default async function LeaderboardPage({ params }: PageProps) {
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

  const allUsers = await prisma.user.findMany({
    where: {
      examTypes: { contains: examTypeUpper },
    },
    include: {
      practiceSessions: {
        where: { examType: examTypeUpper },
      },
      focusTime: {
        where: { examType: examTypeUpper },
      },
    },
  })

  const leaderboard = allUsers
    .map((u) => {
      const sessions = u.practiceSessions
      const avgAccuracy = sessions.length > 0
        ? sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length
        : 0
      
      const totalQuestions = sessions.reduce((sum, s) => sum + s.totalQuestions, 0)
      
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      const recentFocusTime = u.focusTime.filter(
        (f) => new Date(f.date) >= sevenDaysAgo
      )
      const totalFocusMinutes = recentFocusTime.reduce((sum, f) => sum + f.minutes, 0)

      const sortedFocusTime = u.focusTime.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      let streak = 0
      if (sortedFocusTime.length > 0) {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        let checkDate = new Date(today)
        
        for (const ft of sortedFocusTime) {
          const ftDate = new Date(ft.date)
          ftDate.setHours(0, 0, 0, 0)
          if (ftDate.getTime() === checkDate.getTime()) {
            streak++
            checkDate.setDate(checkDate.getDate() - 1)
          } else if (ftDate < checkDate) {
            break
          }
        }
      }

      const consistency = sessions.length * 5
      const focusScore = Math.min(totalFocusMinutes, 420) / 420 * 100
      const combinedScore = avgAccuracy * 0.6 + Math.min(consistency, 100) * 0.2 + focusScore * 0.2

      return {
        id: u.id,
        name: u.name,
        avgAccuracy,
        totalSessions: sessions.length,
        totalFocusMinutes,
        streak,
        combinedScore,
      }
    })
    .filter((entry) => entry.totalSessions > 0)
    .sort((a, b) => b.combinedScore - a.combinedScore)
    .slice(0, 50)

  const userRank = leaderboard.findIndex((entry) => entry.id === session.user.id) + 1

  return (
    <ProtectedRoute examType={examTypeUpper}>
      <div className="animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{examTypeUpper} Leaderboard</h1>
        <p className="text-gray-600 mb-8">
          Compare your progress with other {examTypeUpper} students.
        </p>

        {userRank > 0 && (
          <div className="bg-primary-50 border-2 border-primary-200 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-primary-700 mb-1">Your Ranking</p>
                <p className="text-2xl font-bold text-primary-900">
                  #{userRank} of {leaderboard.length}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-primary-700 mb-1">Your Score</p>
                <p className="text-2xl font-bold text-primary-900">
                  {leaderboard[userRank - 1]?.combinedScore.toFixed(1)}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Accuracy</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Sessions</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Focus Time</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Streak</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      No leaderboard data yet.
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((entry, index) => {
                    const isCurrentUser = entry.id === session.user.id
                    const medalIcon =
                      index === 0 ? <Trophy className="w-5 h-5 text-yellow-500" /> :
                      index === 1 ? <Medal className="w-5 h-5 text-gray-400" /> :
                      index === 2 ? <Award className="w-5 h-5 text-orange-500" /> : null

                    return (
                      <tr
                        key={entry.id}
                        className={`hover:bg-gray-50 transition-colors ${isCurrentUser ? "bg-primary-50 font-medium" : ""}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {medalIcon}
                            <span className={index < 3 ? "font-bold" : ""}>
                              #{index + 1}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {entry.name}{isCurrentUser && " (You)"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {entry.avgAccuracy.toFixed(1)}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {entry.totalSessions}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {Math.floor(entry.totalFocusMinutes / 60)}h {entry.totalFocusMinutes % 60}m
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-lg text-sm font-medium">
                            {entry.streak} days
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`font-semibold ${index < 3 ? "text-primary-600" : "text-gray-900"}`}>
                            {entry.combinedScore.toFixed(1)}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
