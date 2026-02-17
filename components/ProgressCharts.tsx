"use client"

"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { format } from "date-fns"

interface ProgressChartsProps {
  practiceSessions?: Array<{
    id: string
    startedAt: Date | string
    accuracy: number
    correctAnswers: number
    totalQuestions: number
  }>
  dailyGoals?: Array<{
    date: Date | string
    completedTests: number
    testsPerDay: number
    status: string
  }>
  focusTime?: Array<{
    date: Date | string
    minutes: number
  }>
  sessions?: Array<{
    id: string
    startedAt: Date | string
    accuracy: number
    correctAnswers: number
    totalQuestions: number
  }>
}

export default function ProgressCharts({ practiceSessions, dailyGoals, focusTime, sessions }: ProgressChartsProps) {
  const sessionsData = practiceSessions || sessions || []

  const accuracyData = sessionsData
    .slice(0, 30)
    .reverse()
    .map((session, index) => ({
      name: format(new Date(session.startedAt), "MMM dd"),
      accuracy: Number(session.accuracy.toFixed(1)),
      correct: session.correctAnswers,
      total: session.totalQuestions,
    }))

  const goalData = (dailyGoals || [])
    .slice(0, 30)
    .reverse()
    .map((goal) => {
      let target = goal.testsPerDay || 0
      try {
        if ((goal as any).categories) {
          const cats = typeof (goal as any).categories === 'string' ? JSON.parse((goal as any).categories) : (goal as any).categories
          target = cats.reduce((s: number, c: any) => s + (c.tests || 0), 0)
        }
      } catch (e) {
        // ignore parse errors
      }

      return {
        name: format(new Date(goal.date), "MMM dd"),
        completed: goal.completedTests,
        target,
        status: goal.status === "COMPLETED" ? 1 : 0,
      }
    })

  const focusData = (focusTime || [])
    .slice(0, 30)
    .reverse()
    .map((ft) => ({
      name: format(new Date(ft.date), "MMM dd"),
      minutes: ft.minutes,
    }))

  return (
    <div className="space-y-8">
      {/* Accuracy Trend */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Accuracy Trend</h3>
        {accuracyData.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-500">
            No practice data available yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={accuracyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="accuracy"
                stroke="#0ea5e9"
                strokeWidth={2}
                name="Accuracy %"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Daily Goal Completion */}
      {goalData.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Goal Completion</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={goalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="completed"
                stroke="#10b981"
                strokeWidth={2}
                name="Tests Completed"
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="target"
                stroke="#f59e0b"
                strokeWidth={2}
                name="Target Tests"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Focus Time Trend */}
      {focusData.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Focus Time Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={focusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="minutes"
                stroke="#8b5cf6"
                strokeWidth={2}
                name="Minutes Focused"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
