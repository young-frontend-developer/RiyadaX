import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateProfileSchema = z.object({
  examTypes: z.array(z.enum(["IELTS", "SAT", "AP"])).min(1).optional(),
  ieltsOverall: z.number().min(0).max(9).nullable().optional(),
  ieltsReading: z.number().min(0).max(9).nullable().optional(),
  ieltsListening: z.number().min(0).max(9).nullable().optional(),
  ieltsWriting: z.number().min(0).max(9).nullable().optional(),
  ieltsSpeaking: z.number().min(0).max(9).nullable().optional(),
  theme: z.enum(["light", "dark"]).optional(),
  accentColor: z.string().optional(),
  fontSize: z.enum(["small", "medium", "large"]).optional(),
  focusMode: z.boolean().optional(),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validated = updateProfileSchema.parse(body)

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(validated.examTypes && { examTypes: JSON.stringify(validated.examTypes) }),
        ...(validated.ieltsOverall !== undefined && { ieltsOverall: validated.ieltsOverall }),
        ...(validated.ieltsReading !== undefined && { ieltsReading: validated.ieltsReading }),
        ...(validated.ieltsListening !== undefined && { ieltsListening: validated.ieltsListening }),
        ...(validated.ieltsWriting !== undefined && { ieltsWriting: validated.ieltsWriting }),
        ...(validated.ieltsSpeaking !== undefined && { ieltsSpeaking: validated.ieltsSpeaking }),
        ...(validated.theme && { theme: validated.theme }),
        ...(validated.accentColor && { accentColor: validated.accentColor }),
        ...(validated.fontSize && { fontSize: validated.fontSize }),
        ...(validated.focusMode !== undefined && { focusMode: validated.focusMode }),
      },
    })

    return NextResponse.json({ message: "Profile updated successfully" })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Update profile error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
