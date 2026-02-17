"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"

export default function AgreementModal() {
  const { data: session } = useSession()
  const [showModal, setShowModal] = useState(false)
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    if (session?.user) {
      // Check if user has agreed
      fetch('/api/user/agreement')
        .then(res => res.json())
        .then(data => {
          if (!data.agreedToPolicy) {
            setShowModal(true)
          }
        })
    }
  }, [session])

  const handleAgree = async () => {
    if (agreed) {
      await fetch('/api/user/agreement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agreed: true }),
      })
      setShowModal(false)
    }
  }

  if (!showModal) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Terms of Service & Penalty Policy</h2>
        
        <div className="space-y-4 text-gray-700 mb-6">
          <div>
            <h3 className="font-semibold text-gray-900">Penalty Rules</h3>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>You have a maximum of 2 attempts per test</li>
              <li>Failing the second attempt results in a $10 penalty</li>
              <li>The test will be locked after penalty application</li>
              <li>Clear warnings are shown before your final attempt</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">Strict Deadlines</h3>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>All scheduled tests and homework have strict deadlines</li>
              <li>Missing deadlines may result in penalties</li>
              <li>Daily goals must be completed by set deadlines</li>
              <li>Missing daily goals for 2 consecutive days triggers a $10 penalty</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">Automated Enforcement</h3>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Penalties are applied automatically by the system</li>
              <li>No exceptions or extensions without prior approval</li>
              <li>Account restrictions may apply for repeated violations</li>
              <li>All penalties are final and non-refundable</li>
            </ul>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <input
            type="checkbox"
            id="agree"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="rounded border-gray-300"
          />
          <label htmlFor="agree" className="text-sm text-gray-700">
            I acknowledge and agree to the penalty rules, strict deadlines, and automated enforcement policies.
          </label>
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={handleAgree}
            disabled={!agreed}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            I Agree & Continue
          </button>
        </div>
      </div>
    </div>
  )
}