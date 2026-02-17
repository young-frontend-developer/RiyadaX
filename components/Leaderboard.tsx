import { prisma } from "@/lib/prisma"

type Props = {
  examType?: string
  timeframeDays?: number
}

export default async function Leaderboard({ examType, timeframeDays }: Props) {
  const where: any = {}
  if (examType) where.examType = { contains: examType, mode: "insensitive" }
  if (timeframeDays) {
    const since = new Date(Date.now() - timeframeDays * 24 * 60 * 60 * 1000)
    where.startedAt = { gte: since }
  }

  const top = await prisma.practiceSession.groupBy({
    by: ["userId"],
    _avg: { accuracy: true },
    _count: { _all: true },
    where,
    orderBy: { _avg: { accuracy: "desc" } },
    take: 5,
  })

  const rows = await Promise.all(
    top.map(async (t) => {
      const user = await prisma.user.findUnique({ where: { id: t.userId } })
      return {
        id: t.userId,
        name: user?.name || "User",
        image: user?.image || null,
        avgAccuracy: t._avg?.accuracy ?? 0,
        sessions: t._count._all,
      }
    })
  )

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Leaderboard</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-500">Top performers will appear here.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r, idx) => (
            <li key={r.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-full overflow-hidden flex items-center justify-center">
                  {r.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm text-gray-500">{r.name.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{idx + 1}. {r.name}</div>
                  <div className="text-xs text-gray-500">{r.sessions} sessions</div>
                </div>
              </div>
              <div className="text-sm font-semibold text-primary-600">{(r.avgAccuracy || 0).toFixed(1)}%</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

