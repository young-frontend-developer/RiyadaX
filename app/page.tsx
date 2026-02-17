import Link from "next/link"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50">
      <nav className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-primary-700">RiyadaX</h1>
          <div className="flex gap-4">
            <Link
              href="/auth/signin"
              className="px-4 py-2 text-primary-700 hover:text-primary-800 font-medium transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto animate-fade-in">
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Master Your Exams
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Practice real exam-style questions for IELTS, SAT, and AP. Track your
            progress, compete with peers, and achieve your goals with accountability.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/auth/signup"
              className="px-8 py-4 bg-primary-600 text-white rounded-lg text-lg font-semibold hover:bg-primary-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Start Practicing
            </Link>
            <Link
              href="/auth/signin"
              className="px-8 py-4 bg-white text-primary-700 rounded-lg text-lg font-semibold border-2 border-primary-600 hover:bg-primary-50 transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white p-8 rounded-xl shadow-lg animate-slide-up">
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-2xl font-bold mb-4 text-gray-900">
              Real Practice Tests
            </h3>
            <p className="text-gray-600">
              Access thousands of exam-style questions with instant feedback and
              detailed explanations.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-2xl font-bold mb-4 text-gray-900">
              Track Progress
            </h3>
            <p className="text-gray-600">
              Monitor your improvements with detailed analytics, charts, and
              performance insights.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="text-2xl font-bold mb-4 text-gray-900">
              Compete & Improve
            </h3>
            <p className="text-gray-600">
              Compare your progress with peers taking the same exam and stay
              motivated with leaderboards.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
