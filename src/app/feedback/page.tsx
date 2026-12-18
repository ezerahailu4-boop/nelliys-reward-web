'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'
import { ArrowLeft, Star, Send, MessageSquare, Loader2, CheckCircle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import BottomNav from '@/components/ui/BottomNav'

const CATEGORIES = [
  { value: 'SERVICE', label: 'Service' },
  { value: 'QUALITY', label: 'Coffee & Food Quality' },
  { value: 'REWARDS', label: 'Points & Rewards' },
  { value: 'ORDER', label: 'Order Ahead' },
  { value: 'SUGGESTION', label: 'Suggestion' },
  { value: 'COMPLAINT', label: 'Issue / Complaint' },
]

const RATING_LABELS: Record<number, string> = {
  1: 'Needs work',
  2: 'Fair',
  3: 'Good',
  4: 'Great',
  5: 'Loved it!',
}

const STATUS_STYLE: Record<string, string> = {
  OPEN:        'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  RESPONDED:   'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  RESOLVED:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  CLOSED:      'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
}

export default function FeedbackPage() {
  const { status } = useSession()
  const router = useRouter()
  const [feedbacks, setFeedbacks] = useState<any[]>([])
  const [branches, setBranches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [category, setCategory] = useState('SERVICE')
  const [rating, setRating] = useState(5)
  const [branchId, setBranchId] = useState('')
  const [comment, setComment] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  const loadData = () => {
    if (status !== 'authenticated') return
    Promise.all([
      fetch('/api/feedback').then((r) => (r.ok ? r.json() : { feedbacks: [] })),
      fetch('/api/branches').then((r) => (r.ok ? r.json() : { branches: [] })),
    ])
      .then(([f, b]) => {
        setFeedbacks(f.feedbacks || [])
        setBranches(b.branches || [])
        if (b.branches?.length && !branchId) setBranchId(b.branches[0].id)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [status]) // eslint-disable-line react-hooks/exhaustive-deps

  const submitFeedback = async (e: React.FormEvent) => {
    e.preventDefault()
    if (comment.trim().length < 5) return toast.error('Please write at least 5 characters')
    setSubmitting(true)
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          rating,
          comment: comment.trim(),
          branchId: branchId || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) return toast.error(data.error || 'Could not submit feedback')
      toast.success('Feedback submitted! Our team will review and follow up.')
      setComment('')
      setRating(5)
      setFeedbacks((prev) => [data.feedback, ...prev])
    } catch {
      toast.error('Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 dark:from-zinc-950 dark:to-zinc-900">
      <header className="bg-white/85 dark:bg-zinc-900/85 backdrop-blur-xl sticky top-0 z-50 border-b border-amber-100 dark:border-zinc-800">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 text-amber-700 dark:text-amber-400 hover:text-amber-900">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </Link>
          <h1 className="font-display text-lg font-bold text-amber-900 dark:text-amber-100">Feedback &amp; Follow-Up</h1>
          <div className="w-14" />
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-5 pb-28 space-y-6">
        <motion.form
          onSubmit={submitFeedback}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-amber-100 dark:border-zinc-800 shadow-sm space-y-4"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-amber-900 dark:text-amber-100">Share Your Experience</h2>
            <p className="text-amber-700/70 dark:text-zinc-400 text-xs mt-0.5">
              Every submission is logged and reviewed by our team.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-amber-800 dark:text-zinc-300">Rating</label>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">{RATING_LABELS[rating]}</span>
            </div>
            <div className="flex gap-1.5 bg-amber-50/70 dark:bg-zinc-800/70 p-2 rounded-2xl border border-amber-100 dark:border-zinc-700/60 justify-between">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`flex-1 py-2 rounded-xl flex items-center justify-center transition-all ${
                    n <= rating ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-white/50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Star className={`w-5 h-5 ${n <= rating ? 'text-amber-500 fill-amber-500' : 'text-amber-200 dark:text-zinc-600'}`} />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-amber-800 dark:text-zinc-300 block mb-1">Topic</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-amber-200 dark:border-zinc-700 text-xs font-medium text-amber-900 dark:text-white bg-amber-50/40 dark:bg-zinc-800 focus:outline-none focus:border-amber-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-amber-800 dark:text-zinc-300 block mb-1">Branch</label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-amber-200 dark:border-zinc-700 text-xs font-medium text-amber-900 dark:text-white bg-amber-50/40 dark:bg-zinc-800 focus:outline-none focus:border-amber-500"
              >
                <option value="">General</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-amber-800 dark:text-zinc-300 block mb-1">Your Feedback</label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us what you loved or what we should improve..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 dark:border-zinc-700 bg-amber-50/30 dark:bg-zinc-800 text-amber-950 dark:text-white focus:border-amber-500 focus:outline-none text-sm resize-none"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold shadow-md rounded-xl"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4 mr-2" /> Submit Feedback</>}
          </Button>
        </motion.form>

        <div className="space-y-3">
          <h3 className="font-display text-base font-bold text-amber-900 dark:text-amber-100 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            Your Feedback Log ({feedbacks.length})
          </h3>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
            </div>
          ) : feedbacks.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 text-center border border-amber-100 dark:border-zinc-800 text-amber-600/70 dark:text-zinc-400 text-sm">
              You haven&apos;t submitted feedback yet.
            </div>
          ) : (
            feedbacks.map((fb) => (
              <div key={fb.id} className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-amber-100 dark:border-zinc-800 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className={`text-[10px] border-0 ${STATUS_STYLE[fb.status] || STATUS_STYLE.OPEN}`}>
                        {fb.status}
                      </Badge>
                      <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">{fb.category}</span>
                    </div>
                    <div className="flex items-center gap-0.5 mt-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={`w-3.5 h-3.5 ${n <= fb.rating ? 'text-amber-500 fill-amber-500' : 'text-amber-100 dark:text-zinc-700'}`} />
                      ))}
                    </div>
                  </div>
                  <span className="text-[11px] text-amber-500 dark:text-zinc-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {new Date(fb.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-sm text-amber-950 dark:text-zinc-100 leading-relaxed">{fb.comment}</p>

                {fb.responses?.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-amber-50 dark:border-zinc-800">
                    {fb.responses.map((res: any) => (
                      <div key={res.id} className="bg-amber-50/80 dark:bg-zinc-800/80 rounded-xl p-3 border border-amber-100 dark:border-zinc-700">
                        <div className="flex items-center justify-between text-[11px] text-amber-700 dark:text-amber-400 font-semibold mb-1">
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> {res.responderName}
                          </span>
                          <span>{new Date(res.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs text-amber-900 dark:text-zinc-200 leading-relaxed">{res.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
