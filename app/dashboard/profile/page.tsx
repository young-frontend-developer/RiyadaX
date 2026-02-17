import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import ProtectedRoute from "@/components/ProtectedRoute"
import ProfileForm from "@/components/ProfileForm"

export default async function ProfilePage() {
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
      <div className="animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile & Scores</h1>
        <p className="text-gray-600 mb-8">
          Update your profile information and track your personal exam scores.
        </p>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Personal Information</h2>
          <div className="space-y-2">
            <p className="text-gray-700"><strong>Name:</strong> {user.name}</p>
            <p className="text-gray-700"><strong>Email:</strong> {user.email}</p>
            <p className="text-gray-700"><strong>Exam Types:</strong> {examTypes.join(", ") || "None selected"}</p>
          </div>
        </div>

        <ProfileForm user={user} />
      </div>
    </ProtectedRoute>
  )
}
