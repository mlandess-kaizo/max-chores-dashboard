'use client'

import { useEffect, useState } from 'react'
import { signOut, useSession } from 'next-auth/react'

type Chore = {
  id: string
  title: string
  description: string | null
  points: number
  frequency: 'once' | 'daily' | 'weekly' | 'bimonthly' | 'monthly' | 'quarterly' | 'annually'
}

type CompletionRow = {
  completion: {
    id: string
    choreId: string
    status: 'pending' | 'approved' | 'rejected'
    completedAt: string
  }
  chore: { title: string; points: number }
}

const FREQ_LABEL: Record<string, string> = {
  once: 'One-time',
  daily: 'Daily',
  weekly: 'Weekly',
  bimonthly: 'Bi-Monthly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  annually: 'Annually',
}
const FREQ_COLOR: Record<string, string> = {
  once: 'bg-gray-100 text-gray-600',
  daily: 'bg-blue-100 text-blue-700',
  weekly: 'bg-green-100 text-green-700',
  bimonthly: 'bg-teal-100 text-teal-700',
  monthly: 'bg-purple-100 text-purple-700',
  quarterly: 'bg-orange-100 text-orange-700',
  annually: 'bg-red-100 text-red-700',
}

export default function ChildDashboard() {
  const { data: session } = useSession()
  const [chores, setChores] = useState<Chore[]>([])
  const [completions, setCompletions] = useState<CompletionRow[]>([])
  const [submitting, setSubmitting] = useState<string | null>(null)

  async function fetchData() {
    const [c, k] = await Promise.all([
      fetch('/api/chores').then((r) => r.json()),
      fetch('/api/completions').then((r) => r.json()),
    ])
    setChores(c)
    setCompletions(k)
  }

  useEffect(() => { fetchData() }, [])

  const totalPoints = completions
    .filter((r) => r.completion.status === 'approved')
    .reduce((sum, r) => sum + r.chore.points, 0)

  function choreStatus(choreId: string): 'none' | 'pending' | 'approved' | 'rejected' {
    const recent = completions
      .filter((r) => r.completion.choreId === choreId)
      .sort((a, b) => new Date(b.completion.completedAt).getTime() - new Date(a.completion.completedAt).getTime())[0]
    return recent ? recent.completion.status : 'none'
  }

  async function markDone(choreId: string) {
    setSubmitting(choreId)
    await fetch('/api/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ choreId }),
    })
    await fetchData()
    setSubmitting(null)
  }

  const recent = completions.slice(0, 5)

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Hi {session?.user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-sm text-gray-500">Your chores dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-yellow-100 rounded-full px-4 py-1.5 flex items-center gap-1.5">
              <span className="text-lg">⭐</span>
              <span className="font-bold text-yellow-800 text-lg">{totalPoints}</span>
              <span className="text-yellow-700 text-sm">pts</span>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-sm text-gray-400 hover:text-gray-600"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-8">
        {/* Chores */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Your Chores</h2>
          {chores.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No chores yet — check back soon!</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {chores.map((chore) => {
                const status = choreStatus(chore.id)
                const isDone = status === 'pending' || status === 'approved'
                return (
                  <div
                    key={chore.id}
                    className={`bg-white rounded-xl shadow-sm border p-4 flex flex-col gap-2 ${isDone ? 'opacity-70' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{chore.title}</p>
                        {chore.description && (
                          <p className="text-sm text-gray-500 mt-0.5">{chore.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 bg-yellow-50 rounded-full px-2.5 py-0.5 shrink-0">
                        <span className="text-xs">⭐</span>
                        <span className="text-sm font-bold text-yellow-700">{chore.points}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className={`text-xs font-medium rounded-full px-2.5 py-0.5 ${FREQ_COLOR[chore.frequency]}`}>
                        {FREQ_LABEL[chore.frequency]}
                      </span>
                      {status === 'none' || status === 'rejected' ? (
                        <button
                          onClick={() => markDone(chore.id)}
                          disabled={submitting === chore.id}
                          className="text-sm bg-violet-600 hover:bg-violet-700 text-white px-3 py-1 rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                          {submitting === chore.id ? '…' : 'Mark Done'}
                        </button>
                      ) : status === 'pending' ? (
                        <span className="text-xs text-orange-600 font-medium bg-orange-50 rounded-lg px-2.5 py-1">
                          Waiting for approval
                        </span>
                      ) : (
                        <span className="text-xs text-green-600 font-medium bg-green-50 rounded-lg px-2.5 py-1">
                          Approved ✓
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Recent activity */}
        {recent.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Recent Activity</h2>
            <div className="bg-white rounded-xl shadow-sm divide-y">
              {recent.map((r) => (
                <div key={r.completion.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{r.chore.title}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(r.completion.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">+{r.chore.points} pts</span>
                    {r.completion.status === 'pending' && (
                      <span className="text-xs bg-orange-100 text-orange-700 rounded-full px-2 py-0.5">Pending</span>
                    )}
                    {r.completion.status === 'approved' && (
                      <span className="text-xs bg-green-100 text-green-700 rounded-full px-2 py-0.5">Approved</span>
                    )}
                    {r.completion.status === 'rejected' && (
                      <span className="text-xs bg-red-100 text-red-700 rounded-full px-2 py-0.5">Rejected</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
