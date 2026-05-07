import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import FlashMessages from '../components/FlashMessages'
import Spinner from '../components/Spinner'
import { DELIVERY_STATUSES, DRONE_FLEET } from '../constants'

let msgId = 0
function nextId() {
  msgId += 1
  return String(msgId)
}

export default function EditDelivery() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [messages, setMessages] = useState([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const doc = await api(`/api/deliveries/${id}`)
        if (!cancelled) {
          setForm({
            senderName: doc.senderName ?? '',
            receiverName: doc.receiverName ?? '',
            pickupLocation: doc.pickupLocation ?? '',
            dropoffLocation: doc.dropoffLocation ?? '',
            packageWeight: doc.packageWeight ?? '',
            droneId: doc.droneId ?? '',
            deliveryStatus: doc.deliveryStatus ?? 'pending',
          })
        }
      } catch (e) {
        if (!cancelled) {
          setMessages([{ id: nextId(), type: 'error', text: e.message }])
          setForm(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (id) load()
    return () => {
      cancelled = true
    }
  }, [id])

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function validate() {
    const e = {}
    const req = [
      'senderName',
      'receiverName',
      'pickupLocation',
      'dropoffLocation',
      'droneId',
    ]
    for (const k of req) {
      if (!String(form[k]).trim()) {
        e[k] = 'Required'
      }
    }
    const w = Number(form.packageWeight)
    if (form.packageWeight === '' || Number.isNaN(w) || w < 0) {
      e.packageWeight = 'Enter a valid non-negative weight'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    setMessages([])
    if (!form || !validate()) {
      setMessages([
        {
          id: nextId(),
          type: 'error',
          text: 'Fix the highlighted fields before submitting.',
        },
      ])
      return
    }

    setSubmitting(true)
    try {
      await api(`/api/deliveries/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          senderName: form.senderName.trim(),
          receiverName: form.receiverName.trim(),
          pickupLocation: form.pickupLocation.trim(),
          dropoffLocation: form.dropoffLocation.trim(),
          packageWeight: Number(form.packageWeight),
          droneId: form.droneId.trim(),
          deliveryStatus: form.deliveryStatus,
        }),
      })
      setMessages([{ id: nextId(), type: 'success', text: 'Delivery updated.' }])
    } catch (err) {
      setMessages([{ id: nextId(), type: 'error', text: err.message }])
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this delivery permanently?')) return
    setSubmitting(true)
    try {
      await api(`/api/deliveries/${id}`, { method: 'DELETE' })
      navigate('/deliveries', { replace: true })
    } catch (err) {
      setMessages([{ id: nextId(), type: 'error', text: err.message }])
    } finally {
      setSubmitting(false)
    }
  }

  function dismiss(mid) {
    setMessages((prev) => prev.filter((m) => m.id !== mid))
  }

  const input =
    'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30'

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner label="Loading delivery…" />
      </div>
    )
  }

  if (!form) {
    return (
      <div className="space-y-4">
        <FlashMessages messages={messages} onDismiss={dismiss} />
        <Link to="/deliveries" className="text-sm font-medium text-sky-700">
          ← Back to list
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link to="/deliveries" className="text-sm font-medium text-sky-700 hover:text-sky-800">
          ← Back to deliveries
        </Link>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Update delivery</h1>
        <p className="mt-1 font-mono text-sm text-slate-500">PUT /api/deliveries/{id}</p>
      </div>

      <FlashMessages messages={messages} onDismiss={dismiss} />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Sender name"
            id="senderName"
            value={form.senderName}
            onChange={(v) => setField('senderName', v)}
            error={errors.senderName}
            inputClass={input}
          />
          <Field
            label="Receiver name"
            id="receiverName"
            value={form.receiverName}
            onChange={(v) => setField('receiverName', v)}
            error={errors.receiverName}
            inputClass={input}
          />
        </div>
        <Field
          label="Pickup location"
          id="pickupLocation"
          value={form.pickupLocation}
          onChange={(v) => setField('pickupLocation', v)}
          error={errors.pickupLocation}
          inputClass={input}
        />
        <Field
          label="Drop-off location"
          id="dropoffLocation"
          value={form.dropoffLocation}
          onChange={(v) => setField('dropoffLocation', v)}
          error={errors.dropoffLocation}
          inputClass={input}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="packageWeight" className="block text-sm font-medium text-slate-700">
              Package weight (kg)
            </label>
            <input
              id="packageWeight"
              type="number"
              min="0"
              step="0.01"
              value={form.packageWeight}
              onChange={(e) => setField('packageWeight', e.target.value)}
              className={input}
            />
            {errors.packageWeight ? (
              <p className="mt-1 text-sm text-red-600">{errors.packageWeight}</p>
            ) : null}
          </div>
          <div>
            <label htmlFor="droneId" className="block text-sm font-medium text-slate-700">
              Drone ID
            </label>
            <select
              id="droneId"
              value={form.droneId}
              onChange={(e) => setField('droneId', e.target.value)}
              className={input}
            >
              {droneOptions(form.droneId).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id} — {d.model}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              Includes your current ID even if it is not in the default fleet list.
            </p>
          </div>
        </div>
        <div>
          <label htmlFor="deliveryStatus" className="block text-sm font-medium text-slate-700">
            Status
          </label>
          <select
            id="deliveryStatus"
            value={form.deliveryStatus}
            onChange={(e) => setField('deliveryStatus', e.target.value)}
            className={input}
          >
            {DELIVERY_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
          >
            {submitting ? <Spinner label="" className="text-white" /> : null}
            {submitting ? 'Saving…' : 'Save changes'}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleDelete}
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-800 hover:bg-red-100 disabled:opacity-60"
          >
            Delete
          </button>
        </div>
      </form>
    </div>
  )
}

function droneOptions(currentId) {
  const fleetIds = new Set(DRONE_FLEET.map((d) => d.id))
  const extras =
    currentId && !fleetIds.has(currentId)
      ? [{ id: currentId, model: 'Current assignment', status: '' }]
      : []
  return [...DRONE_FLEET, ...extras]
}

function Field({ label, id, value, onChange, error, inputClass }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
      {error ? <p className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>
  )
}
