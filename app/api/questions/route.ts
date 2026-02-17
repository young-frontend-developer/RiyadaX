import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const examType = searchParams.get("examType")
    const category = searchParams.get("category")
    const difficulty = searchParams.get("difficulty")

    const where: any = {}
    if (examType) where.examType = examType
    if (category) where.category = category
    if (difficulty) where.difficulty = difficulty

    const questions = await prisma.question.findMany({
      where,
      take: 50,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(questions)
  } catch (error) {
    console.error("Get questions error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
