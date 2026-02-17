import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
// Sidebar is now rendered in the root layout
import DashboardLayout from "@/components/DashboardLayout"
import Leaderboard from "@/components/Leaderboard"
import ProgressOverview from "@/components/ProgressOverview"
import DailyGoalForm from "@/components/DailyGoalForm"
import Link from "next/link"
import { BookOpen, Clock, AlertTriangle, Menu, Home } from "lucide-react"
import { useState } from "react"
import Sidebar from "@/components/Sidebar"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      practiceSessions: {
        take: 5,
        orderBy: { startedAt: "desc" },
      },
      testSchedules: {
        where: { status: "SCHEDULED" },
        take: 5,
        orderBy: { scheduledDate: "asc" },
      },
      homeworks: {
        where: { status: { in: ["ASSIGNED", "SUBMITTED"] } },
        take: 5,
        orderBy: { deadline: "asc" },
      },
      dailyGoals: {
        where: { date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
        take: 1,
      },
      penalties: {
        orderBy: { appliedAt: "desc" },
        take: 3,
      },
    },
  })

  if (!user) {
    redirect("/auth/signin")
  }

  const examTypes: string[] = JSON.parse(user.examTypes || "[]")
  const hasPenaltyRisk = user.testSchedules?.some(test => test.attempts >= (test.maxAttempts || 0) - 1 && !test.locked)

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="animate-fade-in">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome back, {user.name}!</h1>
          <p className="text-gray-600 mb-6">Continue your exam preparation journey.</p>

          {user.dailyGoals.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Progress</h2>
              {user.dailyGoals.map((goal) => {
                const progress = (goal.completedTests / goal.testsPerDay) * 100
                const timeLeft = new Date(goal.deadline).getTime() - new Date().getTime()
                const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)))
                const minutesLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60)))

                return (
                  <div key={goal.id} className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-700">Daily Goal: {goal.completedTests} / {goal.testsPerDay} tests completed</span>
                      <span className="text-sm text-gray-500">{hoursLeft}h {minutesLeft}m left</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-primary-600 h-2 rounded-full transition-all duration-300" style={{ width: `${Math.min(progress, 100)}%` }} />
                    </div>
                    {progress < 50 && (
                      <p className="text-sm text-red-600 font-medium">You're behind schedule! Complete more tests to avoid penalties.</p>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm border p-4">
              <h3 className="font-semibold">Card 1</h3>
              <p>Content here.</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border p-4">
              <h3 className="font-semibold">Card 2</h3>
              <p>Content here.</p>
            </div>
            {/* Add more cards */}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <Leaderboard />
            <ProgressOverview userId={user.id} />
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Tests</h2>
              {user.testSchedules.filter(test => new Date(test.scheduledDate).toDateString() === new Date().toDateString()).length === 0 ? (
                <p className="text-gray-500">No tests scheduled for today.</p>
              ) : (
                <div className="space-y-3">
                  {user.testSchedules.filter(test => new Date(test.scheduledDate).toDateString() === new Date().toDateString()).map((test) => (
                    <div key={test.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{test.examType} Test</p>
                        <p className="text-sm text-gray-500">{test.scheduledTime}</p>
                      </div>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">Scheduled</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Deadlines</h2>
              {user.homeworks.filter(hw => new Date(hw.deadline) > new Date()).length === 0 ? (
                <p className="text-gray-500">No upcoming deadlines.</p>
              ) : (
                <div className="space-y-3">
                  {user.homeworks.filter(hw => new Date(hw.deadline) > new Date()).slice(0, 3).map((hw) => {
                    const timeLeft = new Date(hw.deadline).getTime() - new Date().getTime()
                    const daysLeft = Math.floor(timeLeft / (1000 * 60 * 60 * 24))
                    const hoursLeft = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
                    return (
                      <div key={hw.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{hw.title}</p>
                          <p className="text-sm text-gray-500">{daysLeft > 0 ? `${daysLeft}d ${hoursLeft}h` : `${hoursLeft}h`} left</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded ${daysLeft < 1 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{hw.status}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {hasPenaltyRisk && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <p className="text-red-800 font-medium">Penalty Risk Alert</p>
              </div>
              <p className="text-red-700 text-sm mt-1">You have tests nearing the attempt limit. Failing the next attempt may result in a penalty.</p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Link href="/reading" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <BookOpen className="w-8 h-8 text-primary-600" />
                <h3 className="text-xl font-bold text-gray-900">Reading</h3>
              </div>
              <p className="text-gray-600 mb-4">Practice reading comprehension tests for IELTS and SAT.</p>
              <div className="text-primary-600 font-medium">Start Reading Practice →</div>
            </Link>
            <Link href="/listening" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <Clock className="w-8 h-8 text-primary-600" />
                <h3 className="text-xl font-bold text-gray-900">Listening</h3>
              </div>
              <p className="text-gray-600 mb-4">Practice listening comprehension tests for IELTS and SAT.</p>
              <div className="text-primary-600 font-medium">Start Listening Practice →</div>
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Goal</h2>
            {user.dailyGoals.length === 0 ? (
              <div className="space-y-4">
                <p className="text-gray-500">No daily goal set. Set one to stay accountable!</p>
                <DailyGoalForm />
              </div>
            ) : (
              <div className="space-y-3">
                {user.dailyGoals.map((goal) => (
                  <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-medium text-gray-900">{goal.testsPerDay} tests today</p>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${goal.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : goal.status === 'FAILED' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{goal.completedTests}/{goal.testsPerDay}</span>
                    </div>
                    <p className="text-sm text-gray-500">Deadline: {new Date(goal.deadline).toLocaleTimeString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
