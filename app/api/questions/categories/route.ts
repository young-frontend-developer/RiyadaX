import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const examType = searchParams.get("examType")

    const where: any = {}
    if (examType) where.examType = examType

    const categories = await prisma.question.findMany({
      where,
      select: { category: true },
      distinct: ["category"],
    })

    return NextResponse.json(categories.map((c) => c.category))
  } catch (error) {
    console.error("Get categories error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
