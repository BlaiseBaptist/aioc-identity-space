import { X } from 'lucide-react'

interface SpecModalProps {
  open: boolean
  onClose: () => void
}

export function SpecModal({ open, onClose }: SpecModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900 p-6 text-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100">
              AIOC Identity Space — Mathematical Specification
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Bounded 4-dimensional state space G = [-1, 1] × [0, 1]³ projected into 3D+1
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-300">
          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wider text-violet-300 uppercase">
              State Space & Axes
            </h3>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 font-mono text-xs text-slate-200">
              g = (A, I, O, C) ∈ [-1, 1] × [0, 1] × [0, 1] × [0, 1]
            </div>
            <ul className="space-y-1.5 text-xs">
              <li>
                <strong className="text-slate-100">A ∈ [-1, 1] — Alignment (X):</strong>{' '}
                Masculine (-1) to Feminine (+1), with 0 representing neutral/androgynous.
              </li>
              <li>
                <strong className="text-slate-100">I ∈ [0, 1] — Intensity (Y):</strong>{' '}
                Strength of the internal sense of gender (0 = agender/absent, 1 = full presence).
              </li>
              <li>
                <strong className="text-slate-100">O ∈ [0, 1] — Off-Spectrum / Abinary (Z):</strong>{' '}
                Degree of gender alignment outside the masc–fem line (0 = on-spectrum, 1 = fully abinary).
              </li>
              <li>
                <strong className="text-slate-100">C ∈ [0, 1] — Certainty (Opacity & Halo):</strong>{' '}
                Epistemic clarity (0 = questioning/diffuse cloud, 1 = crisp, settled sphere).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wider text-violet-300 uppercase">
              Key Geometric Features
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <strong className="text-slate-100">Agender Singularity (I = 0):</strong>{' '}
                When I = 0, both A and O become degenerate. Topologically, the base pinches to a single point at the origin.
              </li>
              <li>
                <strong className="text-slate-100">Binary-Spectrum Wall (O = 0):</strong>{' '}
                The front plane containing all identities strictly along the masc–fem continuum.
              </li>
              <li>
                <strong className="text-slate-100">Androgynous vs. Abinary Resolution:</strong>{' '}
                O cleanly separates androgynous (0, 1, 0) from abinary / neutrois (0, 1, 1).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wider text-violet-300 uppercase">
              Derived Metrics & Dynamics
            </h3>
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Concept</th>
                    <th className="px-3 py-2">Formula</th>
                    <th className="px-3 py-2">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-200">Context Shift</td>
                    <td className="px-3 py-2 font-mono text-amber-300">ΔA = |A(E₁) - A(E₂)|</td>
                    <td className="px-3 py-2 text-slate-400">Alignment shift across environments</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-200">Off-Spectrum Angle</td>
                    <td className="px-3 py-2 font-mono text-teal-300">θ = arctan(O / |A|)</td>
                    <td className="px-3 py-2 text-slate-400">Angular departure from masc–fem line</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-200">Fluidity</td>
                    <td className="px-3 py-2 font-mono text-slate-300">v(t) = ||dg/dt||</td>
                    <td className="px-3 py-2 text-slate-400">Instantaneous rate of change</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-200">Shift Sharpness</td>
                    <td className="px-3 py-2 font-mono text-slate-300">a(t) = d²g/dt²</td>
                    <td className="px-3 py-2 text-slate-400">Gradual drift vs. sudden realization</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-200">Exploration</td>
                    <td className="px-3 py-2 font-mono text-slate-300">L = ∫ ||dg/dt|| dt</td>
                    <td className="px-3 py-2 text-slate-400">Total path length traveled</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
