import React from "react"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import ProtectedRoute from "@/components/ProtectedRoute"
import ProfileForm from "@/components/ProfileForm"

export default async function SettingsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  })

  if (!user) {
    redirect("/auth/signin")
  }

  const examTypes: string[] = JSON.parse(user.examTypes || "[]")

  return (
    <ProtectedRoute>
      <div className="p-8">
        <div className="max-w-3xl space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex gap-6 items-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full overflow-hidden flex items-center justify-center">
              <span className="text-gray-500 text-2xl font-bold">{user.name.charAt(0)}</span>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">Profile Settings</h2>
              <p className="text-gray-600">Update your personal information and exam preferences.</p>
            </div>
          </div>
          <ProfileForm user={user} />
        </div>
      </div>
    </ProtectedRoute>
  )
}