'use client'

import { useState } from 'react'
import { Loader2, Send, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'

export default function InquiryForm({
  context,
  title,
  subtitle,
  placeholder,
}: {
  context: string
  title: string
  subtitle: string
  placeholder: string
}) {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) return toast.error('Please enter your name')
    if (contact.trim().length < 5) return toast.error('Please enter your phone or email')
    if (message.trim().length < 10) return toast.error('Please include a brief message (at least 10 characters)')

    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          message: `[${context}] ${message.trim()}`,
        }),
      })
      const data = await res.json()
      if (!res.ok) return toast.error(data.error || 'Could not send inquiry')
      setSubmitted(true)
      setName('')
      setContact('')
      setMessage('')
      toast.success('Inquiry sent! Our team will reach out shortly.')
    } catch {
      toast.error('Failed to send inquiry')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-amber-200 shadow-sm text-center max-w-xl mx-auto">
        <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
        <h3 className="font-bold text-amber-900 text-lg mb-1">Inquiry Received!</h3>
        <p className="text-amber-700/70 text-sm mb-4">Thank you for reaching out. We will contact you within 24 hours.</p>
        <button
          onClick={() => setSubmitted(false)}
          className="text-sm font-semibold text-amber-600 hover:text-amber-700 underline"
        >
          Send another inquiry
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 border border-amber-200 shadow-sm max-w-xl mx-auto text-left space-y-4">
      <div>
        <h3 className="font-display text-2xl font-bold text-amber-900">{title}</h3>
        <p className="text-amber-700/70 text-sm mt-1">{subtitle}</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-amber-800 block mb-1">Your Name / Company</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Abebe / Sunrise Cafe"
            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 focus:border-amber-500 focus:outline-none text-sm text-amber-950"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-amber-800 block mb-1">Phone or Email</label>
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="+251 9xx xxx xxx or email"
            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 focus:border-amber-500 focus:outline-none text-sm text-amber-950"
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-amber-800 block mb-1">Details</label>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 focus:border-amber-500 focus:outline-none text-sm text-amber-950 resize-none"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        {submitting ? 'Sending...' : 'Submit Inquiry'}
      </button>
    </form>
  )
}
