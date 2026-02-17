import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const categorySchema = z.object({
  examType: z.enum(["IELTS", "SAT", "AP"]),
  section: z.string(),
  tests: z.number().min(1).max(50),
  deadline: z.string(), // hh:mm
})

const setGoalSchema = z.union([
  z.object({ testsPerDay: z.number().min(1).max(100), deadline: z.string() }),
  z.object({ categories: z.array(categorySchema).min(1) }),
])

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const validated = setGoalSchema.parse(body)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Check if goal already exists for today
  const existingGoal = await prisma.dailyGoal.findFirst({
    where: {
      userId: session.user.id,
      date: today,
    },
  })

  // Support two shapes: legacy { testsPerDay, deadline } and new { categories: [...] }
  if (existingGoal) {
    if ((validated as any).categories) {
      const cats = (validated as any).categories
      const total = cats.reduce((s: number, c: any) => s + c.tests, 0)
      // earliest category deadline today
      const times = cats.map((c: any) => c.deadline)
      const earliest = times.sort()[0]
      const deadlineDate = new Date(today)
      const [hh, mm] = earliest.split(":").map(Number)
      deadlineDate.setHours(hh, mm, 0, 0)

      await prisma.dailyGoal.update({
        where: { id: existingGoal.id },
        data: {
          testsPerDay: total,
          deadline: deadlineDate,
          categories: JSON.stringify(cats),
        },
      })
    } else {
      await prisma.dailyGoal.update({
        where: { id: existingGoal.id },
        data: {
          testsPerDay: (validated as any).testsPerDay,
          deadline: new Date((validated as any).deadline),
        },
      })
    }
  } else {
    if ((validated as any).categories) {
      const cats = (validated as any).categories
      const total = cats.reduce((s: number, c: any) => s + c.tests, 0)
      const times = cats.map((c: any) => c.deadline)
      const earliest = times.sort()[0]
      const deadlineDate = new Date(today)
      const [hh, mm] = earliest.split(":").map(Number)
      deadlineDate.setHours(hh, mm, 0, 0)

      await prisma.dailyGoal.create({
        data: {
          userId: session.user.id,
          date: today,
          testsPerDay: total,
          deadline: deadlineDate,
          categories: JSON.stringify(cats),
        },
      })
    } else {
      await prisma.dailyGoal.create({
        data: {
          userId: session.user.id,
          date: today,
          testsPerDay: (validated as any).testsPerDay,
          deadline: new Date((validated as any).deadline),
        },
      })
    }
  }

  return NextResponse.json({ message: "Daily goal set successfully" })
}

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const goals = await prisma.dailyGoal.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: 30,
  })

  return NextResponse.json(goals)
}