import { Link } from 'react-router-dom'
import { DRONE_FLEET } from '../constants'

function badge(status) {
  if (status === 'available') {
    return 'bg-emerald-100 text-emerald-800 ring-emerald-600/20'
  }
  if (status === 'maintenance') {
    return 'bg-amber-100 text-amber-900 ring-amber-600/20'
  }
  return 'bg-slate-100 text-slate-800 ring-slate-600/10'
}

export default function Drones() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Drone fleet</h1>
        <p className="mt-1 max-w-2xl text-slate-600">
          Reference listing for delivery planning. Choose a <strong>Drone ID</strong> when you{' '}
          <Link to="/deliveries/new" className="font-medium text-sky-700 hover:underline">
            create a delivery
          </Link>
          ; the backend stores <code className="rounded bg-slate-200 px-1 text-xs">droneId</code>{' '}
          as text on each delivery record.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DRONE_FLEET.map((d) => (
          <article
            key={d.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm ring-1 ring-transparent transition hover:ring-sky-500/20"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-mono text-lg font-semibold text-slate-900">{d.id}</h2>
              <span
                className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${badge(d.status)}`}
              >
                {d.status}
              </span>
            </div>
            <p className="mt-2 text-sm font-medium text-slate-800">{d.model}</p>
            <dl className="mt-4 space-y-2 text-sm text-slate-600">
              <div className="flex justify-between gap-2">
                <dt>Max payload</dt>
                <dd className="tabular-nums font-medium text-slate-900">{d.maxPayloadKg} kg</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Flight time</dt>
                <dd className="tabular-nums font-medium text-slate-900">{d.batteryMinutes} min</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  )
}
