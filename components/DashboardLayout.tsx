"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false); // Control sidebar state

  return (
    <div className="flex h-screen bg-gray-50"> {/* Full-height flex container for layout */}
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <main className="flex-1 overflow-auto transition-all duration-300 p-6"> {/* Main content expands/reflows */}
        {children}
      </main>
    </div>
  );
}