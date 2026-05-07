import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'

export default function Dashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [deliveries, setDeliveries] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const list = await api('/api/deliveries')
        if (!cancelled) setDeliveries(Array.isArray(list) ? list : [])
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const counts = deliveries.reduce((acc, d) => {
    const s = d.deliveryStatus || 'pending'
    acc[s] = (acc[s] || 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">
          Hello{user?.name ? `, ${user.name}` : ''}
        </h1>
        
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner label="Loading deliveries…" />
        </div>
      ) : error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total deliveries" value={deliveries.length} />
          <StatCard title="Pending / assigned" value={(counts.pending || 0) + (counts.assigned || 0)} />
          <StatCard title="In transit" value={counts.in_transit || 0} />
          <StatCard title="Delivered" value={counts.delivered || 0} />
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Quick actions</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          <li>
            <Link
              to="/deliveries/new"
              className="inline-flex rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
            >
              Create delivery
            </Link>
          </li>
          <li>
            <Link
              to="/deliveries"
              className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              View all deliveries
            </Link>
          </li>
          <li>
            <Link
              to="/drones"
              className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Browse drone fleet
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}

function StatCard({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">{value}</p>
    </div>
  )
}
