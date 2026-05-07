import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import FlashMessages from '../components/FlashMessages'
import Spinner from '../components/Spinner'
import { DELIVERY_STATUSES, DRONE_FLEET } from '../constants'

let msgId = 0
function nextId() {
  msgId += 1
  return String(msgId)
}

export default function CreateDelivery() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    senderName: '',
    receiverName: '',
    pickupLocation: '',
    dropoffLocation: '',
    packageWeight: '',
    droneId: DRONE_FLEET.find((d) => d.status === 'available')?.id ?? '',
    deliveryStatus: 'pending',
  })
  const [errors, setErrors] = useState({})
  const [messages, setMessages] = useState([])
  const [submitting, setSubmitting] = useState(false)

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
    if (!validate()) {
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
      const created = await api('/api/deliveries', {
        method: 'POST',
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
      setMessages([
        { id: nextId(), type: 'success', text: 'Delivery created successfully.' },
      ])
      navigate(`/deliveries/${created._id}/edit`, { replace: true })
    } catch (err) {
      setMessages([{ id: nextId(), type: 'error', text: err.message }])
    } finally {
      setSubmitting(false)
    }
  }

  function dismiss(id) {
    setMessages((prev) => prev.filter((m) => m.id !== id))
  }

  const input =
    'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30'

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link to="/deliveries" className="text-sm font-medium text-sky-700 hover:text-sky-800">
          ← Back to deliveries
        </Link>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Create delivery</h1>
        <p className="mt-1 text-slate-600">POST /api/deliveries with your JWT</p>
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
              {DRONE_FLEET.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id} — {d.model}
                  {d.status !== 'available' ? ' (check status)' : ''}
                </option>
              ))}
            </select>
            {errors.droneId ? (
              <p className="mt-1 text-sm text-red-600">{errors.droneId}</p>
            ) : null}
            <p className="mt-1 text-xs text-slate-500">
              Fleet reference:{' '}
              <Link to="/drones" className="text-sky-700 hover:underline">
                Drone listing
              </Link>
            </p>
          </div>
        </div>
        <div>
          <label htmlFor="deliveryStatus" className="block text-sm font-medium text-slate-700">
            Initial status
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
            {submitting ? 'Saving…' : 'Create delivery'}
          </button>
          <Link
            to="/deliveries"
            className="inline-flex rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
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
