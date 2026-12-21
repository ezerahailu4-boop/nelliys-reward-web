'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Search, Coffee, Star, Crown, Gift, ShoppingBag, Loader2, Sparkles, Check } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { POINTS_PER_ETB, POINT_VALUE_ETB, GOLD_TOGO_DISCOUNT_PCT } from '@/lib/constants'

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  bonusPoints: number
  rewardPoints?: number
  previewOnly?: boolean
}

const CATEGORY_EMOJI: Record<string, string> = {
  Coffee: '☕',
  Drinks: '🥤',
  Tea: '🍵',
  Smoothies: '🥛',
  Juices: '🧃',
  Viennoiserie: '🥐',
  Pastries: '🍰',
  Breakfast: '🍳',
  Wraps: '🌯',
  Sandwiches: '🥪',
  Burgers: '🍔',
  Spaghetti: '🍝',
  Salads: '🥗',
  Extras: '✨',
}

export default function MenuPopupModal({
  open,
  onClose,
  userTier = 'BRONZE',
  userPoints = 0,
}: {
  open: boolean
  onClose: () => void
  userTier?: string
  userPoints?: number
}) {
  const { status } = useSession()
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'all' | 'points'>('all')
  const [redeemingId, setRedeemingId] = useState<string | null>(null)
  const [redeemedId, setRedeemedId] = useState<string | null>(null)

  useEffect(() => {
    if (!open || items.length > 0) return
    setLoading(true)
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => setItems(d.products || []))
      .finally(() => setLoading(false))
  }, [open, items.length])

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))]
  const filtered = items.filter((item) => {
    const matchCat = category === 'All' || item.category === category
    const matchSearch =
      !search.trim() ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase())
    const matchMode = viewMode === 'all' || (item.rewardPoints && item.rewardPoints > 0)
    return matchCat && matchSearch && matchMode
  })

  const isGoldOrVip = ['GOLD', 'VIP'].includes(userTier)

  const handleRedeem = async (item: MenuItem) => {
    if (status !== 'authenticated') {
      toast.info('Please sign in to redeem menu items with points')
      return
    }
    if (item.previewOnly) {
      toast.info('Ask staff to sync menu items in Admin before redeeming')
      return
    }
    if (!item.rewardPoints || userPoints < item.rewardPoints) {
      toast.error(`Need ${item.rewardPoints?.toLocaleString()} pts to redeem`)
      return
    }
    setRedeemingId(item.id)
    try {
      const res = await fetch('/api/rewards/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rewardId: item.id }),
      })
      const data = await res.json()
      if (!res.ok) return toast.error(data.error || 'Could not redeem')
      setRedeemedId(item.id)
      toast.success(`Redeemed! Voucher: ${data.reward?.code}`)
      setTimeout(() => setRedeemedId(null), 3000)
    } catch {
      toast.error('Redemption failed')
    } finally {
      setRedeemingId(null)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-zinc-950/70 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-5"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 30 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-zinc-950 rounded-t-3xl sm:rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl border border-amber-200/70 dark:border-zinc-800 overflow-hidden"
          >
            {/* Header */}
            <div className="relative bg-gradient-to-br from-amber-950 via-amber-900 to-orange-900 px-5 py-5 text-white overflow-hidden">
              <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center shadow-inner">
                    <Coffee className="w-5 h-5 text-amber-200" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                      Nelliy&apos;s Menu &amp; Point Pricing
                    </h2>
                    <p className="text-amber-200/85 text-xs mt-0.5">
                      Earn <strong>1 pt / {POINTS_PER_ETB} ETB</strong> · 1,000 pts ≈{' '}
                      <strong>{Math.round(1000 * POINT_VALUE_ETB)} ETB</strong> reward value
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Perk & Mode Switcher */}
            <div className="px-5 py-3 bg-amber-50/80 dark:bg-zinc-900 border-b border-amber-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-100 font-medium">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Crown className="w-3.5 h-3.5" />
                </span>
                <span>
                  <strong>Gold &amp; VIP Perk:</strong> {GOLD_TOGO_DISCOUNT_PCT}% off all <strong>TO-GO</strong> orders
                  {isGoldOrVip && (
                    <span className="ml-1.5 px-2 py-0.5 rounded-full bg-green-500/15 text-green-700 dark:text-green-400 font-bold text-[10px]">
                      Active
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center bg-white dark:bg-zinc-800 rounded-xl p-1 border border-amber-200/70 dark:border-zinc-700 shadow-sm">
                <button
                  onClick={() => setViewMode('all')}
                  className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                    viewMode === 'all'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                      : 'text-amber-800 dark:text-zinc-300'
                  }`}
                >
                  All Items
                </button>
                <button
                  onClick={() => setViewMode('points')}
                  className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                    viewMode === 'points'
                      ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-sm'
                      : 'text-amber-800 dark:text-zinc-300'
                  }`}
                >
                  Point Prices
                </button>
              </div>
            </div>

            {/* Search & Categories */}
            <div className="px-5 pt-3.5 pb-2.5 space-y-2.5 border-b border-amber-100/70 dark:border-zinc-800 bg-white dark:bg-zinc-950">
              <div className="relative">
                <Search className="w-4 h-4 text-amber-500/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search coffee, wraps, sandwiches, pastries..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-amber-200/80 dark:border-zinc-800 bg-amber-50/40 dark:bg-zinc-900 text-amber-950 dark:text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      category === cat
                        ? 'bg-amber-900 dark:bg-amber-500 text-white shadow-sm'
                        : 'bg-amber-50 dark:bg-zinc-900 text-amber-800 dark:text-zinc-300 border border-amber-200/50 dark:border-zinc-800 hover:bg-amber-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {cat !== 'All' && <span>{CATEGORY_EMOJI[cat] || '☕'}</span>}
                    <span>{cat}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Item Grid */}
            <div className="flex-1 overflow-y-auto p-5 bg-gradient-to-b from-amber-50/20 to-white dark:from-zinc-950 dark:to-zinc-950">
              {loading ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-12 text-amber-700/60 dark:text-zinc-400 text-sm">
                  No menu items match your filter.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {filtered.map((item) => {
                    const earnPts = Math.floor(item.price / POINTS_PER_ETB) + (item.bonusPoints || 0)
                    const goldTogoPrice = Math.round(item.price * (1 - GOLD_TOGO_DISCOUNT_PCT / 100))
                    const canRedeem =
                      status === 'authenticated' &&
                      !item.previewOnly &&
                      Boolean(item.rewardPoints) &&
                      userPoints >= (item.rewardPoints || 0)
                    const justRedeemed = redeemedId === item.id

                    return (
                      <div
                        key={item.id}
                        className="group rounded-2xl p-4 border border-amber-100 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 hover:border-amber-300 dark:hover:border-amber-700/70 hover:shadow-lg hover:shadow-amber-900/5 transition-all flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-zinc-800 flex items-center justify-center text-xl flex-shrink-0">
                                {CATEGORY_EMOJI[item.category] || '☕'}
                              </div>
                              <div className="min-w-0">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400">
                                  {item.category}
                                </span>
                                <h3 className="font-bold text-amber-950 dark:text-white text-sm leading-snug">
                                  {item.name}
                                </h3>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="font-extrabold text-amber-900 dark:text-amber-200 text-sm">
                                {item.price} ETB
                              </p>
                              <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                                Gold TO-GO: {goldTogoPrice} ETB
                              </p>
                            </div>
                          </div>
                          {item.description && (
                            <p className="text-xs text-amber-800/65 dark:text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-amber-100/70 dark:border-zinc-800">
                          <div className="flex items-center gap-1.5 flex-wrap text-xs">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-semibold text-[11px]">
                              <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> +{earnPts} earn
                            </span>
                            {item.rewardPoints && item.rewardPoints > 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold text-[11px] border border-purple-200/50 dark:border-purple-800/50">
                                <Gift className="w-3 h-3" /> {item.rewardPoints.toLocaleString()} pts
                              </span>
                            ) : null}
                          </div>

                          {item.rewardPoints && item.rewardPoints > 0 && status === 'authenticated' && !item.previewOnly && (
                            <button
                              onClick={() => handleRedeem(item)}
                              disabled={!canRedeem || redeemingId === item.id}
                              className={`text-[11px] font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 ${
                                justRedeemed
                                  ? 'bg-emerald-600 text-white'
                                  : canRedeem
                                    ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm'
                                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed'
                              }`}
                            >
                              {justRedeemed ? (
                                <><Check className="w-3 h-3" /> Done</>
                              ) : redeemingId === item.id ? (
                                '...'
                              ) : canRedeem ? (
                                'Redeem'
                              ) : (
                                'Need pts'
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-amber-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-zinc-300">
                <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>
                  {status === 'authenticated'
                    ? `Balance: ${userPoints.toLocaleString()} pts (≈ ${Math.round(userPoints * POINT_VALUE_ETB).toLocaleString()} ETB value)`
                    : 'Sign up free to earn 100 welcome points and redeem menu items!'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {status === 'authenticated' ? (
                  <Link
                    href="/order"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-md hover:opacity-95"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Order Ahead (TO-GO)
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-md hover:opacity-95"
                  >
                    Join &amp; Earn 100 Pts
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
