import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { agreedToPolicy: true },
  })

  return NextResponse.json({ agreedToPolicy: user?.agreedToPolicy || false })
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { agreed } = await request.json()

  await prisma.user.update({
    where: { id: session.user.id },
    data: { agreedToPolicy: agreed },
  })

  return NextResponse.json({ success: true })
}