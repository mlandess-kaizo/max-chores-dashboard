'use client'

import { useState } from 'react'

export default function SetupPage() {
  const [form, setForm] = useState({
    parentName: '',
    parentEmail: '',
    parentPassword: '',
    childName: 'Max',
    childEmail: 'landessmax@gmail.com',
    childPassword: '',
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')

    const res = await fetch('/api/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    const data = await res.json()

    if (res.ok) {
      setStatus('done')
      setMessage('Accounts created! You can now go to /login.')
    } else {
      setStatus('error')
      setMessage(data.error ?? 'Something went wrong.')
    }
  }

  if (status === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="bg-white rounded-2xl shadow p-8 max-w-sm w-full text-center space-y-4">
          <div className="text-5xl">✅</div>
          <h1 className="text-xl font-bold text-gray-900">All set!</h1>
          <p className="text-gray-600 text-sm">{message}</p>
          <p className="text-xs text-gray-400">
            Remember to set <code className="bg-gray-100 px-1 rounded">SETUP_DISABLED=true</code> in{' '}
            <code className="bg-gray-100 px-1 rounded">.env.local</code> to lock this page.
          </p>
          <a href="/login" className="block bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 rounded-lg transition-colors">
            Go to Login →
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 to-blue-100">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🏠</div>
          <h1 className="text-2xl font-bold text-gray-900">First-Time Setup</h1>
          <p className="text-sm text-gray-500 mt-1">Create your family accounts</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Parent */}
          <div className="border border-gray-200 rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-gray-700">👨‍👩‍👦 Parent Account</p>
            <input
              placeholder="Your name (e.g. Mom or Dad)"
              value={form.parentName}
              onChange={(e) => setForm({ ...form, parentName: e.target.value })}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <input
              type="email"
              placeholder="Your email"
              value={form.parentEmail}
              onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <input
              type="password"
              placeholder="Choose a password"
              value={form.parentPassword}
              onChange={(e) => setForm({ ...form, parentPassword: e.target.value })}
              required
              minLength={6}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>

          {/* Child */}
          <div className="border border-gray-200 rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-gray-700">⭐ Max&apos;s Account</p>
            <input
              placeholder="Child's name"
              value={form.childName}
              onChange={(e) => setForm({ ...form, childName: e.target.value })}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <input
              type="email"
              placeholder="Child's email"
              value={form.childEmail}
              onChange={(e) => setForm({ ...form, childEmail: e.target.value })}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <input
              type="password"
              placeholder="Choose a password for Max"
              value={form.childPassword}
              onChange={(e) => setForm({ ...form, childPassword: e.target.value })}
              required
              minLength={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>

          {status === 'error' && (
            <p className="text-red-600 text-sm text-center">{message}</p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {status === 'loading' ? 'Creating accounts…' : 'Create Family Accounts'}
          </button>
        </form>
      </div>
    </div>
  )
}
