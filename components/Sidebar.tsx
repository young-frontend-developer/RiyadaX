"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Home,
  BookOpen,
  FileText,
  Layers,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react"
import { signOut } from "next-auth/react"
import { useSidebar } from "./SidebarContext"

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const { isCollapsed, toggleCollapsed } = useSidebar()

  const navItems = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/exam/ielts", label: "IELTS", icon: BookOpen },
    { href: "/exam/sat", label: "SAT", icon: FileText },
    { href: "/exam/ap", label: "AP", icon: Layers },
    { href: "/settings", label: "Settings", icon: Settings },
  ]

  return (
    <div className={cn(
      "bg-white border-r border-gray-200 h-screen fixed left-0 top-0 overflow-y-auto transition-all duration-300 ease-in-out",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        {!isCollapsed && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              R
            </div>
            <span className="text-xl font-bold text-primary-700">RiyadaX</span>
          </Link>
        )}
        <button
          onClick={toggleCollapsed}
          className="p-1 rounded-md hover:bg-gray-100 transition-colors"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                isActive
                  ? "bg-primary-50 text-primary-700 font-medium"
                  : "text-gray-700 hover:bg-gray-50"
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className={cn(
                "transition-opacity duration-300",
                isCollapsed ? "opacity-0" : "opacity-100"
              )}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 w-full transition-colors",
            isCollapsed ? "justify-center" : ""
          )}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span className={cn(
            "transition-opacity duration-300",
            isCollapsed ? "opacity-0" : "opacity-100"
          )}>
            Sign Out
          </span>
        </button>
      </div>
    </div>
  )
}
