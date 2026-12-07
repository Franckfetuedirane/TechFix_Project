import React, { useEffect, useState } from 'react'
import { BarChart3, Users, Wrench, Wallet, CheckCircle2, TrendingUp, ShieldCheck } from 'lucide-react'

const API_BASE = 'http://localhost:8000/api/v1'

const statCards = [
  { label: 'GMV total', key: 'total_gmv_xaf', icon: Wallet, accent: 'bg-blue-500' },
  { label: 'Commission', key: 'total_platform_commission_xaf', icon: TrendingUp, accent: 'bg-violet-500' },
  { label: 'Clients', key: 'total_clients', icon: Users, accent: 'bg-emerald-500' },
  { label: 'Techniciens', key: 'total_technicians', icon: Wrench, accent: 'bg-amber-500' },
]

export default function App() {
  const [token, setToken] = useState('')
  const [kpis, setKpis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const storedToken = localStorage.getItem('techfix_admin_token') || ''
    setToken(storedToken)
  }, [])

  const login = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE}/users/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'TechFix123!' })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Login failed')
      localStorage.setItem('techfix_admin_token', data.access)
      setToken(data.access)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchKpis = async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE}/analytics/kpi-summary/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Impossible de récupérer les KPI')
      setKpis(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchKpis()
  }, [token])

  const formatXaf = (value) => {
    if (value === undefined || value === null) return '—'
    return new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(value)
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-900 text-white px-6 py-5 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-sky-300">TechFix CM</p>
            <h1 className="text-2xl font-bold">Administration</h1>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-emerald-400" />
            <span className="text-sm text-slate-200">Admin Panel</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {!token ? (
          <div className="rounded-2xl bg-white p-8 shadow-sm border border-slate-200 max-w-xl">
            <h2 className="text-xl font-semibold mb-3">Connexion admin</h2>
            <p className="text-slate-600 mb-5">Se connecter pour accéder au dashboard.</p>
            <button
              onClick={login}
              disabled={loading}
              className="bg-slate-900 text-white px-5 py-3 rounded-xl font-medium disabled:opacity-50"
            >
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
            {error && <p className="mt-4 text-red-600">{error}</p>}
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">Session</p>
                <h2 className="text-xl font-semibold">Dashboard principal</h2>
              </div>
              <button
                onClick={() => { localStorage.removeItem('techfix_admin_token'); setToken(''); setKpis(null) }}
                className="border border-slate-300 bg-white px-4 py-2 rounded-lg"
              >
                Déconnexion
              </button>
            </div>

            {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}

            {!kpis ? (
              <div className="rounded-2xl bg-white p-8 shadow-sm border border-slate-200">
                <p>Chargement des KPI…</p>
              </div>
            ) : (
              <>
                <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {statCards.map(({ label, key, icon: Icon, accent }) => (
                    <div key={key} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-500">{label}</p>
                          <p className="text-2xl font-bold mt-2">
                            {key.includes('gmv') || key.includes('commission') ? formatXaf(kpis[key]) : kpis[key]}
                          </p>
                        </div>
                        <div className={`${accent} rounded-xl p-3 text-white`}>
                          <Icon size={18} />
                        </div>
                      </div>
                    </div>
                  ))}
                </section>

                <section className="mt-8 grid grid-cols-1 xl:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 xl:col-span-2">
                    <div className="flex items-center gap-2 mb-4 text-slate-700">
                      <BarChart3 className="text-sky-600" />
                      <h3 className="font-semibold">Vue d’ensemble</h3>
                    </div>
                    <div className="space-y-3 text-sm text-slate-600">
                      <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                        <span>Transactions réussies</span>
                        <strong>{kpis.total_successful_transactions}</strong>
                      </div>
                      <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                        <span>Payout techniciens</span>
                        <strong>{formatXaf(kpis.total_technician_payout_xaf)}</strong>
                      </div>
                      <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                        <span>Interventions terminées</span>
                        <strong>{kpis.completed_interventions}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-4 text-slate-700">
                      <CheckCircle2 className="text-emerald-600" />
                      <h3 className="font-semibold">Statut</h3>
                    </div>
                    <div className="space-y-3 text-sm text-slate-600">
                      <div className="flex justify-between">
                        <span>Devise</span>
                        <strong>{kpis.currency}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Techniciens vérifiés</span>
                        <strong>{kpis.verified_technicians}</strong>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}
