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

const FREQ_OPTIONS = ['once', 'daily', 'weekly', 'bimonthly', 'monthly', 'quarterly', 'annually'] as const

const FREQ_LABEL: Record<string, string> = {
  once: 'One-time',
  daily: 'Daily',
  weekly: 'Weekly',
  bimonthly: 'Bi-Monthly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  annually: 'Annually',
}

type Frequency = 'once' | 'daily' | 'weekly' | 'bimonthly' | 'monthly' | 'quarterly' | 'annually'
const EMPTY_FORM = { title: '', description: '', points: 1, frequency: 'once' as Frequency }

export default function ParentDashboard() {
  const { data: session } = useSession()
  const [tab, setTab] = useState<'chores' | 'approvals'>('approvals')
  const [chores, setChores] = useState<Chore[]>([])
  const [completions, setCompletions] = useState<CompletionRow[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<{ title: string; description: string; points: number; frequency: Frequency }>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  async function fetchData() {
    const [c, k] = await Promise.all([
      fetch('/api/chores').then((r) => r.json()),
      fetch('/api/completions').then((r) => r.json()),
    ])
    setChores(c)
    setCompletions(k)
  }

  useEffect(() => { fetchData() }, [])

  const pending = completions.filter((r) => r.completion.status === 'pending')
  const totalAwarded = completions
    .filter((r) => r.completion.status === 'approved')
    .reduce((s, r) => s + r.chore.points, 0)

  async function saveChore() {
    setSaving(true)
    if (editingId) {
      await fetch(`/api/chores/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    } else {
      await fetch('/api/chores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    }
    setSaving(false)
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    fetchData()
  }

  async function deleteChore(id: string) {
    if (!confirm('Remove this chore?')) return
    await fetch(`/api/chores/${id}`, { method: 'DELETE' })
    fetchData()
  }

  async function decide(id: string, status: 'approved' | 'rejected') {
    await fetch(`/api/completions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    fetchData()
  }

  function startEdit(chore: Chore) {
    setForm({ title: chore.title, description: chore.description ?? '', points: chore.points, frequency: chore.frequency })
    setEditingId(chore.id)
    setShowForm(true)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Parent Dashboard</h1>
            <p className="text-sm text-gray-500">{session?.user?.name}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-yellow-50 rounded-full px-4 py-1.5 flex items-center gap-1.5">
              <span>⭐</span>
              <span className="font-bold text-yellow-800">{totalAwarded}</span>
              <span className="text-yellow-700 text-sm">pts awarded</span>
            </div>
            <button onClick={() => signOut({ callbackUrl: '/login' })} className="text-sm text-gray-400 hover:text-gray-600">
              Sign out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-4xl mx-auto px-4 flex gap-0 border-t">
          <button
            onClick={() => setTab('approvals')}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${tab === 'approvals' ? 'border-violet-600 text-violet-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Approvals {pending.length > 0 && (
              <span className="ml-1.5 bg-orange-500 text-white text-xs rounded-full px-1.5 py-0.5">{pending.length}</span>
            )}
          </button>
          <button
            onClick={() => setTab('chores')}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${tab === 'chores' ? 'border-violet-600 text-violet-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Manage Chores
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Approvals tab */}
        {tab === 'approvals' && (
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Pending Approvals</h2>
            {pending.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-400">
                No pending approvals — all caught up!
              </div>
            ) : (
              <div className="space-y-3">
                {pending.map((r) => (
                  <div key={r.completion.id} className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-gray-900">{r.chore.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Submitted {new Date(r.completion.completedAt).toLocaleString()}
                        &nbsp;·&nbsp;+{r.chore.points} pts
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => decide(r.completion.id, 'approved')}
                        className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => decide(r.completion.id, 'rejected')}
                        className="bg-red-100 hover:bg-red-200 text-red-700 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Recent history */}
            {completions.filter((r) => r.completion.status !== 'pending').length > 0 && (
              <div className="mt-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-3">History</h2>
                <div className="bg-white rounded-xl shadow-sm divide-y">
                  {completions
                    .filter((r) => r.completion.status !== 'pending')
                    .slice(0, 10)
                    .map((r) => (
                      <div key={r.completion.id} className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{r.chore.title}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(r.completion.completedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">+{r.chore.points} pts</span>
                          {r.completion.status === 'approved' ? (
                            <span className="text-xs bg-green-100 text-green-700 rounded-full px-2 py-0.5">Approved</span>
                          ) : (
                            <span className="text-xs bg-red-100 text-red-700 rounded-full px-2 py-0.5">Rejected</span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Chores tab */}
        {tab === 'chores' && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-800">Chore List</h2>
              <button
                onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true) }}
                className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                + Add Chore
              </button>
            </div>

            {/* Add / Edit form */}
            {showForm && (
              <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 mb-4 space-y-3">
                <h3 className="font-medium text-gray-800">{editingId ? 'Edit Chore' : 'New Chore'}</h3>
                <input
                  placeholder="Chore title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <input
                  placeholder="Description (optional)"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-600 mb-1">Points</label>
                    <input
                      type="number"
                      min={1}
                      value={form.points}
                      onChange={(e) => setForm({ ...form, points: Number(e.target.value) })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-600 mb-1">Frequency</label>
                    <select
                      value={form.frequency}
                      onChange={(e) => setForm({ ...form, frequency: e.target.value as Frequency })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    >
                      {FREQ_OPTIONS.map((f) => (
                        <option key={f} value={f}>{FREQ_LABEL[f]}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => { setShowForm(false); setEditingId(null) }}
                    className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveChore}
                    disabled={!form.title || saving}
                    className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50 transition-colors"
                  >
                    {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Chore'}
                  </button>
                </div>
              </div>
            )}

            {chores.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-400">
                No chores yet. Add one above!
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm divide-y">
                {chores.map((chore) => (
                  <div key={chore.id} className="flex items-center justify-between px-4 py-3 gap-4">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{chore.title}</p>
                      {chore.description && (
                        <p className="text-xs text-gray-400 mt-0.5">{chore.description}</p>
                      )}
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs text-yellow-700 bg-yellow-50 rounded-full px-2 py-0.5">⭐ {chore.points} pts</span>
                        <span className="text-xs text-gray-500 bg-gray-100 rounded-full px-2 py-0.5 capitalize">{chore.frequency}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => startEdit(chore)} className="text-sm text-violet-600 hover:text-violet-800 font-medium">Edit</button>
                      <button onClick={() => deleteChore(chore.id)} className="text-sm text-red-400 hover:text-red-600 font-medium">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
