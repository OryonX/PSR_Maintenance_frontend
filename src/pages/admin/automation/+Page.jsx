import React, { useState, useEffect, useCallback } from 'react'
import { Loader2, Lock, Crown } from 'lucide-react'
import HelmetSEO from '../../../seo/HelmetSEO.jsx'
import { featuresApi } from '../../../adminpanel/lib/endpoints.js'
import Card from '../../../ui/Card.jsx'
import Spinner from '../../../ui/Spinner.jsx'

const TOGGLES = [
  {
    key: 'appointment_reminders',
    label: '24h appointment reminders',
    desc: 'Email reminders to technicians 24 hours before scheduled jobs.',
  },
  {
    key: 'appointment_confirmations',
    label: 'Appointment confirmations',
    desc: 'Confirmation email to customers when a job is rescheduled.',
  },
  {
    key: 'lead_followups',
    label: 'Lead follow-ups (72h)',
    desc: 'Automatic email to unresponsive new leads after 72 hours of no contact.',
  },
]

function Page() {
  const [toggles, setToggles] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [saving, setSaving] = useState(null) // key currently saving

  const load = useCallback(() => {
    setLoading(true)
    setLoadError(null)
    featuresApi.get()
      .then((data) => setToggles(data.toggles ?? {}))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const handleToggle = async (key) => {
    const prev = { ...toggles }
    const next = { ...toggles, [key]: !(toggles[key] ?? true) }
    setToggles(next)
    setSaving(key)
    try {
      const res = await featuresApi.update({ [key]: next[key] })
      setToggles(res.toggles)
    } catch (err) {
      setToggles(prev)
    } finally {
      setSaving(null)
    }
  }

  return (
    <>
      <HelmetSEO title="Automation | PSR Operations" description="Automation settings" noindex />

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Automation settings</h2>
          <p className="text-sm text-gray-500 mt-1">
            Control which automated emails your organisation sends. Changes take effect immediately.
          </p>
        </div>

        {loading && !toggles && <Spinner label="Loading feature settings…" />}

        {loadError && (
          <Card>
            <div className="text-center space-y-3">
              <p className="text-sm font-semibold text-red-700">Could not load feature settings.</p>
              <p className="text-xs text-red-600">{loadError}</p>
              <button
                onClick={load}
                className="px-4 py-2 rounded-lg border border-red-200 bg-white text-red-600 text-xs font-medium hover:bg-red-100 transition"
              >
                Retry
              </button>
            </div>
          </Card>
        )}

        {toggles && (
          <Card title="Email automations">
            <div className="space-y-1">
              {TOGGLES.map(({ key, label, desc }) => {
                const checked = toggles[key] ?? true
                const isSaving = saving === key

                return (
                  <label
                    key={key}
                    className="flex items-center justify-between gap-4 px-3 py-3.5 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-navy-900">
                        {label}
                        {isSaving && <Loader2 className="inline w-3.5 h-3.5 ml-1.5 animate-spin text-gray-400" />}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                    </div>

                    <div className="relative flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggle(key)}
                        disabled={isSaving}
                        className="sr-only peer"
                      />
                      <div className={`w-10 h-[22px] rounded-full transition-colors ${checked ? 'bg-navy-900' : 'bg-gray-300'} ${isSaving ? 'opacity-50' : ''}`} />
                      <div className={`absolute top-0.5 left-0.5 w-[18px] h-[18px] bg-white rounded-full shadow-sm transition-transform ${checked ? 'translate-x-[18px]' : ''}`} />
                    </div>
                  </label>
                )
              })}
            </div>
          </Card>
        )}

        {/* ── WhatsApp Automations — locked / premium ─────────────────────── */}
        <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center mt-0.5">
              <Crown className="w-4.5 h-4.5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900">Premium Feature</h3>
              <p className="text-sm text-amber-800 mt-0.5">
                WhatsApp automations are available on the <span className="font-semibold">Pro plan</span>. Upgrade to unlock automated WhatsApp messaging for reminders, confirmations and follow-ups.
              </p>
              <button className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors shadow-sm">
                <Crown className="w-3.5 h-3.5" />
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>

        <Card title="WhatsApp automations">
          <div className="space-y-1 relative">
            <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[2px] rounded-lg flex items-center justify-center">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 border border-gray-200 shadow-sm">
                <Lock className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-500">Locked — Pro plan required</span>
              </div>
            </div>

            {[
              { label: '24h WhatsApp appointment reminders', desc: 'Send a WhatsApp message to technicians 24 hours before scheduled jobs.' },
              { label: 'WhatsApp appointment confirmations', desc: 'WhatsApp confirmation to customers when a job is rescheduled.' },
              { label: 'WhatsApp lead follow-ups (72h)', desc: 'Automatic WhatsApp message to unresponsive new leads after 72 hours.' },
            ].map(({ label, desc }) => (
              <div key={label} className="flex items-center justify-between gap-4 px-3 py-3.5 rounded-lg">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-navy-900">{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
                <div className="relative flex-shrink-0 opacity-40">
                  <div className="w-10 h-[22px] rounded-full bg-gray-300" />
                  <div className="absolute top-0.5 left-0.5 w-[18px] h-[18px] bg-white rounded-full shadow-sm" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}

export default Page
