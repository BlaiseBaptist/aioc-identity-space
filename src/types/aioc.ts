export interface AiocCoord {
  a: number // Alignment: [-1, 1] (Masc -1 to Fem +1)
  i: number // Intensity: [0, 1] (Agender 0 to Full 1)
  o: number // Off-Spectrum / Abinary: [0, 1] (On-Spectrum 0 to Abinary 1)
  c: number // Certainty: [0, 1] (Questioning 0 to Completely Sure 1)
}

export interface ContextPoint {
  id: string
  label: string
  coord: AiocCoord
  color: string
}

export interface Preset {
  id: string
  name: string
  subtitle: string
  coord: AiocCoord
}

export const DEFAULT_COORD: AiocCoord = {
  a: 0.4,
  i: 0.6,
  o: 0.5,
  c: 0.3,
}

export const PRESETS: Preset[] = [
  {
    id: 'binary-man',
    name: 'Binary Man',
    subtitle: '(-1.0, 1.0, 0.0, 1.0)',
    coord: { a: -1.0, i: 1.0, o: 0.0, c: 1.0 },
  },
  {
    id: 'binary-woman',
    name: 'Binary Woman',
    subtitle: '(+1.0, 1.0, 0.0, 1.0)',
    coord: { a: 1.0, i: 1.0, o: 0.0, c: 1.0 },
  },
  {
    id: 'androgynous',
    name: 'Androgynous',
    subtitle: '(0.0, 1.0, 0.0, 1.0) · Masc/Fem Blend',
    coord: { a: 0.0, i: 1.0, o: 0.0, c: 1.0 },
  },
  {
    id: 'neutrois',
    name: 'Neutrois / Abinary',
    subtitle: '(0.0, 1.0, 1.0, 1.0) · Off-Spectrum',
    coord: { a: 0.0, i: 1.0, o: 1.0, c: 1.0 },
  },
  {
    id: 'agender',
    name: 'Agender',
    subtitle: '(0.0, 0.0, 0.0, 1.0) · Singularity',
    coord: { a: 0.0, i: 0.0, o: 0.0, c: 1.0 },
  },
  {
    id: 'questioning-demifem',
    name: 'Questioning Demifem + Off-Spectrum',
    subtitle: '(0.4, 0.6, 0.5, 0.3)',
    coord: { a: 0.4, i: 0.6, o: 0.5, c: 0.3 },
  },
]

export const CONTEXT_COLORS = [
  '#38bdf8', // sky
  '#f472b6', // pink
  '#34d399', // emerald
  '#fbbf24', // amber
  '#a78bfa', // violet
]

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val))
}

/**
 * Off-Spectrum Angle: theta = arctan(O / |A|)
 * Returns radians in [0, pi/2] and degrees in [0, 90].
 */
export function computeOffSpectrumAngle(a: number, o: number): {
  radians: number
  degrees: number
  isDegenerateOrigin: boolean
} {
  const absA = Math.abs(a)
  if (absA < 1e-6 && o < 1e-6) {
    return { radians: 0, degrees: 0, isDegenerateOrigin: true }
  }
  const radians = Math.atan2(o, absA)
  return {
    radians,
    degrees: (radians * 180) / Math.PI,
    isDegenerateOrigin: false,
  }
}

export function computeContextDiff(p1: AiocCoord, p2: AiocCoord) {
  const deltaA = Math.abs(p1.a - p2.a)
  const deltaI = Math.abs(p1.i - p2.i)
  const deltaO = Math.abs(p1.o - p2.o)
  const deltaC = Math.abs(p1.c - p2.c)
  const dist3D = Math.hypot(p1.a - p2.a, p1.i - p2.i, p1.o - p2.o)
  const dist4D = Math.hypot(p1.a - p2.a, p1.i - p2.i, p1.o - p2.o, p1.c - p2.c)
  return { deltaA, deltaI, deltaO, deltaC, dist3D, dist4D }
}

/**
 * Maps (A, I, O) to a vibrant hex/rgb color for visual clarity:
 * - A=-1 (Masc) -> Sky Blue (#38bdf8)
 * - A=0 (Neutral) -> Violet (#a855f7)
 * - A=+1 (Fem) -> Rose Pink (#f472b6)
 * - O->1 (Abinary) -> blends toward Emerald/Teal (#2dd4bf)
 * - I->0 (Agender) -> desaturates toward Slate/Silver (#cbd5e1)
 */
