import { useState } from 'react'
import {
  AiocCoord,
  ContextPoint,
  computeContextDiff,
  computeOffSpectrumAngle,
  coordToColor,
  describeCoordinate,
} from '../types/aioc'
import { MapPin, Trash2, Link2, Check, ArrowLeftRight } from 'lucide-react'

interface MetricsPanelProps {
  coord: AiocCoord
  pinnedPoints: ContextPoint[]
  selectedPairIds: [string, string] | null
  onPinCurrent: (label: string) => void
  onRemovePinned: (id: string) => void
  onSelectPinned: (coord: AiocCoord) => void
  onSetSelectedPairIds: (pair: [string, string] | null) => void
  onCopyShareUrl: () => void
  copiedUrl: boolean
}

export function MetricsPanel({
  coord,
  pinnedPoints,
  selectedPairIds,
  onPinCurrent,
  onRemovePinned,
  onSelectPinned,
  onSetSelectedPairIds,
  onCopyShareUrl,
  copiedUrl,
}: MetricsPanelProps) {
  const [labelInput, setLabelInput] = useState('')
  const angle = computeOffSpectrumAngle(coord.a, coord.o)
  const { summary, notes } = describeCoordinate(coord)
  const activeColor = coordToColor(coord)

  const handlePin = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = labelInput.trim() || `Context E${pinnedPoints.length + 1}`
    onPinCurrent(trimmed)
    setLabelInput('')
  }

  const pairP1 = selectedPairIds
    ? pinnedPoints.find((p) => p.id === selectedPairIds[0])
    : undefined
  const pairP2 = selectedPairIds
    ? pinnedPoints.find((p) => p.id === selectedPairIds[1])
    : undefined
  const diff = pairP1 && pairP2 ? computeContextDiff(pairP1.coord, pairP2.coord) : null

  return (
    <aside className="flex flex-col gap-4 overflow-y-auto rounded-2xl border border-slate-800/80 bg-slate-900/85 p-4 shadow-2xl backdrop-blur-md">
      {/* Live Vector Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Live Metrics
        </h2>
        <button
          type="button"
          onClick={onCopyShareUrl}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-violet-500/60 hover:bg-slate-800"
        >
          {copiedUrl ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-300">Copied URL</span>
            </>
          ) : (
            <>
              <Link2 className="h-3 w-3 text-violet-400" />
              <span>Share URL</span>
            </>
          )}
        </button>
      </div>

      {/* State Vector Card */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400">
            State Vector g = (A, I, O, C)
          </span>
          <span
            className="h-3 w-3 rounded-full ring-2 ring-white/20"
            style={{ backgroundColor: activeColor }}
          />
        </div>
        <div className="font-mono text-sm font-semibold tracking-tight text-slate-100">
          ({coord.a >= 0 ? `+${coord.a.toFixed(2)}` : coord.a.toFixed(2)},{' '}
          {coord.i.toFixed(2)}, {coord.o.toFixed(2)}, {coord.c.toFixed(2)})
        </div>
        <div className="text-xs font-medium text-violet-300">{summary}</div>
        {notes.length > 0 && (
          <ul className="space-y-1 pt-0.5">
            {notes.map((n, idx) => (
              <li key={idx} className="text-[11px] leading-snug text-slate-400">
                • {n}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Off-Spectrum Angle */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400">
            Off-Spectrum Angle θ = arctan(O / |A|)
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-lg font-bold text-teal-300 tabular-nums">
            {angle.isDegenerateOrigin ? '0.0°' : `${angle.degrees.toFixed(1)}°`}
          </span>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {angle.radians.toFixed(3)} rad
          </span>
        </div>
        <p className="text-[11px] text-slate-400">
          {angle.isDegenerateOrigin
            ? 'At A = 0, O = 0 (strictly on neutral axis).'
            : angle.degrees < 15
              ? 'Near the masc–fem line (0° = pure masc/fem).'
              : angle.degrees > 75
                ? 'Near pure abinary departure (90° = π/2 rad).'
                : 'Oblique departure from the masc–fem spectrum.'}
        </p>
      </div>

      <hr className="border-slate-800" />

      {/* Multi-Point / Context Mode */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Context Mode (g(E))
          </h2>
          <span className="text-[10px] text-slate-500">
            {pinnedPoints.length} pinned
          </span>
        </div>

        <form onSubmit={handlePin} className="flex gap-1.5">
          <input
            type="text"
            value={labelInput}
            onChange={(e) => setLabelInput(e.target.value)}
            placeholder="e.g. Internal, Public..."
            maxLength={24}
            className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-500/60 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-violet-500"
          >
            <MapPin className="h-3.5 w-3.5" />
            Pin
          </button>
        </form>

        {pinnedPoints.length === 0 ? (
          <p className="text-[11px] leading-relaxed text-slate-500">
            Pin two or more context states (e.g., <span className="text-slate-300">Internal</span> vs.{' '}
            <span className="text-slate-300">Public</span>) to visualize and measure Context Shift{' '}
            <span className="font-mono text-amber-300/90">ΔA</span>.
          </p>
        ) : (
          <div className="space-y-1.5">
            {pinnedPoints.map((pt) => {
              const isInPair =
                selectedPairIds &&
                (selectedPairIds[0] === pt.id || selectedPairIds[1] === pt.id)
              return (
                <div
                  key={pt.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                    isInPair
                      ? 'border-amber-500/50 bg-amber-500/10'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPinned(pt.coord)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    title="Load this coordinate into sliders"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: pt.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-slate-200">
                        {pt.label}
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        ({pt.coord.a.toFixed(2)}, {pt.coord.i.toFixed(2)},{' '}
                        {pt.coord.o.toFixed(2)}, {pt.coord.c.toFixed(2)})
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemovePinned(pt.id)}
                    className="rounded p-1 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                    title="Remove pinned point"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {/* Pair Comparison for Delta A */}
        {pinnedPoints.length >= 2 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Context Shift / Closeting</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={selectedPairIds?.[0] ?? ''}
                onChange={(e) =>
                  onSetSelectedPairIds([
                    e.target.value,
                    selectedPairIds?.[1] ?? pinnedPoints[1].id,
                  ])
                }
                className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
              >
                {pinnedPoints.map((p) => (
                  <option key={p.id} value={p.id}>
                    E₁: {p.label}
                  </option>
                ))}
              </select>
              <select
                value={selectedPairIds?.[1] ?? ''}
                onChange={(e) =>
                  onSetSelectedPairIds([
                    selectedPairIds?.[0] ?? pinnedPoints[0].id,
                    e.target.value,
                  ])
                }
                className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
              >
                {pinnedPoints.map((p) => (
                  <option key={p.id} value={p.id}>
                    E₂: {p.label}
                  </option>
                ))}
              </select>
            </div>
            {diff && (
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
                <div>
                  <div className="text-[10px] text-slate-400">ΔA = |A₁ - A₂|</div>
                  <div className="font-bold text-amber-300">
                    {diff.deltaA.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">3D Distance</div>
                  <div className="font-semibold text-slate-200">
                    {diff.dist3D.toFixed(2)}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
