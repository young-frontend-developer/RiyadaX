"use client"

import { useState } from "react"

type CategoryRow = {
  examType: string
  section: string
  tests: number
  deadline: string // hh:mm
}

const EXAM_TYPES = ["IELTS", "SAT", "AP"]
const SECTIONS = ["Reading", "Listening", "Writing", "Speaking", "Math"]

export default function DailyGoalForm() {
  const [rows, setRows] = useState<CategoryRow[]>([
    { examType: "IELTS", section: "Reading", tests: 1, deadline: "23:59" },
  ])
  const [loading, setLoading] = useState(false)

  function updateRow(idx: number, patch: Partial<CategoryRow>) {
    setRows((r) => r.map((row, i) => (i === idx ? { ...row, ...patch } : row)))
  }

  function addRow() {
    setRows((r) => [...r, { examType: "IELTS", section: "Reading", tests: 1, deadline: "23:59" }])
  }

  function removeRow(idx: number) {
    setRows((r) => r.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = { categories: rows }
      const response = await fetch('/api/daily-goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        window.location.reload()
      } else {
        alert('Failed to set daily goal')
      }
    } catch (error) {
      alert('Error setting daily goal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {rows.map((row, idx) => (
        <div key={idx} className="grid grid-cols-12 gap-2 items-end">
          <div className="col-span-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Exam</label>
            <select value={row.examType} onChange={(e) => updateRow(idx, { examType: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2">
              {EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="col-span-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
            <select value={row.section} onChange={(e) => updateRow(idx, { section: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2">
              {SECTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tests</label>
            <input type="number" min={1} max={50} value={row.tests} onChange={(e) => updateRow(idx, { tests: Number(e.target.value) })} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
          </div>
          <div className="col-span-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
            <input type="time" value={row.deadline} onChange={(e) => updateRow(idx, { deadline: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
          </div>
          <div className="col-span-1">
            <button type="button" onClick={() => removeRow(idx)} className="text-red-600 hover:underline">Remove</button>
          </div>
        </div>
      ))}

      <div className="flex gap-2">
        <button type="button" onClick={addRow} className="px-3 py-2 bg-gray-100 rounded">Add Category</button>
        <button type="submit" disabled={loading} className="ml-auto w-48 bg-primary-600 text-white rounded-lg py-2 hover:bg-primary-700 disabled:opacity-50">
          {loading ? 'Setting...' : 'Set Daily Goal'}
        </button>
      </div>
    </form>
  )
}