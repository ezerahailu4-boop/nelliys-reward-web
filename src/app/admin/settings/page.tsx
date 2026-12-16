'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, Settings, Save, Loader2, Shield, Bell, Coffee, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAdminAuth } from '@/lib/useAdminAuth'
import { adminFetch } from '@/lib/adminFetch'
import {
  POINTS_PER_ETB,
  WELCOME_BONUS,
  BIRTHDAY_BONUS,
  REFERRAL_BONUS,
  TIER_THRESHOLDS,
} from '@/lib/constants'

const SECTIONS = [
  { id: 'loyalty',  label: 'Loyalty Program', icon: Star },
  { id: 'security', label: 'Security',         icon: Shield },
  { id: 'notif',    label: 'Notifications',    icon: Bell },
  { id: 'brand',    label: 'Branding',          icon: Coffee },
]

export default function AdminSettingsPage() {
  const ready = useAdminAuth()
  const [active, setActive] = useState('loyalty')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [loyalty, setLoyalty] = useState({
    pointsPerBirrSpend: String(POINTS_PER_ETB),
    welcomeBonus: String(WELCOME_BONUS),
    birthdayBonus: String(BIRTHDAY_BONUS),
    referralBonus: String(REFERRAL_BONUS),
    expiryDays: '365',
  })

  const [notifications, setNotifications] = useState({
    smsOnApproval: true,
    smsOnTierUpgrade: true,
    birthdaySms: true,
    expiryReminder: true,
  })

  const [branding, setBranding] = useState({
    businessName: "Nelliy's Coffee",
    tagline: "Addis Ababa's Finest Coffee",
    supportPhone: '+251 976 222 266',
    website: 'https://nelliyrewards.com',
  })

  useEffect(() => {
    if (!ready) return
    adminFetch('/api/admin/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.config) return
        if (d.config.loyalty) setLoyalty(d.config.loyalty)
        if (d.config.notifications) setNotifications(d.config.notifications)
        if (d.config.branding) setBranding(d.config.branding)
      })
      .finally(() => setLoading(false))
  }, [ready])

  const tiers = [
    { name: 'Bronze', min: TIER_THRESHOLDS.BRONZE, max: TIER_THRESHOLDS.SILVER - 1, color: '#cd7f32', perks: '1× points' },
    { name: 'Silver', min: TIER_THRESHOLDS.SILVER, max: TIER_THRESHOLDS.GOLD - 1,   color: '#c0c0c0', perks: '1.25× points multiplier' },
    { name: 'Gold',   min: TIER_THRESHOLDS.GOLD,   max: TIER_THRESHOLDS.VIP - 1,    color: '#ffd700', perks: '1.5× points + priority' },
    { name: 'VIP',    min: TIER_THRESHOLDS.VIP,    max: null,                       color: '#a855f7', perks: '2× points + VIP perks' },
  ]

  const save = async () => {
    setSaving(true)
    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({ loyalty, notifications, branding }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save')
      toast.success('Settings saved!')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const clearCache = () => {
    localStorage.removeItem('admin_token')
    toast.success('Cache cleared — you will be logged out')
    setTimeout(() => { window.location.href = '/admin/login' }, 1500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/admin" className="text-slate-400 hover:text-white"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="text-lg font-bold flex-1 flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" /> Settings
          </h1>
          <button onClick={save} disabled={saving || loading}
            className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-colors">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row gap-6">
        <aside className="sm:w-48 flex-shrink-0 space-y-1">
          {SECTIONS.map((s) => {
            const Icon = s.icon
            return (
              <button key={s.id} onClick={() => setActive(s.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors text-left ${
                  active === s.id ? 'bg-amber-500/20 text-amber-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}>
                <Icon className="w-4 h-4" /> {s.label}
              </button>
            )
          })}
        </aside>

        <div className="flex-1 space-y-6">
          {active === 'loyalty' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-6">
                <h2 className="font-bold text-white mb-4">Points Configuration</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'pointsPerBirrSpend', label: 'Birr needed per point', suffix: 'Br' },
                    { key: 'welcomeBonus',       label: 'Welcome bonus',         suffix: 'pts' },
                    { key: 'birthdayBonus',      label: 'Birthday bonus',        suffix: 'pts' },
                    { key: 'referralBonus',      label: 'Referral bonus',        suffix: 'pts' },
                    { key: 'expiryDays',         label: 'Points expiry',         suffix: 'days' },
                  ].map(({ key, label, suffix }) => (
                    <div key={key}>
                      <label className="text-xs text-slate-400 mb-1 block">{label}</label>
                      <div className="relative">
                        <input type="number" value={(loyalty as any)[key]}
                          onChange={(e) => setLoyalty((l) => ({ ...l, [key]: e.target.value }))}
                          className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 pr-12 text-white text-sm focus:outline-none focus:border-amber-500" />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{suffix}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-6">
                <h2 className="font-bold text-white mb-4">Membership Tiers</h2>
                <div className="space-y-3">
                  {tiers.map((tier) => (
                    <div key={tier.name} className="flex items-center gap-4 bg-slate-700/30 rounded-xl p-4">
                      <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ background: tier.color }} />
                      <div className="flex-1">
                        <p className="font-semibold text-white text-sm">{tier.name}</p>
                        <p className="text-slate-400 text-xs">
                          {tier.min.toLocaleString()}{tier.max ? ` – ${tier.max.toLocaleString()}` : '+'} pts · {tier.perks}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {active === 'security' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-6 space-y-6">
              <h2 className="font-bold text-white">Security Settings</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl">
                  <div>
                    <p className="font-semibold text-white text-sm">Rate Limiting</p>
                    <p className="text-slate-400 text-xs mt-0.5">Max 5 admin login attempts per minute</p>
                  </div>
                  <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full font-semibold">Active</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl">
                  <div>
                    <p className="font-semibold text-white text-sm">Fraud Detection</p>
                    <p className="text-slate-400 text-xs mt-0.5">Auto-flag receipts with fraud score &ge; 55%</p>
                  </div>
                  <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full font-semibold">Active</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl">
                  <div>
                    <p className="font-semibold text-white text-sm">Admin Token Auth</p>
                    <p className="text-slate-400 text-xs mt-0.5">Timing-safe admin secret token validation</p>
                  </div>
                  <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full font-semibold">Active</span>
                </div>
              </div>
              <div className="border-t border-slate-700 pt-4">
                <button onClick={clearCache}
                  className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl text-sm font-semibold transition-colors">
                  <Trash2 className="w-4 h-4" /> Clear Session & Log Out
                </button>
              </div>
            </motion.div>
          )}

          {active === 'notif' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-6 space-y-4">
              <h2 className="font-bold text-white">Notification Settings</h2>
              {[
                { key: 'smsOnApproval',    label: 'SMS on receipt approval', desc: 'Send SMS to customer when receipt approved' },
                { key: 'smsOnTierUpgrade', label: 'SMS on tier upgrade',     desc: 'Notify customer when they reach a new tier' },
                { key: 'birthdaySms',      label: 'Birthday SMS',            desc: 'Auto-send birthday bonus SMS' },
                { key: 'expiryReminder',   label: 'Points expiry reminder',  desc: 'Warn users 30 days before points expire' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl">
                  <div>
                    <p className="font-semibold text-white text-sm">{item.label}</p>
                    <p className="text-slate-400 text-xs mt-0.5">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean((notifications as any)[item.key])}
                      onChange={(e) => setNotifications((n) => ({ ...n, [item.key]: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-amber-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                  </label>
                </div>
              ))}
            </motion.div>
          )}

          {active === 'brand' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-6 space-y-4">
              <h2 className="font-bold text-white">Branding</h2>
              {[
                { key: 'businessName', label: 'Business Name' },
                { key: 'tagline',      label: 'Tagline' },
                { key: 'supportPhone', label: 'Support Phone' },
                { key: 'website',      label: 'Website' },
              ].map((item) => (
                <div key={item.key}>
                  <label className="text-xs text-slate-400 mb-1 block">{item.label}</label>
                  <input
                    value={(branding as any)[item.key]}
                    onChange={(e) => setBranding((b) => ({ ...b, [item.key]: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </main>
    </div>
  )
}
