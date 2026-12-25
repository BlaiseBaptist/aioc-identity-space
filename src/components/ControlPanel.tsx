import { AiocCoord, PRESETS } from '../types/aioc'
import { RotateCcw, Eye, Layers, Sparkles, Compass } from 'lucide-react'

interface ControlPanelProps {
  coord: AiocCoord
  onChange: (next: AiocCoord) => void
  onReset: () => void
  showBinaryWall: boolean
  onToggleBinaryWall: () => void
  showDropLines: boolean
  onToggleDropLines: () => void
  showReferenceLandmarks: boolean
  onToggleReferenceLandmarks: () => void
  autoRotate: boolean
  onToggleAutoRotate: () => void
}

interface SliderRowProps {
  symbol: string
  label: string
  value: number
  min: number
  max: number
  step: number
  leftLabel: string
  rightLabel: string
  accentGradient: string
  onChange: (val: number) => void
}

function SliderRow({
  symbol,
  label,
  value,
  min,
  max,
  step,
  leftLabel,
  rightLabel,
  accentGradient,
  onChange,
}: SliderRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 font-mono text-[11px] font-bold text-violet-300 ring-1 ring-slate-700">
            {symbol}
          </span>
          <span className="font-medium text-slate-200">{label}</span>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums text-slate-100">
          {value >= 0 && min < 0 ? `+${value.toFixed(2)}` : value.toFixed(2)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="aioc-slider w-full cursor-pointer"
        style={{ background: accentGradient }}
        aria-label={label}
      />
      <div className="flex justify-between text-[10px] text-slate-400">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  )
}

export function ControlPanel({
  coord,
  onChange,
  onReset,
  showBinaryWall,
  onToggleBinaryWall,
  showDropLines,
  onToggleDropLines,
  showReferenceLandmarks,
  onToggleReferenceLandmarks,
  autoRotate,
  onToggleAutoRotate,
}: ControlPanelProps) {
  return (
    <aside className="flex flex-col gap-4 overflow-y-auto rounded-2xl border border-slate-800/80 bg-slate-900/85 p-4 shadow-2xl backdrop-blur-md">
      {/* Sliders Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          State Vector Coordinates
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
          title="Reset to default"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* 4D Sliders */}
      <div className="space-y-4">
        <SliderRow
          symbol="A"
          label="Alignment (X)"
          value={coord.a}
          min={-1}
          max={1}
          step={0.01}
          leftLabel="Masc (-1)"
          rightLabel="Fem (+1)"
          accentGradient="linear-gradient(to right, #38bdf8, #a855f7, #f472b6)"
          onChange={(a) => onChange({ ...coord, a })}
        />

        <SliderRow
          symbol="I"
          label="Intensity (Y)"
          value={coord.i}
          min={0}
          max={1}
          step={0.01}
          leftLabel="Agender (0)"
          rightLabel="Full (1)"
          accentGradient="linear-gradient(to right, #334155, #e2e8f0)"
          onChange={(i) => onChange({ ...coord, i })}
        />

        <SliderRow
          symbol="O"
          label="Off-Spectrum (Z)"
          value={coord.o}
          min={0}
          max={1}
          step={0.01}
          leftLabel="On-Spectrum (0)"
          rightLabel="Abinary (1)"
          accentGradient="linear-gradient(to right, #6366f1, #2dd4bf)"
          onChange={(o) => onChange({ ...coord, o })}
        />

        <SliderRow
          symbol="C"
          label="Certainty (4th Dim)"
          value={coord.c}
          min={0}
          max={1}
          step={0.01}
          leftLabel="Questioning (0)"
          rightLabel="Settled (1)"
          accentGradient="linear-gradient(to right, rgba(167,139,250,0.2), #a78bfa)"
          onChange={(c) => onChange({ ...coord, c })}
        />
      </div>

      <hr className="border-slate-800" />

      {/* Example Presets */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Example Presets
        </h2>
        <div className="grid grid-cols-1 gap-1.5">
          {PRESETS.map((preset) => {
            const isActive =
              Math.abs(coord.a - preset.coord.a) < 0.005 &&
              Math.abs(coord.i - preset.coord.i) < 0.005 &&
              Math.abs(coord.o - preset.coord.o) < 0.005 &&
              Math.abs(coord.c - preset.coord.c) < 0.005
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ ...preset.coord })}
                className={`flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition ${
                  isActive
                    ? 'border-violet-500/60 bg-violet-500/15 text-slate-100'
                    : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60'
                }`}
              >
                <span className="text-xs font-medium">{preset.name}</span>
                <span className="font-mono text-[10px] text-slate-400">
                  {preset.subtitle}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <hr className="border-slate-800" />

      {/* Scene Landmarks Toggles */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Scene Landmarks
        </h2>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <button
            type="button"
            onClick={onToggleBinaryWall}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition ${
              showBinaryWall
                ? 'border-violet-500/50 bg-violet-500/15 text-violet-200'
                : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">O=0 Wall</span>
          </button>

          <button
            type="button"
            onClick={onToggleDropLines}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition ${
              showDropLines
                ? 'border-sky-500/50 bg-sky-500/15 text-sky-200'
                : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Drop-Lines</span>
          </button>

          <button
            type="button"
            onClick={onToggleReferenceLandmarks}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition ${
              showReferenceLandmarks
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Landmarks</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoRotate}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition ${
              autoRotate
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Orbit</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
