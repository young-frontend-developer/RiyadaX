import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { redirect } from "next/navigation"

interface ListeningTestPageProps {
  params: {
    exam: string
    test: string
  }
}

export default function ListeningTestPage({ params }: ListeningTestPageProps) {
  const { exam, test } = params

  // Special handling for authentic listening mock
  if (test === 'authentic') {
    redirect('/listening.html')
  }

  // In a real app, you would fetch the test data based on exam and test
  const testName = `${exam.toUpperCase()} Listening Test ${test}`

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/listening" className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Listening Tests
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{testName}</h1>
          <p className="text-gray-600 mt-2">Complete the listening test below.</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Content</h2>
            <p className="text-gray-600 mb-6">
              This is where the {testName} content would be displayed.
              In a real implementation, you would load the test audio, questions, and answers here.
            </p>
            <div className="space-y-4">
              <p className="text-sm text-gray-500">Exam: {exam}</p>
              <p className="text-sm text-gray-500">Test ID: {test}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}