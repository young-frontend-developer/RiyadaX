"use client"

import { useState, useEffect } from "react"
import Button from "./Button"
import { Input } from "./Input"

export default function SettingsForm({ user }: { user: any }) {
  const [theme, setTheme] = useState(user?.theme || "light")
  const [accentColor, setAccentColor] = useState(user?.accentColor || "#3B82F6")
  const [fontSize, setFontSize] = useState(user?.fontSize || "medium")
  const [focusMode, setFocusMode] = useState(!!user?.focusMode)
  const [penalties, setPenalties] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/penalties').then(r=>r.json()).then(d=>{ if(!d.error) setPenalties(d) })
  }, [])

  async function save() {
    setLoading(true)
    try {
      const res = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme, accentColor, fontSize, focusMode }),
      })
      if (res.ok) window.location.reload()
      else alert('Failed to save settings')
    } catch (e) { alert('Error saving settings') }
    setLoading(false)
  }

  return (
    <div className="space-y-6 bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold">Appearance & Preferences</h2>
      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-700 mb-1">Theme</label>
          <select value={theme} onChange={e=>setTheme(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Accent Color</label>
          <Input type="color" value={accentColor} onChange={(e)=>setAccentColor(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Font Size</label>
          <select value={fontSize} onChange={e=>setFontSize(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>
      </div>

      <div>
        <label className="inline-flex items-center">
          <input type="checkbox" checked={focusMode} onChange={(e)=>setFocusMode(e.target.checked)} className="mr-2" />
          <span className="text-sm text-gray-700">Enable focus / reduced-distraction mode</span>
        </label>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={save} variant="primary" disabled={loading}>{loading ? 'Saving...' : 'Save Settings'}</Button>
      </div>

      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold">Penalty / Payment History</h3>
        {penalties.length === 0 ? (
          <p className="text-sm text-gray-500">No penalties found.</p>
        ) : (
          <ul className="space-y-2 mt-3">
            {penalties.map(p=> (
              <li key={p.id} className="flex justify-between bg-gray-50 p-3 rounded">
                <div>
                  <div className="text-sm font-medium text-gray-900">{p.reason}</div>
                  <div className="text-xs text-gray-500">{new Date(p.appliedAt).toLocaleString()}</div>
                </div>
                <div className="text-sm font-semibold text-gray-700">${p.amount}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
