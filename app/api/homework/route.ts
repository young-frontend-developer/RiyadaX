import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const assignSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  examType: z.enum(["IELTS", "SAT", "AP"]),
  category: z.string(),
  deadline: z.string(),
  allowedFileTypes: z.string().optional(),
  studentIds: z.array(z.string()),
})

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Check if user is teacher (for now, assume role is set)
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  if (user?.role !== "teacher") {
    return NextResponse.json({ error: "Only teachers can assign homework" }, { status: 403 })
  }

  const body = await request.json()
  const validated = assignSchema.parse(body)

  const homeworks = await prisma.homework.createMany({
    data: validated.studentIds.map(studentId => ({
      userId: studentId,
      assignedById: session.user.id,
      title: validated.title,
      description: validated.description,
      examType: validated.examType,
      category: validated.category,
      deadline: new Date(validated.deadline),
      allowedFileTypes: validated.allowedFileTypes || "pdf,doc,docx",
    })),
  })

  return NextResponse.json({ message: "Homework assigned successfully", count: homeworks.count })
}

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  if (user?.role === "teacher") {
    // Teachers see all homework they assigned
    const homeworks = await prisma.homework.findMany({
      where: { assignedById: session.user.id },
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { deadline: "asc" },
    })
    return NextResponse.json(homeworks)
  } else {
    // Students see their homework
    const homeworks = await prisma.homework.findMany({
      where: { userId: session.user.id },
      include: {
        assignedBy: { select: { name: true } },
      },
      orderBy: { deadline: "asc" },
    })
    return NextResponse.json(homeworks)
  }
}