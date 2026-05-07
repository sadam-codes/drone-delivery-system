import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import FlashMessages from '../components/FlashMessages'
import Spinner from '../components/Spinner'
import { DELIVERY_STATUSES } from '../constants'

let msgId = 0
function nextId() {
  msgId += 1
  return String(msgId)
}

function statusLabel(value) {
  return DELIVERY_STATUSES.find((s) => s.value === value)?.label || value
}

export default function Deliveries() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [messages, setMessages] = useState([])
  const [deletingId, setDeletingId] = useState(null)

  async function load() {
    setLoading(true)
    try {
      const list = await api('/api/deliveries')
      setItems(Array.isArray(list) ? list : [])
    } catch (e) {
      setMessages([{ id: nextId(), type: 'error', text: e.message }])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(id) {
    if (!window.confirm('Delete this delivery? This cannot be undone.')) return
    setDeletingId(id)
    try {
      await api(`/api/deliveries/${id}`, { method: 'DELETE' })
      setMessages([
        { id: nextId(), type: 'success', text: 'Delivery deleted.' },
      ])
      setItems((prev) => prev.filter((d) => d._id !== id))
    } catch (e) {
      setMessages([{ id: nextId(), type: 'error', text: e.message }])
    } finally {
      setDeletingId(null)
    }
  }

  function dismiss(id) {
    setMessages((prev) => prev.filter((m) => m.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Deliveries</h1>
          <p className="mt-1 text-slate-600">Your deliveries from the REST API</p>
        </div>
        <Link
          to="/deliveries/new"
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
        >
          New delivery
        </Link>
      </div>

      <FlashMessages messages={messages} onDismiss={dismiss} />

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner label="Loading…" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-600">No deliveries yet.</p>
          <Link
            to="/deliveries/new"
            className="mt-4 inline-block font-medium text-sky-700 hover:text-sky-800"
          >
            Create your first delivery
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700">Receiver</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Route</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Drone</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Status</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Weight (kg)</th>
                <th className="px-4 py-3 font-semibold text-slate-700 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((d) => (
                <tr key={d._id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-medium text-slate-900">{d.receiverName}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-slate-600" title={d.pickupLocation}>
                    {d.pickupLocation} → {d.dropoffLocation}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{d.droneId}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                      {statusLabel(d.deliveryStatus)}
                    </span>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-slate-600">{d.packageWeight}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/deliveries/${d._id}/edit`}
                      className="mr-2 font-medium text-sky-700 hover:text-sky-800"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={deletingId === d._id}
                      onClick={() => handleDelete(d._id)}
                      className="font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                    >
                      {deletingId === d._id ? '…' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
