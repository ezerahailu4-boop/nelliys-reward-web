'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { 
  Coffee, 
  Gift, 
  Star, 
  MapPin, 
  Phone, 
  Mail,
  ArrowRight,
  ChevronDown,
  Camera,
  Users,
  TrendingUp,
  Award,
  Clock,
  CheckCircle,
  Sparkles,
  Zap,
  Crown,
  Wallet,
  Globe,
  Smartphone,
  ExternalLink,
  Trophy,
  Medal,
  Gem,
  Flame,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import KnifeNavbar from '@/components/KnifeNavbar'
import { LANGUAGES } from '@/lib/constants'

const LANG_OPTIONS = [...LANGUAGES]

const translations = {
  en: {
    heroTitle: "Nelliy's Coffee",
    heroSubtitle: "Upload your receipt after a visit and earn 1 point for every 30 ETB spent.",
    scanEarn: "Upload a Receipt",
    scanDesc: "Upload a clear photo of your receipt after your visit. Points are added after approval.",
    uploadReceipt: "Upload Receipt",
    uploadDesc: "Upload your receipt and earn points automatically with AI-powered OCR",
    rewards: "Rewards",
    rewardsDesc: "Redeem your hard-earned points for free coffees, pastries & more",
    orderAhead: "Order Ahead",
    orderAheadDesc: "Order your favorite coffee before you arrive",
    howItWorks: "How It Works",
    step1Title: "Upload your receipt",
    step1Desc: "Take a clear photo of your receipt and submit it for review.",
    step2Title: "Earn Points",
    step2Desc: "Earn 1 point for every 30 ETB spent. Higher tiers earn more.",
    step3Title: "Redeem Rewards",
    step3Desc: "Use points for free drinks & treats",
    tiers: "Membership Tiers",
    bronze: "Bronze",
    silver: "Silver",
    gold: "Gold",
    vip: "VIP",
    features: "Why Choose Nelliy's?",
    feature1: "1 point per 30 ETB spent",
    feature2: "Earn up to 2x points as your tier grows",
    feature3: "150 birthday bonus points",
    feature4: "200 points for each eligible referral",
    feature5: "Upload receipts to collect points",
    feature6: "Redeem rewards starting at 1,000 points",
    download: "Download App",
    branches: "Our Location",
    contact: "Contact Us",
    language: "Language",
  },
  am: {
    heroTitle: "ነሊይ'ስ ቡና",
    heroSubtitle: "\u12f0\u1228\u1230\u130d\u12ce\u1295 \u12ed\u120b\u12a9\u1364 \u1260\u12a5\u12eb\u1295\u12f3\u1295\u12f1 30 \u1265\u122d \u12c8\u1305 1 \u1290\u1325\u1265 \u12eb\u1308\u129b\u1209\u1362",
    scanEarn: "\u12f0\u1228\u1230\u130d \u12ed\u120b\u12a9",
    scanDesc: "\u12a8\u1309\u1265\u129d\u1275\u12ce \u1260\u128b\u120b \u1320\u1290\u133d \u12eb\u1208 \u12f0\u1228\u1230\u130d \u134e\u1276 \u12ed\u120b\u12a9\u1362 \u12a8\u1338\u12f0\u1240 \u1260\u128b\u120b \u1290\u1325\u1266\u127d \u12ed\u1328\u121d\u122b\u1209\u1362",
    uploadReceipt: "ደረሰጎት ላይስድ",
    uploadDesc: "ደረሰጎትዎን ላይስድን እና AI-powered OCR በራስ-ሰር ነጥብ ያገኛሉ",
    rewards: "ሽልማቶች",
    rewardsDesc: "ነጥቦችዎን ለነጻ ቡና፣ ፓስትሪ እና ሌሎች ይቀይሩ",
    orderAhead: "በፊት ይዘዙ",
    orderAheadDesc: "ከመምጣትዎ በፊት የሚወዷትን ቡና ይዘዙ",
    howItWorks: "እንዴት ይሰራል?",
    step1Title: "\u12f0\u1228\u1230\u130d \u12ed\u120b\u12a9",
    step1Desc: "\u1320\u1290\u133d \u12eb\u1208 \u12f0\u1228\u1230\u130d \u134e\u1276 \u12a0\u1295\u1235\u1270\u12cd \u1208\u132d\u121d\u1308\u121b \u12eb\u1235\u1308\u1261\u1362",
    step2Title: "ነጥብ ያገኛሉ",
    step2Desc: "\u1260\u12a5\u12eb\u1295\u12f3\u1295 30 \u1265\u122d \u12c8\u1305 1 \u1290\u1325\u1265 \u12eb\u1308\u129b\u1209\u1362 \u12a8\u134d\u1270\u129b \u12f0\u1228\u1303\u12ce\u127d \u1270\u1328\u121b\u122a \u1290\u1325\u1265 \u12eb\u1308\u129b\u1209\u1362",
    step3Title: "ሽልማት ተቀበል",
    step3Desc: "ነጻ መጠጦች እና መክሰስ ለመስጠት ነጥብ ይጠቀሙ",
    tiers: "አባልነት ደረጃዎች",
    bronze: "Bronze",
    silver: "Silver",
    gold: "Gold",
    vip: "VIP",
    features: "ነሊይ'ስን ለምን ይምረጡ?",
    feature1: "\u1260\u12a5\u12eb\u1295\u12f3\u1295 30 \u1265\u122d \u12c8\u1305 1 \u1290\u1325\u1265",
    feature2: "\u1260\u12a8\u134d\u1270\u129b \u12f0\u1228\u1303 \u1270\u1328\u121b\u122a \u1290\u1325\u1265 \u12eb\u1308\u129b\u1209",
    feature3: "150 \u12e8\u120d\u12f0\u1275 \u1240\u1295 \u1266\u1290\u1235 \u1290\u1325\u1266\u127d",
    feature4: "\u1245\u122d\u1265 \u1260\u121a\u1218\u1208\u12a8\u1275 \u12a5\u12ab\u120d 200 \u1290\u1325\u1266\u127d",
    feature5: "\u1290\u1325\u1265 \u1208\u121b\u130d\u1298\u1275 \u12f0\u1228\u1230\u130d \u12ed\u120b\u12a9",
    feature6: "\u1290\u1325\u1265 \u1208\u1218\u1240\u1260\u120d \u12a8 1,000 \u1290\u1325\u1266\u127d \u12e8\u120d\u1245 \u120d\u12e9\u127d\u1295 \u12ed\u1218\u120d\u12a8\u1271",
    download: "አፕሊኬሽን ያውርዱ",
    branches: "አካባቢያችን",
    contact: "ያግኙን",
    language: "ቋንቋ",
  },
  or: {
    heroTitle: "Nelliy's Coffee",
    heroSubtitle: "Rasiidii kee ergi; birrii 30 hundaaf qabxii 1 argadhu.",
    scanEarn: "Rasiidii Ergi",
    scanDesc: "Daawwannaa kee booda suuraa rasiidii ifa ta'e ergi. Qabxiin erga mirkanaa'ee booda ni dabalama.",
    uploadReceipt: "Galmee Booduu",
    uploadDesc: "Galmee kee boduu fi AI OCRtti qabda argachuuf",
    rewards: "Qabda",
    rewardsDesc: "Qabda kee fayyadamiin dhugaatii bilisaa fi wantoota biraa argachuuf",
    orderAhead: "Dursee Order",
    orderAheadDesc: "Furmaata kee yeroo dhufuun dursee order goi",
    howItWorks: "Akkaataa ishee",
    step1Title: "Rasiidii ergi",
    step1Desc: "Suuraa rasiidii ifa ta'e kaasiitii qorannooaf ergi.",
    step2Title: "Qabda Argachuu",
    step2Desc: "Birrii 30 hundaaf qabxii 1 argadhu. Sadarkaa ol-aanaa irratti qabxii dabalataa argadhu.",
    step3Title: "Qabda Fayyadami",
    step3Desc: "Qabda fayyadamiin dhugaatii bilisaa fi wantoota biraa argachuuf",
    tiers: "Giddugaleessa",
    bronze: "Bronze",
    silver: "Silver",
    gold: "Gold",
    vip: "VIP",
    features: "Maaliif Nelliy's filattu?",
    feature1: "Birrii 30 hundaaf qabxii 1",
    feature2: "Sadarkaan kee ol kaanaan qabxii dabalataa argadhu.",
    feature3: "Qabxii bonus guyyaa dhalootaa 150",
    feature4: "Hiriyyaa ulaagaa guutu tokkoof qabxii 200",
    feature5: "Qabxii argachuuf rasiidii ergi",
    feature6: "Badhaasa qabxii 1,000 irraa jalqabu fudhadhu",
    download: "App boodi",
    branches: "Bakka Keenya",
    contact: "Nu qunnami",
    language: "Afaan",
  },

}

