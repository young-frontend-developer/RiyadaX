import Link from "next/link"
import { Headphones, ArrowLeft } from "lucide-react"

const listeningTests = [
  { id: 1, name: 'IELTS Listening Test 1', exam: 'ielts', test: '1' },
  { id: 2, name: 'IELTS Listening Test 2', exam: 'ielts', test: '2' },
  { id: 3, name: 'IELTS Authentic Listening Mock', exam: 'ielts', test: 'authentic' },
]

export default function ListeningPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Listening Practice Tests</h1>
          <p className="text-gray-600 mt-2">Choose a listening test to begin your practice.</p>
        </div>

        <div className="grid gap-4">
          {listeningTests.map((test) => (
            <Link
              key={test.id}
              href={`/listening/${test.exam}/${test.test}`}
              className="block bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Headphones className="w-8 h-8 text-primary-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{test.name}</h3>
                    <p className="text-gray-600">Practice your listening skills</p>
                  </div>
                </div>
                <div className="text-primary-600 font-medium">Start Test →</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}