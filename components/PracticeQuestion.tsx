"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Button from "./Button"
import { CheckCircle2, XCircle, Clock } from "lucide-react"
import { formatTime } from "@/lib/utils"

interface PracticeQuestionProps {
  questions: any[]
  examType: "IELTS" | "SAT" | "AP"
  userId: string
}

export default function PracticeQuestion({ questions, examType, userId }: PracticeQuestionProps) {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState("")
  const [shortAnswer, setShortAnswer] = useState("")
  const [showResult, setShowResult] = useState(false)
  const [answers, setAnswers] = useState<Record<number, { answer: string; isCorrect: boolean; timeSpent: number }>>({})
  const [startTime, setStartTime] = useState(Date.now())
  const [timer, setTimer] = useState(0)

  const currentQuestion = questions[currentIndex]
  const options = currentQuestion?.options || []

  useEffect(() => {
    if (currentQuestion) {
      setStartTime(Date.now())
      setTimer(0)
      setSelectedAnswer("")
      setShortAnswer("")
      setShowResult(false)
      
      const interval = setInterval(() => {
        setTimer((prev) => prev + 1)
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [currentIndex, currentQuestion])

  if (!currentQuestion) {
    return null
  }

  const handleAnswer = async () => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000)
    const isCorrect =
      currentQuestion.questionType === "MULTIPLE_CHOICE"
        ? selectedAnswer === currentQuestion.correctAnswer
        : shortAnswer.toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim()

    setAnswers({
      ...answers,
      [currentIndex]: {
        answer: currentQuestion.questionType === "MULTIPLE_CHOICE" ? selectedAnswer : shortAnswer,
        isCorrect,
        timeSpent,
      },
    })

    setShowResult(true)
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      handleFinish()
    }
  }

  const handleFinish = async () => {
    const totalQuestions = questions.length
    const correctAnswers = Object.values(answers).filter((a) => a.isCorrect).length
    const totalTimeSpent = Object.values(answers).reduce((sum, a) => sum + a.timeSpent, 0)
    const accuracy = (correctAnswers / totalQuestions) * 100

    try {
      const response = await fetch("/api/practice/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examType,
          category: questions[0]?.category || null,
          totalQuestions,
          correctAnswers,
          totalScore: correctAnswers,
          accuracy,
          timeSpent: totalTimeSpent,
          questions: questions.map((q, idx) => ({
            questionId: q.id,
            userAnswer: answers[idx]?.answer || "",
            isCorrect: answers[idx]?.isCorrect || false,
            timeSpent: answers[idx]?.timeSpent || 0,
          })),
        }),
      })

      if (response.ok) {
        router.push(`/exam/${examType.toLowerCase()}/progress`)
      }
    } catch (error) {
      console.error("Error submitting practice session:", error)
    }
  }

  const progress = ((currentIndex + 1) / questions.length) * 100

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-5 h-5" />
            <span>{formatTime(timer)}</span>
          </div>
          <div className="text-sm text-gray-600">
            Question {currentIndex + 1} of {questions.length}
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-lg text-sm font-medium">
              {currentQuestion.category}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
              {currentQuestion.difficulty}
            </span>
            {currentQuestion.timeLimit && (
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium">
                {currentQuestion.timeLimit}s limit
              </span>
            )}
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            {currentQuestion.questionText}
          </h2>

          {currentQuestion.questionType === "MULTIPLE_CHOICE" ? (
            <div className="space-y-3">
              {options.map((option: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => !showResult && setSelectedAnswer(String(idx))}
                  disabled={showResult}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    showResult
                      ? idx === Number(currentQuestion.correctAnswer)
                        ? "border-green-500 bg-green-50"
                        : selectedAnswer === String(idx) && idx !== Number(currentQuestion.correctAnswer)
                        ? "border-red-500 bg-red-50"
                        : "border-gray-200"
                      : selectedAnswer === String(idx)
                      ? "border-primary-600 bg-primary-50"
                      : "border-gray-200 hover:border-primary-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedAnswer === String(idx)
                          ? "border-primary-600 bg-primary-600"
                          : "border-gray-300"
                      }`}
                    >
                      {selectedAnswer === String(idx) && showResult && (
                        idx === Number(currentQuestion.correctAnswer) ? (
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        ) : (
                          <XCircle className="w-4 h-4 text-white" />
                        )
                      )}
                    </div>
                    <span className="font-medium text-gray-900">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <textarea
              value={shortAnswer}
              onChange={(e) => !showResult && setShortAnswer(e.target.value)}
              disabled={showResult}
              placeholder="Type your answer here..."
              className="w-full p-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-32 resize-none"
            />
          )}

          {showResult && (
            <div className="mt-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
              <div className="flex items-start gap-3">
                {answers[currentIndex]?.isCorrect ? (
                  <CheckCircle2 className="w-6 h-6 text-green-600 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className={`font-semibold mb-2 ${answers[currentIndex]?.isCorrect ? "text-green-800" : "text-red-800"}`}>
                    {answers[currentIndex]?.isCorrect ? "Correct!" : "Incorrect"}
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>Correct Answer:</strong> {currentQuestion.correctAnswer}
                  </p>
                  {currentQuestion.explanation && (
                    <p className="text-gray-600">{currentQuestion.explanation}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4">
          {!showResult ? (
            <Button
              onClick={handleAnswer}
              disabled={!selectedAnswer && !shortAnswer.trim()}
              variant="primary"
              size="lg"
              className="flex-1"
            >
              Submit Answer
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              variant="primary"
              size="lg"
              className="flex-1"
            >
              {currentIndex < questions.length - 1 ? "Next Question" : "Finish Practice"}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
