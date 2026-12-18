'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowLeft, MessageSquare, Search, Star, Send, Loader2, CheckCircle, UserCheck, Gift
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useAdminAuth } from '@/lib/useAdminAuth'
import { adminFetch } from '@/lib/adminFetch'

const STATUS_BADGE: Record<string, string> = {
  OPEN:        'bg-amber-500/20 text-amber-400 border-amber-500/30',
  IN_PROGRESS: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  RESPONDED:   'bg-purple-500/20 text-purple-400 border-purple-500/30',
  RESOLVED:    'bg-green-500/20 text-green-400 border-green-500/30',
  CLOSED:      'bg-slate-500/20 text-slate-400 border-slate-500/30',
}

const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESPONDED', 'RESOLVED', 'CLOSED']
const CATEGORIES = ['ALL', 'SERVICE', 'QUALITY', 'REWARDS', 'ORDER', 'SUGGESTION', 'COMPLAINT']

export default function AdminFeedbackPage() {
  const ready = useAdminAuth()
  const [feedbacks, setFeedbacks] = useState<any[]>([])
  const [counts, setCounts] = useState({ open: 0, inProgress: 0, responded: 0, resolved: 0 })
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  const [selected, setSelected] = useState<any | null>(null)
  const [replyMessage, setReplyMessage] = useState('')
  const [responderName, setResponderName] = useState("Nelliy's Support")
  const [assignedTo, setAssignedTo] = useState('')
  const [internalNote, setInternalNote] = useState('')
  const [nextStatus, setNextStatus] = useState('RESPONDED')
  const [notifyChannel, setNotifyChannel] = useState<'IN_APP' | 'SMS' | 'EMAIL' | 'ALL'>('IN_APP')
  const [goodwillPoints, setGoodwillPoints] = useState('0')
  const [saving, setSaving] = useState(false)

  const loadFeedback = useCallback(() => {
    if (!ready) return
    setLoading(true)
    const params = new URLSearchParams()
    if (statusFilter !== 'ALL') params.set('status', statusFilter)
    if (categoryFilter !== 'ALL') params.set('category', categoryFilter)
    if (search.trim()) params.set('search', search.trim())

    adminFetch(`/api/admin/feedback?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : { feedbacks: [] }))
      .then((d) => {
        setFeedbacks(d.feedbacks || [])
        if (d.counts) setCounts(d.counts)
      })
      .finally(() => setLoading(false))
  }, [ready, statusFilter, categoryFilter, search])

  useEffect(() => {
    loadFeedback()
  }, [loadFeedback])

  const openItem = (fb: any) => {
    setSelected(fb)
    setAssignedTo(fb.assignedTo || '')
    setInternalNote(fb.internalNote || '')
    setNextStatus(fb.status === 'OPEN' ? 'RESPONDED' : fb.status)
    setReplyMessage('')
    setGoodwillPoints('0')
  }

  const submitFollowUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected) return
    setSaving(true)
    try {
      const res = await adminFetch('/api/admin/feedback', {
        method: 'PATCH',
        body: JSON.stringify({
          feedbackId: selected.id,
          status: nextStatus,
          assignedTo: assignedTo.trim() || null,
          internalNote: internalNote.trim() || null,
          ...(replyMessage.trim() && { replyMessage: replyMessage.trim(), responderName, notifyChannel }),
          goodwillPoints: parseInt(goodwillPoints, 10) || 0,
        }),
      })
      const data = await res.json()
      if (!res.ok) return toast.error(data.error || 'Failed to update feedback')
      toast.success(replyMessage.trim() ? 'Response sent & follow-up updated!' : 'Feedback updated!')
      setSelected(data.feedback)
      setReplyMessage('')
      setGoodwillPoints('0')
      loadFeedback()
    } catch {
      toast.error('Failed to save follow-up')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/admin" className="text-slate-400 hover:text-white"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="font-display text-lg font-bold text-white flex-1 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-400" /> Customer Feedback &amp; Follow-Up
          </h1>
          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">{counts.open} open</Badge>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Open', value: counts.open, color: 'text-amber-400' },
            { label: 'In Progress', value: counts.inProgress, color: 'text-blue-400' },
            { label: 'Responded', value: counts.responded, color: 'text-purple-400' },
            { label: 'Resolved', value: counts.resolved, color: 'text-green-400' },
          ].map((c) => (
            <div key={c.label} className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700/50">
              <p className="text-slate-400 text-xs">{c.label}</p>
              <p className={`text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search feedback, customer name, phone, or assignee..."
              className="pl-9 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : c}</option>)}
          </select>
          <div className="flex gap-1.5 flex-wrap">
            {['ALL', ...STATUSES].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  statusFilter === s ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-5">
          {/* Feedback List */}
          <div className="lg:col-span-3 space-y-3">
            {loading ? (
              <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 text-amber-500 animate-spin" /></div>
            ) : feedbacks.length === 0 ? (
              <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-12 text-center text-slate-500">
                No feedback items match your filters.
              </div>
            ) : (
              feedbacks.map((fb, i) => (
                <motion.div
                  key={fb.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={() => openItem(fb)}
                  className={`cursor-pointer bg-slate-800/60 rounded-2xl p-4 border transition-all ${
                    selected?.id === fb.id ? 'border-amber-500 ring-1 ring-amber-500/40' : 'border-slate-700/50 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-white text-sm">{fb.user?.name || 'Customer'}</p>
                        <Badge className={`text-[10px] ${STATUS_BADGE[fb.status] || STATUS_BADGE.OPEN}`}>{fb.status}</Badge>
                        <Badge className="text-[10px] bg-slate-700 text-slate-300 border-0">{fb.category}</Badge>
                      </div>
                      <p className="text-slate-400 text-xs mt-0.5">
                        {fb.user?.phone} {fb.branch?.name ? `· ${fb.branch.name}` : ''} · {new Date(fb.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 flex-shrink-0">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={`w-3.5 h-3.5 ${n <= fb.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-200 text-sm">{fb.comment}</p>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-700/40 text-xs text-slate-400">
                    <span>{fb.assignedTo ? `Owner: ${fb.assignedTo}` : 'Unassigned'}</span>
                    <span>{fb.responses?.length || 0} response(s)</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Response & Follow-Up Panel */}
          <div className="lg:col-span-2">
            {!selected ? (
              <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-8 text-center text-slate-400 text-sm sticky top-20">
                Select a feedback item on the left to assign, review, and send a follow-up response.
              </div>
            ) : (
              <form onSubmit={submitFollowUp} className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-5 space-y-4 sticky top-20">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-bold text-white text-base">{selected.user?.name}</h2>
                    <p className="text-slate-400 text-xs">{selected.user?.phone} {selected.user?.email ? `· ${selected.user.email}` : ''}</p>
                  </div>
                  <Badge className={`text-xs ${STATUS_BADGE[selected.status]}`}>{selected.status}</Badge>
                </div>

                <div className="bg-slate-900/70 rounded-xl p-3 text-sm text-slate-200 border border-slate-700/50">
                  &ldquo;{selected.comment}&rdquo;
                </div>

                {selected.responses?.length > 0 && (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    <p className="text-xs font-semibold text-slate-400 uppercase">Previous Responses</p>
                    {selected.responses.map((r: any) => (
                      <div key={r.id} className="bg-slate-900/50 rounded-xl p-2.5 text-xs border border-slate-700/40">
                        <div className="flex justify-between text-amber-400 font-semibold mb-1">
                          <span>{r.responderName} ({r.channel})</span>
                          <span className="text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-300">{r.message}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Status</label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="w-full bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1 flex items-center gap-1">
                      <UserCheck className="w-3 h-3" /> Assigned To
                    </label>
                    <Input
                      value={assignedTo}
                      onChange={(e) => setAssignedTo(e.target.value)}
                      placeholder="Staff name..."
                      className="h-9 bg-slate-700 border-slate-600 text-white text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Internal Note (staff only)</label>
                  <textarea
                    rows={2}
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Private follow-up notes..."
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white resize-none focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="border-t border-slate-700 pt-3 space-y-3">
                  <label className="text-xs font-semibold text-amber-400 block">Send Customer Response</label>
                  <textarea
                    rows={3}
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Write a helpful response to the customer..."
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white resize-none focus:outline-none focus:border-amber-500"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Notify Via</label>
                      <select
                        value={notifyChannel}
                        onChange={(e) => setNotifyChannel(e.target.value as any)}
                        className="w-full bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="IN_APP">In-App + Push</option>
                        <option value="SMS">In-App + SMS</option>
                        <option value="EMAIL">In-App + Email</option>
                        <option value="ALL">All Channels</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1 flex items-center gap-1">
                        <Gift className="w-3 h-3 text-amber-400" /> Bonus Pts (optional)
                      </label>
                      <Input
                        type="number"
                        min="0"
                        max="5000"
                        value={goodwillPoints}
                        onChange={(e) => setGoodwillPoints(e.target.value)}
                        className="h-9 bg-slate-700 border-slate-600 text-white text-xs"
                      />
                    </div>
                  </div>
                  <Input
                    value={responderName}
                    onChange={(e) => setResponderName(e.target.value)}
                    placeholder="Responder name"
                    className="h-9 bg-slate-700 border-slate-600 text-white text-xs"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>
                      {replyMessage.trim() ? <Send className="w-4 h-4 mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                      {replyMessage.trim() ? 'Send Response & Save' : 'Update Status / Notes'}
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
