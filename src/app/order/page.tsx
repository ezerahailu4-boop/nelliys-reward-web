'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ShoppingCart, Plus, Minus, X, Clock, MapPin, Star, Loader2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import BottomNav from '@/components/ui/BottomNav'
import { POINTS_PER_ETB } from '@/lib/constants'

const CATEGORY_EMOJI: Record<string, string> = {
  Breakfast: '🍳',
  Wraps: '🌯',
  Sandwiches: '🥪',
  Burgers: '🍔',
  Extras: '➕',
  Coffee: '☕',
  'Hot Coffee': '☕',
  'Cold Coffee': '🧊',
  Tea: '🍵',
  Drinks: '🥤',
  Pastries: '🥐',
  Food: '🍽️',
}

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  bonusPoints: number
}

interface Branch {
  id: string
  name: string
  address: string
}

type CartItem = MenuItem & { qty: number }

export default function OrderPage() {
  const { status } = useSession()
  const router = useRouter()
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [selectedBranch, setSelectedBranch] = useState('')
  const [loadingMenu, setLoadingMenu] = useState(true)
  const [category, setCategory] = useState('All')
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [orderedInfo, setOrderedInfo] = useState<{ orderNumber: string; pointsEarned: number } | null>(null)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => (r.ok ? r.json() : { products: [] })),
      fetch('/api/branches').then((r) => (r.ok ? r.json() : { branches: [] })),
    ])
      .then(([p, b]) => {
        setMenu(p.products || [])
        setBranches(b.branches || [])
        if (b.branches?.length) setSelectedBranch(b.branches[0].id)
      })
      .finally(() => setLoadingMenu(false))
  }, [])

  const categories = ['All', ...Array.from(new Set(menu.map((m) => m.category)))]
  const filtered = category === 'All' ? menu : menu.filter((m) => m.category === category)
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const cartBonusPoints = cart.reduce((s, i) => s + (i.bonusPoints || 0) * i.qty, 0)
  const cartPoints = Math.floor(cartTotal / POINTS_PER_ETB) + cartBonusPoints
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id)
      if (existing) return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c))
      return [...prev, { ...item, qty: 1 }]
    })
    toast.success(`${item.name} added!`, { duration: 1000 })
  }

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((c) => (c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c)).filter((c) => c.qty > 0)
    )
  }

  const placeOrder = async () => {
    if (cart.length === 0) return
    if (!selectedBranch) return toast.error('No branch available')
    setPlacing(true)
    try {
      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchId: selectedBranch,
          notes: notes.trim() || undefined,
          paymentMethod: 'cash',
          items: cart.map((i) => ({ productId: i.id, quantity: i.qty })),
        }),
      })
      const data = await res.json()
      if (!res.ok) return toast.error(data.error || 'Failed to place order')
      setOrderedInfo({
        orderNumber: data.order?.orderNumber || '',
        pointsEarned: data.pointsEarned ?? cartPoints,
      })
      setCart([])
      setNotes('')
      setShowCart(false)
    } catch {
      toast.error('Failed to place order')
    } finally {
      setPlacing(false)
    }
  }

  if (orderedInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border border-amber-100"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="font-display text-2xl font-bold text-amber-900 mb-2">Order Placed! 🎉</h2>
          {orderedInfo.orderNumber && (
            <p className="text-xs font-mono text-amber-600 mb-2">{orderedInfo.orderNumber}</p>
          )}
          <p className="text-amber-700/70 mb-2">Your order is being prepared. Pay on pickup.</p>
          <p className="text-amber-600 font-semibold mb-6">Earn {orderedInfo.pointsEarned} points when your order is completed.</p>
          <div className="flex gap-3">
            <Button onClick={() => setOrderedInfo(null)} variant="outline" className="flex-1 border-amber-300 text-amber-700">
              Order More
            </Button>
            <Link href="/dashboard" className="flex-1">
              <Button className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white">Dashboard</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  const activeBranch = branches.find((b) => b.id === selectedBranch)

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-amber-100">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 text-amber-700 hover:text-amber-900">
            <ArrowLeft className="w-5 h-5" /><span className="font-medium">Back</span>
          </Link>
          <h1 className="font-display text-lg font-bold text-amber-900">Order Ahead</h1>
          <button onClick={() => setShowCart(true)} className="relative w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-md">
            <ShoppingCart className="w-5 h-5 text-white" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full text-white text-xs font-bold flex items-center justify-center">{cartCount}</span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-5 pb-28">
        {/* Branch info */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl p-4 flex items-center gap-4 mb-5 shadow-lg"
        >
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-white">Skip the Queue</p>
            <p className="text-white/80 text-xs">Ready in ~10 mins • 1 pt per {POINTS_PER_ETB} ETB</p>
          </div>
          {branches.length > 1 ? (
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="bg-white/20 text-white text-xs font-medium rounded-xl px-2 py-1.5 border border-white/30 focus:outline-none"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id} className="text-amber-900">
                  {b.name}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-1 bg-white/20 rounded-xl px-2 py-1">
              <MapPin className="w-3 h-3 text-white" />
              <span className="text-white text-xs font-medium">{activeBranch?.name || 'Gazebo'}</span>
            </div>
          )}
        </motion.div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-hide">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${category === c ? 'bg-amber-500 text-white shadow-md' : 'bg-white text-amber-700 border border-amber-200 hover:border-amber-400'}`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Menu grid */}
        {loadingMenu ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-amber-700/70 text-sm">
            No menu items available right now.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((item, i) => {
              const inCart = cart.find((c) => c.id === item.id)
              const estPts = Math.floor(item.price / POINTS_PER_ETB) + (item.bonusPoints || 0)
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm hover:border-amber-300 hover:shadow-md transition-all flex flex-col"
                >
                  <div className="text-3xl mb-2">{CATEGORY_EMOJI[item.category] || '☕'}</div>
                  <p className="font-bold text-amber-900 text-sm leading-tight">{item.name}</p>
                  <p className="text-amber-500/70 text-xs mt-0.5 mb-2 leading-tight flex-1">{item.description}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-amber-800">{item.price} ETB</span>
                    <div className="flex items-center gap-0.5">
                      <Star className="w-3 h-3 text-amber-400 fill-current" />
                      <span className="text-amber-500 text-xs">+{estPts}</span>
                    </div>
                  </div>
                  {inCart ? (
                    <div className="flex items-center justify-between bg-amber-50 rounded-xl p-1">
                      <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-sm text-amber-700 hover:bg-amber-100">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-amber-900 text-sm">{inCart.qty}</span>
                      <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 bg-amber-500 rounded-lg flex items-center justify-center shadow-sm text-white hover:bg-amber-600">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <Button onClick={() => addToCart(item)} size="sm" className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs h-8 shadow-md">
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add
                    </Button>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}
      </main>

      {/* Floating cart bar */}
      {cartCount > 0 && !showCart && (
        <motion.div initial={{ y: 100 }} animate={{ y: 0 }} className="fixed bottom-20 left-4 right-4 max-w-md mx-auto z-40">
          <button
            onClick={() => setShowCart(true)}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-4 flex items-center justify-between shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                <ShoppingCart className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-bold">{cartCount} item{cartCount > 1 ? 's' : ''}</span>
            </div>
            <div className="text-right">
              <p className="text-white font-bold">{cartTotal} ETB</p>
              <p className="text-white/70 text-xs">+{cartPoints} pts</p>
            </div>
          </button>
        </motion.div>
      )}

      {/* Cart sheet */}
      <AnimatePresence>
        {showCart && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center p-4" onClick={() => setShowCart(false)}>
            <motion.div
              initial={{ y: 300, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 300, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-amber-100 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-amber-900">Your Order</h3>
                <button onClick={() => setShowCart(false)} className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center text-amber-700 hover:bg-amber-200">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto px-5 py-3 space-y-3">
                {cart.length === 0 ? (
                  <p className="text-center text-amber-500 py-8">Your cart is empty</p>
                ) : cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <span className="text-2xl">{CATEGORY_EMOJI[item.category] || '☕'}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-amber-900 text-sm">{item.name}</p>
                      <p className="text-amber-500 text-xs">{item.price} ETB each</p>
                    </div>
                    <div className="flex items-center gap-2 bg-amber-50 rounded-xl p-1">
                      <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-amber-700 shadow-sm">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-amber-900 text-sm w-4 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 bg-amber-500 rounded-lg flex items-center justify-center text-white shadow-sm">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-bold text-amber-800 text-sm w-16 text-right">{item.price * item.qty} ETB</p>
                  </div>
                ))}
              </div>

              <div className="px-5 py-3 border-t border-amber-50">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special instructions (optional)..."
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-amber-200 focus:border-amber-400 text-sm resize-none focus:outline-none"
                />
              </div>

              <div className="px-5 pb-5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-amber-700 font-medium">Total</span>
                  <span className="font-bold text-amber-900 text-lg">{cartTotal} ETB</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-amber-500">Points you&apos;ll earn</span>
                  <span className="text-green-600 font-bold">+{cartPoints} pts</span>
                </div>
                <Button
                  onClick={placeOrder}
                  disabled={placing || cart.length === 0}
                  className="w-full h-12 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold shadow-lg"
                >
                  {placing ? <Loader2 className="w-5 h-5 animate-spin" /> : `Place Order (Cash on Pickup) • ${cartTotal} ETB`}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <BottomNav />
    </div>
  )
}
