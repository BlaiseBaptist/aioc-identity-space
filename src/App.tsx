import { useEffect, useState } from 'react'
import { BookOpen } from 'lucide-react'
import {
  AiocCoord,
  CONTEXT_COLORS,
  ContextPoint,
  DEFAULT_COORD,
  coordToQueryString,
  parseCoordFromSearch,
} from './types/aioc'
import { IdentityScene } from './components/IdentityScene'
import { ControlPanel } from './components/ControlPanel'
import { MetricsPanel } from './components/MetricsPanel'
import { SpecModal } from './components/SpecModal'

export function App() {
  const [coord, setCoord] = useState<AiocCoord>(() => {
    return parseCoordFromSearch(window.location.search) ?? DEFAULT_COORD
  })

  const [pinnedPoints, setPinnedPoints] = useState<ContextPoint[]>([])
  const [selectedPairIds, setSelectedPairIds] = useState<[string, string] | null>(null)
  const [showBinaryWall, setShowBinaryWall] = useState(true)
  const [showDropLines, setShowDropLines] = useState(true)
  const [showReferenceLandmarks, setShowReferenceLandmarks] = useState(false)
  const [autoRotate, setAutoRotate] = useState(false)
  const [specOpen, setSpecOpen] = useState(false)
  const [copiedUrl, setCopiedUrl] = useState(false)

  // Keep URL query parameters in sync without polluting browser history
  useEffect(() => {
    const qs = coordToQueryString(coord)
    const nextUrl = `${window.location.pathname}${qs}`
    window.history.replaceState(null, '', nextUrl)
  }, [coord])

  const handlePinCurrent = (label: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const color = CONTEXT_COLORS[pinnedPoints.length % CONTEXT_COLORS.length]
    const nextPoint: ContextPoint = {
      id,
      label,
      coord: { ...coord },
      color,
    }
    const nextList = [...pinnedPoints, nextPoint]
    setPinnedPoints(nextList)
    if (nextList.length === 2) {
      setSelectedPairIds([nextList[0].id, nextList[1].id])
    } else if (nextList.length > 2 && selectedPairIds) {
      setSelectedPairIds([selectedPairIds[0], id])
    }
  }

  const handleRemovePinned = (id: string) => {
    const nextList = pinnedPoints.filter((p) => p.id !== id)
    setPinnedPoints(nextList)
    if (nextList.length < 2) {
      setSelectedPairIds(null)
    } else if (
      selectedPairIds &&
      (selectedPairIds[0] === id || selectedPairIds[1] === id)
    ) {
      setSelectedPairIds([nextList[0].id, nextList[1].id])
    }
  }

  const handleCopyShareUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}${coordToQueryString(coord)}`
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(true)
      setTimeout(() => setCopiedUrl(false), 2000)
    } catch {
      // Fallback if clipboard API is restricted
      window.prompt('Copy shareable URL:', url)
    }
  }

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Top Header */}
      <header className="z-20 flex shrink-0 items-center justify-between border-b border-slate-800/80 bg-slate-950/90 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 via-violet-500 to-pink-500 text-xs font-bold text-white shadow-md shadow-violet-500/20">
            4D
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-100 sm:text-base">
              AIOC Identity Space
            </h1>
            <p className="hidden text-[11px] text-slate-400 sm:block">
              Interactive 3D+1 projection of g = (A, I, O, C) ∈ [-1, 1] × [0, 1]³
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-400 md:inline-block">
            Drag to orbit · Scroll to zoom
          </span>
          <button
            type="button"
            onClick={() => setSpecOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-500/60 hover:bg-slate-800"
          >
            <BookOpen className="h-3.5 w-3.5 text-violet-400" />
            <span>Math & Spec</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="relative flex min-h-0 flex-1 flex-col lg:block">
        {/* 3D Canvas */}
        <div className="relative h-[52vh] min-h-[300px] w-full lg:h-full">
          <IdentityScene
            coord={coord}
            pinnedPoints={pinnedPoints}
            selectedPairIds={selectedPairIds}
            showBinaryWall={showBinaryWall}
            showDropLines={showDropLines}
            showReferenceLandmarks={showReferenceLandmarks}
            autoRotate={autoRotate}
          />
        </div>

        {/* Left Controls Overlay (desktop) / Stacked below (mobile) */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 md:grid-cols-2 lg:pointer-events-none lg:absolute lg:inset-0 lg:flex lg:items-stretch lg:justify-between lg:overflow-visible lg:p-4">
          <div className="lg:pointer-events-auto lg:flex lg:w-80 lg:max-h-full">
            <ControlPanel
              coord={coord}
              onChange={setCoord}
              onReset={() => setCoord(DEFAULT_COORD)}
              showBinaryWall={showBinaryWall}
              onToggleBinaryWall={() => setShowBinaryWall((v) => !v)}
              showDropLines={showDropLines}
              onToggleDropLines={() => setShowDropLines((v) => !v)}
              showReferenceLandmarks={showReferenceLandmarks}
              onToggleReferenceLandmarks={() => setShowReferenceLandmarks((v) => !v)}
              autoRotate={autoRotate}
              onToggleAutoRotate={() => setAutoRotate((v) => !v)}
            />
          </div>

          <div className="lg:pointer-events-auto lg:flex lg:w-80 lg:max-h-full">
            <MetricsPanel
              coord={coord}
              pinnedPoints={pinnedPoints}
              selectedPairIds={selectedPairIds}
              onPinCurrent={handlePinCurrent}
              onRemovePinned={handleRemovePinned}
              onSelectPinned={setCoord}
              onSetSelectedPairIds={setSelectedPairIds}
              onCopyShareUrl={handleCopyShareUrl}
              copiedUrl={copiedUrl}
            />
          </div>
        </div>
      </main>

      <SpecModal open={specOpen} onClose={() => setSpecOpen(false)} />
    </div>
  )
}

export default App
