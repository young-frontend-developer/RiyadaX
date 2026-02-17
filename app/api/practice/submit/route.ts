import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const submitSchema = z.object({
  examType: z.enum(["IELTS", "SAT", "AP"]),
  category: z.string().nullable(),
  totalQuestions: z.number(),
  correctAnswers: z.number(),
  totalScore: z.number(),
  accuracy: z.number(),
  timeSpent: z.number(),
  testScheduleId: z.string().optional(),
  questions: z.array(
    z.object({
      questionId: z.string(),
      userAnswer: z.string(),
      isCorrect: z.boolean(),
      timeSpent: z.number(),
    })
  ),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validated = submitSchema.parse(body)

    const practiceSession = await prisma.practiceSession.create({
      data: {
        userId: session.user.id,
        examType: validated.examType,
        category: validated.category || null,
        totalQuestions: validated.totalQuestions,
        correctAnswers: validated.correctAnswers,
        totalScore: validated.totalScore,
        accuracy: validated.accuracy,
        timeSpent: validated.timeSpent,
        completedAt: new Date(),
      },
    })

    await prisma.practiceSessionQuestion.createMany({
      data: validated.questions.map((q) => ({
        practiceSessionId: practiceSession.id,
        questionId: q.questionId,
        userAnswer: q.userAnswer,
        isCorrect: q.isCorrect,
        timeSpent: q.timeSpent,
        answeredAt: new Date(),
      })),
    })

    // Update daily goal progress
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const dailyGoal = await prisma.dailyGoal.findFirst({
      where: {
        userId: session.user.id,
        date: today,
      },
    })

    if (dailyGoal) {
      await prisma.dailyGoal.update({
        where: { id: dailyGoal.id },
        data: {
          completedTests: {
            increment: 1,
          },
        },
      })

      // Check if goal completed
      const updatedGoal = await prisma.dailyGoal.findUnique({
        where: { id: dailyGoal.id },
      })

      if (updatedGoal && updatedGoal.completedTests >= updatedGoal.testsPerDay) {
        await prisma.dailyGoal.update({
          where: { id: dailyGoal.id },
          data: { status: "COMPLETED" },
        })
      }
    }

    // Handle scheduled test attempts and penalties
    if (validated.testScheduleId) {
      const testSchedule = await prisma.testSchedule.findUnique({
        where: { id: validated.testScheduleId },
      })

      if (testSchedule && testSchedule.userId === session.user.id) {
        const newAttempts = testSchedule.attempts + 1
        const isFailed = validated.accuracy < 60 // Assuming 60% is passing

        if (isFailed && newAttempts >= testSchedule.maxAttempts) {
          // Apply penalty and lock test
          await prisma.testSchedule.update({
            where: { id: validated.testScheduleId },
            data: {
              attempts: newAttempts,
              locked: true,
            },
          })

          await prisma.penalty.create({
            data: {
              userId: session.user.id,
              reason: `Failed ${testSchedule.examType} test after ${testSchedule.maxAttempts} attempts`,
              amount: 10,
              testId: validated.testScheduleId,
            },
          })

          await prisma.user.update({
            where: { id: session.user.id },
            data: {
              penaltyBalance: {
                increment: 10,
              },
            },
          })
        } else {
          // Just increment attempts
          await prisma.testSchedule.update({
            where: { id: validated.testScheduleId },
            data: {
              attempts: newAttempts,
            },
          })
        }
      }
    }

    return NextResponse.json(
      { message: "Practice session submitted successfully", sessionId: practiceSession.id },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Submit practice error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
