'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, Gift, Plus, Trash2, Loader2, Star, Sparkles, CheckCircle, Ticket } from 'lucide-react'
import { toast } from 'sonner'
import { useAdminAuth } from '@/lib/useAdminAuth'
import { adminFetch } from '@/lib/adminFetch'

export default function AdminRewardsPage() {
  const ready = useAdminAuth()
  const [catalog, setCatalog] = useState<any[]>([])
  const [vouchers, setVouchers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', pointsCost: '', value: '0', category: 'drink' })
  const [saving, setSaving] = useState(false)
  const [voucherCode, setVoucherCode] = useState('')
  const [verifying, setVerifying] = useState(false)

  const loadRewards = () => {
    adminFetch('/api/admin/rewards')
      .then((r) => (r.ok ? r.json() : { catalog: [], vouchers: [] }))
      .then((d) => {
        setCatalog(d.catalog || [])
        setVouchers(d.vouchers || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!ready) return
    loadRewards()
  }, [ready])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await adminFetch('/api/admin/rewards', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          pointsCost: parseInt(form.pointsCost, 10),
          value: parseFloat(form.value || '0'),
          category: form.category,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Custom reward created!')
      setShowForm(false)
      setForm({ title: '', description: '', pointsCost: '', value: '0', category: 'drink' })
      loadRewards()
    } catch (err: any) {
      toast.error(err.message || 'Failed to create reward')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await adminFetch('/api/admin/rewards', {
        method: 'DELETE',
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error()
      toast.success('Custom reward removed')
      loadRewards()
    } catch {
      toast.error('Failed to remove reward')
    }
  }

  const handleRedeemVoucher = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!voucherCode.trim()) return
    setVerifying(true)
    try {
      const res = await adminFetch('/api/admin/rewards', {
        method: 'PATCH',
        body: JSON.stringify({ code: voucherCode.trim() }),
      })
      const data = await res.json()
      if (!res.ok) return toast.error(data.error || 'Could not redeem voucher')
      toast.success(`Redeemed "${data.reward.title}" for ${data.reward.user?.name || 'customer'}!`)
      setVoucherCode('')
      loadRewards()
    } catch {
      toast.error('Failed to verify voucher')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/admin" className="text-slate-400 hover:text-white"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="text-lg font-bold flex-1">Rewards & Vouchers</h1>
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> New Reward
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Barista Voucher Redemption */}
        <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-5">
          <h2 className="font-bold text-white mb-2 flex items-center gap-2">
            <Ticket className="w-4 h-4 text-amber-400" /> Verify & Redeem Customer Voucher
          </h2>
          <p className="text-slate-400 text-xs mb-4">Enter a customer&apos;s reward code (e.g. NLY-XXXXXX) to mark it used at the counter.</p>
          <form onSubmit={handleRedeemVoucher} className="flex flex-col sm:flex-row gap-3">
            <input
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
              placeholder="NLY-XXXXXX"
              className="flex-1 bg-slate-700 border border-slate-600 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              disabled={verifying || !voucherCode.trim()}
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              Mark Redeemed
            </button>
          </form>
        </div>

        {/* Create form */}
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-6">
            <h2 className="font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" /> Create Custom Reward
            </h2>
            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Reward Title</label>
                <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Free Iced Macchiato" required
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Points Cost</label>
                <input type="number" value={form.pointsCost} onChange={(e) => setForm((f) => ({ ...f, pointsCost: e.target.value }))}
                  placeholder="e.g. 1500" required min="1"
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Description</label>
                <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Short description"
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Category</label>
                  <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500">
                    {['drink', 'food', 'discount', 'gift', 'subscription', 'vip'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">ETB Value</label>
                  <input type="number" min="0" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500" />
                </div>
              </div>
              <div className="sm:col-span-2 flex gap-3">
                <button type="submit" disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {saving ? 'Creating...' : 'Create Reward'}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 border border-slate-600 text-slate-400 hover:text-white rounded-xl text-sm font-semibold transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Catalog */}
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Active Rewards Catalog ({catalog.length})</h2>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {catalog.map((reward, i) => (
                <motion.div key={reward.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-5 hover:border-amber-500/30 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-xl">
                      {reward.emoji || <Gift className="w-5 h-5 text-amber-400" />}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-1 rounded-full border font-semibold bg-slate-700/60 text-slate-300 border-slate-600 uppercase">
                        {reward.category}
                      </span>
                      {reward.isCustom && (
                        <button onClick={() => handleDelete(reward.id)} className="text-slate-400 hover:text-red-400" title="Remove">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="font-bold text-white mb-1">{reward.title}</h3>
                  {reward.description && <p className="text-slate-400 text-sm mb-3">{reward.description}</p>}
                  <div className="flex items-center gap-1 text-amber-400 font-bold">
                    <Star className="w-4 h-4" />
                    <span>{reward.pointsCost?.toLocaleString()} pts</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Vouchers */}
        {vouchers.length > 0 && (
          <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 overflow-hidden">
            <div className="p-4 border-b border-slate-700/50">
              <h2 className="font-bold text-white text-sm">Recent Customer Vouchers</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-700/30 text-xs text-slate-400 uppercase">
                  <tr>
                    <th className="px-4 py-3 text-left">Code</th>
                    <th className="px-4 py-3 text-left">Reward</th>
                    <th className="px-4 py-3 text-left">Customer</th>
                    <th className="px-4 py-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/30">
                  {vouchers.map((v) => (
                    <tr key={v.id}>
                      <td className="px-4 py-3 font-mono text-amber-400">{v.code}</td>
                      <td className="px-4 py-3 text-white">{v.title}</td>
                      <td className="px-4 py-3 text-slate-300">{v.user?.name || v.user?.phone || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          v.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400'
                          : v.status === 'REDEEMED' ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-slate-500/20 text-slate-400'
                        }`}>
                          {v.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
