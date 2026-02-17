"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import PracticeQuestion from "@/components/PracticeQuestion"

export default function PracticePage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const [questions, setQuestions] = useState<any[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: "",
    difficulty: "",
  })

  const examType = (params.examType as string).toUpperCase()

  useEffect(() => {
    if (!session) {
      router.push("/auth/signin")
      return
    }

    fetchQuestions()
    fetchCategories()
  }, [session, filters])

  const fetchQuestions = async () => {
    try {
      const queryParams = new URLSearchParams()
      if (filters.category) queryParams.append("category", filters.category)
      if (filters.difficulty) queryParams.append("difficulty", filters.difficulty)

      const response = await fetch(`/api/questions?examType=${examType}&${queryParams.toString()}`)
      const data = await response.json()
      if (response.ok) {
        setQuestions(data.map((q: any) => ({
          ...q,
          options: q.options ? JSON.parse(q.options) : [],
        })))
      }
    } catch (error) {
      console.error("Error fetching questions:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch(`/api/questions/categories?examType=${examType}`)
      const data = await response.json()
      if (response.ok) {
        setCategories(data)
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading questions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Practice {examType}</h1>
      <p className="text-gray-600 mb-6">
        Practice with real exam-style questions and get instant feedback.
      </p>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
        <div className="flex gap-4 flex-wrap">
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <p className="text-yellow-800">
            No questions available for the selected filters. Try different filters or check back later.
          </p>
        </div>
      ) : session ? (
        <PracticeQuestion
          questions={questions.slice(0, 10)}
          examType={examType as "IELTS" | "SAT" | "AP"}
          userId={session.user.id}
        />
      ) : null}
    </div>
  )
}
