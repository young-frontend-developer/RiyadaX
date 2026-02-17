import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const submitSchema = z.object({
  homeworkId: z.string(),
  submissionUrl: z.string(),
})

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const validated = submitSchema.parse(body)

  const homework = await prisma.homework.findUnique({
    where: { id: validated.homeworkId },
  })

  if (!homework || homework.userId !== session.user.id) {
    return NextResponse.json({ error: "Homework not found" }, { status: 404 })
  }

  if (new Date() > homework.deadline) {
    // Mark as late
    await prisma.homework.update({
      where: { id: validated.homeworkId },
      data: {
        status: "LATE",
        submissionUrl: validated.submissionUrl,
        submittedAt: new Date(),
      },
    })
  } else {
    await prisma.homework.update({
      where: { id: validated.homeworkId },
      data: {
        status: "SUBMITTED",
        submissionUrl: validated.submissionUrl,
        submittedAt: new Date(),
      },
    })
  }

  return NextResponse.json({ message: "Homework submitted successfully" })
}