import dynamic from 'next/dynamic'
import MenuPopupModal from '@/components/MenuPopupModal'

const NelliyMap = dynamic(() => import('@/components/ui/NelliyMap'), { ssr: false })

const GOOGLE_REVIEW_URL = 'https://www.google.com/maps/place/Nelliy%27s+Coffee/@9.0012867,38.7672743,3a,75y,90t/data=!3m8!1e2!3m6!1sCIABIhC1snQdltRynRnnEDKZgB11!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAHVAweqBodE_O19FkhdZYXCmpyG465nOROVlhp66yD0_AfkblhukvbPrjtD7x6SNKSnLpbIDecly1Q8BD_Vf8Q3tC-Dggf0kVd0N7cZJGvl-Guk0-HW7V1gwqGCMKz9xaij-ONOaP743mWH3a7yl%3Dw203-h270-k-no!7i3464!8i4618!4m7!3m6!1s0x164b850055638aad:0xfeef3167f87e10e3!8m2!3d9.0012587!4d38.7673834!10e5!16s%2Fg%2F11yjl_9sly'

export default function HomePage() {
  const [lang, setLangState] = useState('en')
  const [menuModalOpen, setMenuModalOpen] = useState(false)
  const reducedMotion = useReducedMotion()
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const t = translations[lang as keyof typeof translations]

  const setLang = (code: string) => {
    setLangState(code)
    localStorage.setItem('nelliy_lang', code)
    localStorage.setItem('nelliy-lang', code)
  }

  useEffect(() => {
    const saved = localStorage.getItem('nelliy_lang') || localStorage.getItem('nelliy-lang')
    if (saved && translations[saved as keyof typeof translations]) setLangState(saved)
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/leaderboard/public', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled) setLeaderboard(Array.isArray(data?.leaderboard) ? data.leaderboard : [])
      } catch {
        if (!cancelled) setLeaderboard([])
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300" dir="ltr">
      {/* Knife Navbar */}
      <KnifeNavbar lang={lang} setLang={setLang} labels={{ howItWorks: t.howItWorks, tiers: t.tiers, contact: t.contact }} />


      {/* Hero Section */}
      <section className="relative min-h-[min(900px,100svh)] flex items-center pt-20 overflow-hidden">

        {/* === BACKGROUND PHOTO (back1.jpg) with Ken Burns zoom === */}
        <motion.div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(/back1.jpg)' }}
          initial={{ scale: 1 }}
          animate={{ scale: reducedMotion ? 1 : 1.08 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 20, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
        />

        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

        {/* === CONTENT === */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-0">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left — Text */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="text-center lg:text-left"
            >
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Badge className="bg-amber-500/20 backdrop-blur-sm text-amber-300 border-amber-400/30 mb-5 px-4 py-1.5 text-sm">
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  Addis Ababa's Finest Coffee
                </Badge>
              </motion.div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold text-white mb-5 leading-none drop-shadow-2xl break-words">
                {t.heroTitle}
              </h1>

              <p className="text-lg sm:text-xl text-white/75 mb-10 max-w-lg leading-relaxed">
                {t.heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href="/upload" aria-label="Upload a receipt to earn points">
                  <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 transition-all group px-8">
                    <Camera className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                    {t.scanEarn}
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" className="bg-white/10 backdrop-blur-md border border-white/30 text-white hover:bg-white/20 transition-all px-8">
                    Join Free
                  </Button>
                </Link>
                <Button
                  size="lg"
                  type="button"
                  onClick={() => setMenuModalOpen(true)}
                  className="bg-amber-950/70 backdrop-blur-md border border-amber-400/40 text-amber-100 hover:bg-amber-900/80 transition-all px-6"
                >
                  <Coffee className="w-4 h-4 mr-2" />
                  Menu &amp; Points
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-2">
                <p className="rounded-full border border-white/20 bg-black/25 px-4 py-2 text-sm font-medium text-white/85 backdrop-blur-sm">
                  1 pt / 30 ETB · 1,000 pts ≈ 80 ETB value
                </p>
                <p className="rounded-full border border-yellow-400/30 bg-yellow-500/20 px-4 py-2 text-sm font-medium text-yellow-200 backdrop-blur-sm">
                  👑 Gold Tier: 10% Off TO-GO
                </p>
              </div>
            </motion.div>

            {/* Right — Glassmorphic Loyalty & Menu Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.25 }}
              className="hidden lg:block"
            >
              <div className="bg-black/45 backdrop-blur-xl border border-white/15 rounded-3xl p-6 shadow-2xl max-w-md ml-auto space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-amber-300 text-xs font-bold uppercase tracking-widest">Loyalty Snapshot</p>
                    <h3 className="font-display text-2xl font-bold text-white mt-0.5">Every Sip Counts</h3>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
                    <Crown className="w-6 h-6 text-white" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
                    <p className="text-white/60 text-xs">Earn Rate</p>
                    <p className="text-white font-bold text-lg mt-0.5">1 pt / 30 ETB</p>
                    <p className="text-amber-300/90 text-[11px]">Up to 2× on VIP</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
                    <p className="text-white/60 text-xs">Point Value</p>
                    <p className="text-white font-bold text-lg mt-0.5">1,000 pts</p>
                    <p className="text-emerald-300 text-[11px]">≈ 80 ETB Espresso</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-400/30 p-4 flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-yellow-300 flex-shrink-0" />
                  <div>
                    <p className="text-white font-semibold text-sm">Gold Tier Perk: 10% Off TO-GO</p>
                    <p className="text-white/75 text-xs">Automatic discount on every TO-GO order at Gold &amp; VIP.</p>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <Button
                    type="button"
                    onClick={() => setMenuModalOpen(true)}
                    className="flex-1 bg-white text-amber-950 hover:bg-amber-50 font-bold"
                  >
                    <Coffee className="w-4 h-4 mr-2" /> Open Menu Pop-Up
                  </Button>
                  <Link href="/register" className="flex-1">
                    <Button variant="outline" className="w-full border-white/30 bg-white/5 text-white hover:bg-white/15 font-semibold">
                      Get 100 Pts
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
        >
          <span className="text-white/40 text-xs tracking-widest uppercase">Scroll</span>
          <motion.div
            animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
            transition={reducedMotion ? { duration: 0 } : { duration: 1.5, repeat: Infinity }}
          >
            <ChevronDown className="w-6 h-6 text-white/40" />
          </motion.div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="bg-amber-100 text-amber-700 mb-4">
              <Zap className="w-3 h-3 mr-1" />
              Easy Steps
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-amber-900 dark:text-amber-100">
              {t.howItWorks}
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Camera, title: t.step1Title, desc: t.step1Desc, number: '01' },
              { icon: Wallet, title: t.step2Title, desc: t.step2Desc, number: '02' },
              { icon: Gift, title: t.step3Title, desc: t.step3Desc, number: '03' },
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-zinc-900 dark:to-zinc-800 rounded-2xl p-8 text-center border border-amber-100 dark:border-zinc-700 hover:border-amber-200 transition-all hover:shadow-xl"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-6xl font-display font-bold text-amber-200 absolute top-4 right-4">
                    {step.number}
                  </div>
                  <h3 className="font-display text-xl font-bold text-amber-900 dark:text-amber-100 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-amber-700/70 dark:text-amber-200/80">
                    {step.desc}
                  </p>
                </div>
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="w-8 h-8 text-amber-300" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Tiers */}
      <section id="tiers" className="py-20 bg-gradient-to-b from-amber-50 to-orange-50 dark:from-zinc-950 dark:to-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="bg-orange-100 text-orange-700 mb-4">
              <Crown className="w-3 h-3 mr-1" />
              Exclusive Benefits
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-amber-900 dark:text-amber-100">
              {t.tiers}
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { tier: t.bronze, color: 'from-amber-700 to-amber-900', points: '0–5,000', multiplier: '1× points', benefits: ['Birthday bonus points'], icon: Medal },
              { tier: t.silver, color: 'from-gray-400 to-gray-600', points: '5,001–20,000', multiplier: '1.25× points', benefits: ['Free add-on monthly', 'Birthday bonus points'], icon: Star },
              { tier: t.gold, color: 'from-yellow-500 to-amber-700', points: '20,001–49,999', multiplier: '1.5× points', benefits: ['10% off all TO-GO orders', '2 free add-ons monthly', 'Priority support', 'Birthday bonus points'], icon: Crown },
              { tier: t.vip, color: 'from-purple-600 to-pink-700', points: '50,000+', multiplier: '2× points', benefits: ['10% off all TO-GO orders', 'Unlimited free add-ons', 'Exclusive VIP events', 'Dedicated support'], icon: Gem },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className={`relative bg-gradient-to-br ${item.color} rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1`}
              >
                {i === 3 && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-purple-600">
                    <Flame className="w-3 h-3 mr-1" />
                    Most Exclusive
                  </Badge>
                )}
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <item.icon className="w-8 h-8" />
                  </div>
                  <h3 className="font-display text-2xl font-bold mb-2">{item.tier}</h3>
                  <div className="text-white/85 text-sm mb-2">{item.points} points</div>
                  <p className="font-semibold text-white mb-4">{item.multiplier}</p>
                  <ul className="space-y-2 text-sm text-white/90">
                    {item.benefits.map((benefit, j) => (
                      <li key={j} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-white/70" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border border-amber-200 bg-white/80 p-5 text-center text-amber-900 shadow-sm dark:border-amber-900 dark:bg-zinc-900 dark:text-amber-100">
            <p className="font-semibold">Transparent Point Value: 1 pt per 30 ETB · 1,000 pts ≈ 80 ETB</p>
            <p className="mt-1 text-sm text-amber-800 dark:text-amber-200">Free espresso: 1,000 points · Free croissant: 1,200 points · Free cappuccino: 1,500 points</p>
            <div className="mt-3 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => setMenuModalOpen(true)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg px-4 font-semibold text-amber-800 underline underline-offset-4 dark:text-amber-200"
              >
                Browse Menu &amp; Point Prices
              </button>
              <Link href="/rewards" className="inline-flex min-h-11 items-center justify-center rounded-lg px-4 font-semibold text-amber-800 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 dark:text-amber-200">
                View reward options
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="bg-amber-100 text-amber-700 mb-4">
              <Award className="w-3 h-3 mr-1" />
              Benefits
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-amber-900 dark:text-amber-100">
              {t.features}
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Video */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-amber-500/10 rounded-3xl blur-2xl" />
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-amber-100 aspect-video">
                <video
                  autoPlay={!reducedMotion}
                  muted
                  loop={!reducedMotion}
                  playsInline
                  poster="/back1.jpg"
                  className="w-full h-full object-cover"
                  src="/back.mp4"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <div className="bg-black/55 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/10 flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Coffee className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">Nelliy's Coffee</p>
                      <p className="text-white/60 text-xs">Gazebo, Addis Ababa</p>
                    </div>
                    <span className="ml-auto text-xs font-medium text-white/85">Addis Ababa</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Features grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: TrendingUp, text: t.feature1 },
                { icon: Star, text: t.feature2 },
                { icon: Gift, text: t.feature3 },
                { icon: Users, text: t.feature4 },
                { icon: Clock, text: t.feature5 },
                { icon: Smartphone, text: t.feature6 },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-4 p-5 bg-amber-50 dark:bg-zinc-900 rounded-xl border border-amber-100 dark:border-zinc-700 hover:border-amber-300 hover:shadow-md transition-all"
                >
                  <div className="w-11 h-11 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-amber-900 dark:text-amber-100 font-medium text-sm">{item.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Leaderboard Section */}
      <section id="leaderboard" className="py-20 bg-gradient-to-b from-amber-900 via-amber-800 to-orange-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-yellow-400/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-orange-400/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-white/10 text-amber-300 border-white/20 mb-4">
              <Trophy className="w-3 h-3 mr-1" /> Hall of Fame
            </Badge>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white mb-3">Top Coffee Earners</h2>
            <p className="text-amber-300/80 max-w-md mx-auto">Our most loyal members. Earn points, climb the ranks.</p>
          </div>

          {leaderboard.length === 0 ? (
            <div className="text-center py-16">
              <Trophy className="w-16 h-16 text-amber-400/40 mx-auto mb-4" />
              <p className="text-amber-300">No members yet — be the first!</p>
              <Link href="/register" className="inline-block mt-4">
                <Button className="bg-white text-amber-700 hover:bg-amber-50">Join Now</Button>
              </Link>
            </div>
          ) : (
            <>
              {/* Podium */}
              {leaderboard.length >= 3 && (
                <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  className="flex items-end justify-center gap-4 mb-10 max-w-lg mx-auto">
                  {/* 2nd */}
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-16 h-16 bg-gradient-to-br from-slate-300 to-slate-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-xl ring-4 ring-slate-300/30">
                      {leaderboard[1]?.name?.[0]?.toUpperCase()}
                    </div>
                    <p className="text-white font-semibold text-sm truncate w-full text-center">{leaderboard[1]?.name?.split(' ')[0]}</p>
                    <p className="text-amber-300 text-xs">{leaderboard[1]?.points?.toLocaleString()} pts</p>
                    <div className="bg-gradient-to-b from-slate-300 to-slate-500 h-24 w-full rounded-t-2xl flex flex-col items-center justify-center shadow-xl">
                      <Medal className="w-5 h-5 text-white mb-1" />
                      <span className="text-white font-bold text-sm">2nd</span>
                    </div>
                  </div>
                  {/* 1st */}
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <motion.div animate={reducedMotion ? undefined : { y: [0, -8, 0] }} transition={reducedMotion ? { duration: 0 } : { duration: 3, repeat: Infinity }}
                      className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-2xl ring-4 ring-yellow-400/50">
                      {leaderboard[0]?.name?.[0]?.toUpperCase()}
                    </motion.div>
                    <p className="text-white font-bold truncate w-full text-center">{leaderboard[0]?.name?.split(' ')[0]}</p>
                    <p className="text-yellow-300 text-sm font-bold">{leaderboard[0]?.points?.toLocaleString()} pts</p>
                    <div className="bg-gradient-to-b from-yellow-400 to-amber-500 h-36 w-full rounded-t-2xl flex flex-col items-center justify-center shadow-2xl">
                      <Crown className="w-7 h-7 text-white mb-1" />
                      <span className="text-white font-bold">1st</span>
                    </div>
                  </div>
                  {/* 3rd */}
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-14 h-14 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-xl ring-4 ring-amber-600/30">
                      {leaderboard[2]?.name?.[0]?.toUpperCase()}
                    </div>
                    <p className="text-white font-semibold text-sm truncate w-full text-center">{leaderboard[2]?.name?.split(' ')[0]}</p>
                    <p className="text-amber-300 text-xs">{leaderboard[2]?.points?.toLocaleString()} pts</p>
                    <div className="bg-gradient-to-b from-amber-600 to-amber-800 h-16 w-full rounded-t-2xl flex flex-col items-center justify-center shadow-xl">
                      <Award className="w-4 h-4 text-white mb-0.5" />
                      <span className="text-white font-bold text-sm">3rd</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Ranks 4-5 preview */}
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="space-y-2 max-w-lg mx-auto mb-8">
                {leaderboard.slice(3, 5).map((u, i) => (
                  <div key={u.id} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-3 border border-white/10">
                    <span className="text-amber-400 font-bold w-8">#{i + 4}</span>
                    <div className="w-9 h-9 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <p className="flex-1 text-white font-medium truncate">{u.name}</p>
                    <span className="text-amber-300 font-bold text-sm">{u.points?.toLocaleString()} pts</span>
                  </div>
                ))}
              </motion.div>

              <div className="text-center">
                <Link href="/leaderboard">
                  <Button size="lg" className="bg-white text-amber-800 hover:bg-amber-50 font-bold shadow-2xl px-10">
                    <Trophy className="w-4 h-4 mr-2" />
                    View Full Leaderboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Rate Us on Google */}
      <section id="rate-us" className="py-20 bg-gradient-to-b from-orange-50 to-amber-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-amber-100 text-amber-700 mb-4">
              <Star className="w-3 h-3 mr-1" />
              Earn Points
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-amber-900 mb-4">
              Rate Us on Google
            </h2>
            <p className="text-amber-700/70 text-lg max-w-xl mx-auto">
              Share an honest review of your visit and claim <span className="font-bold text-amber-600">100 bonus points</span>.
            </p>
          </div>

          {/* Review CTA Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl p-8 shadow-2xl border border-amber-100 mb-10"
          >
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Stars visual */}
              <div className="flex-shrink-0 text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-3 shadow-xl">
                  <Star className="w-12 h-12 text-white fill-white" />
                </div>
                <p className="text-amber-700 text-sm mt-2 font-medium">Review Nelliy&apos;s Coffee</p>
              </div>

              {/* Steps */}
              <div className="flex-1">
                <h3 className="font-display text-2xl font-bold text-amber-900 mb-4">How to claim your 100 points</h3>
                <div className="space-y-3">
                  {[
                    { step: '1', text: 'Sign in to your Nelliy\'s account' },
                    { step: '2', text: 'Click the button below to open Google Maps' },
                    { step: '3', text: 'Leave an honest review based on your experience' },
                    { step: '4', text: 'Come back and submit your Google username to claim points' },
                  ].map(item => (
                    <div key={item.step} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                        <span className="text-white font-bold text-xs">{item.step}</span>
                      </div>
                      <p className="text-amber-800 text-sm">{item.text}</p>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mt-6">
                  <a
                    href={GOOGLE_REVIEW_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    <Star className="w-5 h-5 fill-white" />
                    Write a Google Review
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <Link href="/login">
                    <Button variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50 h-12 px-6">
                      Claim My 100 Points
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl overflow-hidden shadow-2xl border-4 border-amber-100"
          >
            <div className="bg-amber-50 px-6 py-4 flex items-center gap-3 border-b border-amber-100">
              <MapPin className="w-5 h-5 text-amber-600" />
              <div>
                <p className="font-bold text-amber-900">Nelliy's Coffee</p>
                <p className="text-amber-600 text-sm">Gazebo, Addis Ababa, Ethiopia</p>
              </div>
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto flex items-center gap-1 text-amber-600 hover:text-amber-800 text-sm font-medium"
              >
                Open in Maps <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <NelliyMap />
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-600 to-orange-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
              Start Earning Today!
            </h2>
            <p className="text-white/80 max-w-2xl mx-auto mb-6">
              Create a free account to collect points and redeem rewards at Nelliy&apos;s Coffee in Addis Ababa.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="bg-white text-amber-700 hover:bg-amber-50 shadow-xl">
                  Create Free Account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <Badge className="bg-amber-100 text-amber-700 mb-4">
                <Phone className="w-3 h-3 mr-1" />
                Get in Touch
              </Badge>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-amber-900 mb-6">
                {t.contact}
              </h2>
              <p className="text-amber-700/70 mb-8">
                Have questions? We'd love to hear from you. Reach out to us through any of these channels.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Phone className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-amber-900">Phone</p>
                    <p className="text-amber-700/70">+251 976 222 266</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Mail className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-amber-900">Email</p>
                    <p className="text-amber-700/70">hello@nelliyrewards.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Globe className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-amber-900">Website</p>
                    <a href="https://nelliy.com" target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:text-amber-700 hover:underline">nelliy.com</a>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-amber-900">Address</p>
                    <p className="text-amber-700/70">Gazebo, Addis Ababa, Ethiopia</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-8">
              <h3 className="font-display text-xl font-bold text-amber-900 mb-6">
                Send us a message
              </h3>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-amber-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="/Nelliys Logo Coffee-01.png" alt="Nelliy's Coffee" className="h-10 w-auto object-contain brightness-0 invert" />
              </div>
              <p className="text-white/70 text-sm">
                Enjoy Nelliy's Coffee in Addis Ababa. Upload receipts to earn points and redeem rewards.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-white/70 text-sm">
                <li><Link href="/upload" className="hover:text-white">Upload Receipt</Link></li>
                <li><Link href="/rewards" className="hover:text-white">Rewards</Link></li>
                <li><Link href="/leaderboard" className="hover:text-white">Leaderboard</Link></li>
                <li><Link href="/order" className="hover:text-white">Order Ahead</Link></li>
                <li><a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white flex items-center gap-1">Rate Us ⭐</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Business</h4>
              <ul className="space-y-2 text-white/70 text-sm">
                <li><Link href="/admin/login" className="hover:text-white">Admin Portal</Link></li>
                <li><Link href="/partner" className="hover:text-white">Partner With Us</Link></li>
                <li><Link href="/corporate" className="hover:text-white">Corporate Accounts</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-white/70 text-sm">
                <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
                <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center text-white/50 text-sm">
            © 2026 Nelliy's Coffee. All rights reserved. Made by ezera hailu, Ethiopia
          </div>
        </div>
      </footer>

      <MenuPopupModal open={menuModalOpen} onClose={() => setMenuModalOpen(false)} />
    </div>
  )
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', contact: '', message: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Unable to send your message. Please try again.')
      setSent(true)
      setForm({ name: '', contact: '', message: '' })
    } catch {
      setError('Unable to send your message. Please try again or contact us by phone.')
    } finally {
      setSending(false)
    }
  }

  if (sent) return (
    <div className="text-center py-8">
      <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <CheckCircle className="w-7 h-7 text-green-600" />
      </div>
      <p className="font-bold text-amber-900">Message sent!</p>
      <p className="text-amber-600 text-sm mt-1">We'll get back to you soon.</p>
      <button onClick={() => setSent(false)} className="mt-4 text-amber-600 text-sm underline">Send another</button>
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-4">
      <label htmlFor="contact-name" className="sr-only">Your name</label>
      <Input id="contact-name" autoComplete="name" placeholder="Your Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        className="bg-white border-amber-200 focus:border-amber-400" minLength={2} required />
      <label htmlFor="contact-info" className="sr-only">Email or phone number</label>
      <Input id="contact-info" placeholder="Email or Phone" value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))}
        className="bg-white border-amber-200 focus:border-amber-400" minLength={5} required />
      <label htmlFor="contact-message" className="sr-only">Your message</label>
      <textarea id="contact-message" placeholder="Your Message (at least 10 characters)" rows={4} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
        className="w-full px-4 py-3 rounded-xl border border-amber-200 focus:border-amber-400 bg-white resize-none" minLength={10} required />
      {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
      <Button type="submit" disabled={sending} className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white">
        {sending ? 'Sending...' : 'Send Message'}
      </Button>
    </form>
  )
}
