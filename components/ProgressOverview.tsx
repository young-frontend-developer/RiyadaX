import { prisma } from "@/lib/prisma"

interface Props {
  userId?: string
}

function sparklinePath(values: number[], width = 120, height = 36) {
  if (values.length === 0) return ""
  const max = Math.max(...values)
  const min = Math.min(...values)
  const range = max - min || 1
  const step = width / Math.max(1, values.length - 1)

  return values
    .map((v, i) => {
      const x = i * step
      const y = height - ((v - min) / range) * height
      return `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(" ")
}

export default async function ProgressOverview({ userId }: Props) {
  if (!userId) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Progress</h2>
        <p className="text-sm text-gray-500">Sign in to see your progress.</p>
      </div>
    )
  }

  const recent = await prisma.practiceSession.findMany({
    where: { userId },
    take: 12,
    orderBy: { startedAt: "desc" },
  })

  const accuracies = recent.map(r => r.accuracy ?? 0).reverse()
  const avgAccuracy = accuracies.length > 0 ? accuracies.reduce((s, a) => s + a, 0) / accuracies.length : 0
  const totalQuestions = recent.reduce((s, r) => s + (r.totalQuestions || 0), 0)

  const path = sparklinePath(accuracies, 160, 40)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Progress</h2>
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm text-gray-500">Avg. accuracy (recent)</div>
          <div className="text-2xl font-bold text-gray-900">{avgAccuracy.toFixed(1)}%</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Questions practiced (recent)</div>
          <div className="text-2xl font-bold text-gray-900">{totalQuestions}</div>
        </div>
        <div className="ml-auto">
          <svg width="160" height="40" viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d={path} stroke="#0ea5bf" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}

