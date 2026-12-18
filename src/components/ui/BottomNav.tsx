'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { Home, Camera, ShoppingBag, Gift, User } from 'lucide-react'

const NAV_ITEMS = [
  { icon: Home,        label: 'Home',    href: '/dashboard' },
  { icon: ShoppingBag, label: 'Order',   href: '/order' },
  { icon: Camera,      label: 'Receipt', href: '/upload' },
  { icon: Gift,        label: 'Rewards', href: '/rewards' },
  { icon: User,        label: 'Profile', href: '/profile' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-pb pointer-events-none">
      <div className="max-w-md mx-auto px-3 pb-3 pointer-events-auto">
        <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl rounded-2xl shadow-[0_12px_40px_-10px_rgba(120,53,15,0.25)] border border-amber-200/70 dark:border-zinc-700/80 px-1.5 py-1.5">
          <div className="flex items-center justify-around gap-1">
            {NAV_ITEMS.map(({ icon: Icon, label, href }) => {
              const active = pathname === href
              return (
                <Link key={href} href={href} className="flex-1">
                  <div className="flex flex-col items-center gap-0.5 py-1 relative">
                    <div
                      className={`relative flex items-center justify-center w-11 h-8 rounded-xl transition-colors duration-200 ${
                        active ? '' : 'hover:bg-amber-50 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="nav-pill"
                          className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl shadow-md shadow-amber-500/30"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <Icon
                        className={`w-[18px] h-[18px] relative z-10 transition-colors duration-200 ${
                          active ? 'text-white' : 'text-amber-600/75 dark:text-zinc-400'
                        }`}
                        strokeWidth={active ? 2.4 : 1.9}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-semibold tracking-wide transition-colors duration-200 ${
                        active ? 'text-amber-700 dark:text-amber-400' : 'text-amber-700/60 dark:text-zinc-400'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
