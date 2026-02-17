"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Input } from "./Input"
import Button from "./Button"

interface ProfileFormProps {
  user: {
    id: string
    name: string
    email: string
    examTypes: string
    ieltsOverall?: number | null
    ieltsReading?: number | null
    ieltsListening?: number | null
    ieltsWriting?: number | null
    ieltsSpeaking?: number | null
  }
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [examTypes, setExamTypes] = useState<string[]>(JSON.parse(user.examTypes || "[]"))
  const [ieltsScores, setIeltsScores] = useState({
    overall: user.ieltsOverall?.toString() || "",
    reading: user.ieltsReading?.toString() || "",
    listening: user.ieltsListening?.toString() || "",
    writing: user.ieltsWriting?.toString() || "",
    speaking: user.ieltsSpeaking?.toString() || "",
  })

  const toggleExamType = (type: string) => {
    setExamTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)
    setLoading(true)

    if (examTypes.length === 0) {
      setError("Please select at least one exam type")
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/profile/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examTypes,
          ieltsOverall: ieltsScores.overall ? parseFloat(ieltsScores.overall) : null,
          ieltsReading: ieltsScores.reading ? parseFloat(ieltsScores.reading) : null,
          ieltsListening: ieltsScores.listening ? parseFloat(ieltsScores.listening) : null,
          ieltsWriting: ieltsScores.writing ? parseFloat(ieltsScores.writing) : null,
          ieltsSpeaking: ieltsScores.speaking ? parseFloat(ieltsScores.speaking) : null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to update profile")
        return
      }

      setSuccess(true)
      setTimeout(() => {
        router.refresh()
      }, 1500)
    } catch (err) {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 space-y-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Update Profile</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          Profile updated successfully!
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Exam Types *
        </label>
        <div className="grid grid-cols-3 gap-3">
          {["IELTS", "SAT", "AP"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => toggleExamType(type)}
              className={`px-4 py-3 rounded-lg border-2 font-medium transition-all ${
                examTypes.includes(type)
                  ? "border-primary-600 bg-primary-50 text-primary-700"
                  : "border-gray-300 text-gray-700 hover:border-primary-400"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {examTypes.includes("IELTS") && (
        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">IELTS Scores</h3>
          <div className="grid md:grid-cols-5 gap-4">
            <Input
              label="Overall"
              type="number"
              step="0.5"
              min="0"
              max="9"
              value={ieltsScores.overall}
              onChange={(e) => setIeltsScores({ ...ieltsScores, overall: e.target.value })}
              placeholder="8.0"
              disabled={loading}
            />
            <Input
              label="Reading"
              type="number"
              step="0.5"
              min="0"
              max="9"
              value={ieltsScores.reading}
              onChange={(e) => setIeltsScores({ ...ieltsScores, reading: e.target.value })}
              placeholder="8.5"
              disabled={loading}
            />
            <Input
              label="Listening"
              type="number"
              step="0.5"
              min="0"
              max="9"
              value={ieltsScores.listening}
              onChange={(e) => setIeltsScores({ ...ieltsScores, listening: e.target.value })}
              placeholder="9.0"
              disabled={loading}
            />
            <Input
              label="Writing"
              type="number"
              step="0.5"
              min="0"
              max="9"
              value={ieltsScores.writing}
              onChange={(e) => setIeltsScores({ ...ieltsScores, writing: e.target.value })}
              placeholder="7.5"
              disabled={loading}
            />
            <Input
              label="Speaking"
              type="number"
              step="0.5"
              min="0"
              max="9"
              value={ieltsScores.speaking}
              onChange={(e) => setIeltsScores({ ...ieltsScores, speaking: e.target.value })}
              placeholder="7.0"
              disabled={loading}
            />
          </div>
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={loading}
      >
        {loading ? "Updating..." : "Update Profile"}
      </Button>
    </form>
  )
}