export function coordToColor(coord: AiocCoord): string {
  const { a, i, o } = coord

  // Base spectrum from A in [-1, 1]
  let r: number
  let g: number
  let b: number

  if (a < 0) {
    // Interpolate between Masc (#38bdf8: 56, 189, 248) and Neutral (#a855f7: 168, 85, 247)
    const t = a + 1 // 0 at -1, 1 at 0
    r = 56 + (168 - 56) * t
    g = 189 + (85 - 189) * t
    b = 248 + (247 - 248) * t
  } else {
    // Interpolate between Neutral (#a855f7: 168, 85, 247) and Fem (#f472b6: 244, 114, 182)
    const t = a // 0 at 0, 1 at +1
    r = 168 + (244 - 168) * t
    g = 85 + (114 - 85) * t
    b = 247 + (182 - 247) * t
  }

  // Blend toward Abinary teal/emerald (#2dd4bf: 45, 212, 191) as O -> 1
  const oMix = clamp(o, 0, 1) * 0.75
  r = r + (45 - r) * oMix
  g = g + (212 - g) * oMix
  b = b + (191 - b) * oMix

  // Blend toward Agender silver (#cbd5e1: 203, 213, 225) as I -> 0
  const iMix = (1 - clamp(i, 0, 1)) * 0.7
  r = r + (203 - r) * iMix
  g = g + (213 - g) * iMix
  b = b + (225 - b) * iMix

  const toHex = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export function describeCoordinate(coord: AiocCoord): {
  summary: string
  notes: string[]
} {
  const { a, i, o, c } = coord
  const notes: string[] = []

  if (i <= 0.05) {
    notes.push('Near the Agender Singularity (I ≈ 0): A and O become degenerate.')
  } else if (o <= 0.05) {
    notes.push('On the Binary-Spectrum Wall (O ≈ 0): strictly along the masc–fem continuum.')
  } else if (o >= 0.75) {
    notes.push('Strongly Abinary / Off-Spectrum (O ≥ 0.75): outside the masc–fem line.')
  }

  if (c <= 0.35) {
    notes.push('Low Certainty (C ≤ 0.35): diffuse, questioning, or exploratory state.')
  } else if (c >= 0.85) {
    notes.push('High Certainty (C ≥ 0.85): crisp, settled coordinate.')
  }

  let summary = ''
  if (i <= 0.05) {
    summary = 'Agender / Absent Gender Presence'
  } else {
    const intensityLabel = i < 0.35 ? 'Faint' : i < 0.75 ? 'Moderate' : 'Full-Intensity'
    const alignLabel =
      a < -0.6
        ? 'Masculine'
        : a < -0.15
          ? 'Masc-Leaning'
          : a <= 0.15
            ? 'Neutral / Androgynous'
            : a <= 0.6
              ? 'Fem-Leaning'
              : 'Feminine'
    const offLabel = o < 0.15 ? '' : o < 0.55 ? ' + Partial Off-Spectrum' : ' + Abinary'
    const certLabel = c < 0.35 ? 'Questioning ' : ''
    summary = `${certLabel}${intensityLabel} ${alignLabel}${offLabel}`
  }

  return { summary, notes }
}

export function parseCoordFromSearch(search: string): AiocCoord | null {
  const params = new URLSearchParams(search)
  const a = params.get('a')
  const i = params.get('i')
  const o = params.get('o')
  const c = params.get('c')
  if (a === null && i === null && o === null && c === null) return null

  const parseNum = (val: string | null, fallback: number, min: number, max: number) => {
    if (val === null) return fallback
    const n = Number(val)
    return Number.isFinite(n) ? clamp(n, min, max) : fallback
  }

  return {
    a: parseNum(a, DEFAULT_COORD.a, -1, 1),
    i: parseNum(i, DEFAULT_COORD.i, 0, 1),
    o: parseNum(o, DEFAULT_COORD.o, 0, 1),
    c: parseNum(c, DEFAULT_COORD.c, 0, 1),
  }
}

export function coordToQueryString(coord: AiocCoord): string {
  const params = new URLSearchParams()
  params.set('a', coord.a.toFixed(2))
  params.set('i', coord.i.toFixed(2))
  params.set('o', coord.o.toFixed(2))
  params.set('c', coord.c.toFixed(2))
  return `?${params.toString()}`
}
