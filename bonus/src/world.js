// Wordland world generator: every word deterministically becomes a unique island world.

export const COLS = 40
export const ROWS = 26
export const VIEW = 5 // vision radius in tiles

export const B = {
  DEEP: 0, SHALLOW: 1, SAND: 2, GRASS: 3, FOREST: 4,
  SWAMP: 5, DESERT: 6, MOUNTAIN: 7, SNOW: 8,
}
export const BIOME_NAMES = [
  'Deep Sea', 'Shallows', 'Beach', 'Meadow', 'Whisperwood',
  'Mire', 'Dunes', 'Peaks', 'Glacier',
]
// [hue, saturation, lightness]
export const BIOME_HSL = [
  [225, 55, 17], [205, 60, 31], [45, 55, 62], [100, 40, 40], [135, 40, 25],
  [165, 30, 29], [32, 60, 55], [220, 8, 45], [210, 25, 88],
]

// ---------- seeded randomness ----------
function xmur3(str) {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return (h ^= h >>> 16) >>> 0
  }
}
function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function hash2(x, y, s) {
  let h = s ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const smooth = (t) => t * t * (3 - 2 * t)
function vnoise(x, y, s) {
  const x0 = Math.floor(x), y0 = Math.floor(y)
  const fx = smooth(x - x0), fy = smooth(y - y0)
  const a = hash2(x0, y0, s), b = hash2(x0 + 1, y0, s)
  const c = hash2(x0, y0 + 1, s), d = hash2(x0 + 1, y0 + 1, s)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}
function fbm(x, y, s) {
  let v = 0, amp = 0.5, f = 1
  for (let i = 0; i < 4; i++) {
    v += amp * vnoise(x * f, y * f, s + i * 101)
    f *= 2
    amp /= 2
  }
  return v
}

// ---------- helpers ----------
export const idx = (x, y) => y * COLS + x
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS
export const isWalkable = (tiles, x, y) =>
  inBounds(x, y) && tiles[idx(x, y)] !== B.DEEP && tiles[idx(x, y)] !== B.SNOW

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

function terrain(seed, attempt) {
  const s = (seed + attempt * 7919) >>> 0
  const ox = s % 97, oy = (s >>> 7) % 89
  const tiles = new Uint8Array(COLS * ROWS)
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const nx = (x / (COLS - 1) - 0.5) * 2
      const ny = (y / (ROWS - 1) - 0.5) * 2
      const d = Math.sqrt(nx * nx + ny * ny * 1.1)
      const e = fbm(x / 7 + ox, y / 7 + oy, s) * 1.3 - d * 0.55 + 0.14
      const m = fbm(x / 6 + oy, y / 6 + ox, s ^ 0x9e37)
      let b
      if (e < 0.3) b = B.DEEP
      else if (e < 0.4) b = B.SHALLOW
      else if (e < 0.44) b = B.SAND
      else if (e > 0.82) b = B.SNOW
      else if (e > 0.74) b = B.MOUNTAIN
      else if (m > 0.64 && e < 0.52) b = B.SWAMP
      else if (m > 0.55) b = B.FOREST
      else if (m < 0.38) b = B.DESERT
      else b = B.GRASS
      tiles[idx(x, y)] = b
    }
  }
  return tiles
}

function components(tiles) {
  const comp = new Int16Array(COLS * ROWS).fill(-1)
  const sizes = []
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (comp[idx(x, y)] !== -1 || !isWalkable(tiles, x, y)) continue
      const id = sizes.length
      let n = 0
      const q = [[x, y]]
      comp[idx(x, y)] = id
      while (q.length) {
        const [cx, cy] = q.pop()
        n++
        for (const [dx, dy] of DIRS) {
          const nx = cx + dx, ny = cy + dy
          if (isWalkable(tiles, nx, ny) && comp[idx(nx, ny)] === -1) {
            comp[idx(nx, ny)] = id
            q.push([nx, ny])
          }
        }
      }
      sizes.push(n)
    }
  }
  return { comp, sizes }
}

// ---------- flavor text ----------
const ADJ = ['Whispering', 'Forgotten', 'Gilded', 'Hollow', 'Crooked', 'Luminous', 'Sleeping', 'Silver', 'Wandering', 'Velvet', 'Ember', 'Frostbitten', 'Singing', 'Midnight', 'Tangled', 'Ancient']
const NOUN = ['Spire', 'Well', 'Lighthouse', 'Orchard', 'Gate', 'Statue', 'Ruins', 'Bridge', 'Library', 'Obelisk', 'Grove', 'Fountain', 'Throne', 'Market', 'Observatory', 'Cairn']
const ICONS = ['🗼', '⛲', '🏮', '🌳', '🚪', '🗿', '🏚️', '🌉', '📚', '🔮', '🍄', '⛩️', '🪑', '🏕️', '🔭', '🪨']
const LORE = [
  'Travelers say the stones here hum the first letter of "{w}" when no one is listening.',
  'A mapmaker once swore this place appears only to people thinking of "{w}".',
  'Someone carved "{w}" into the base, then the carving rearranged itself overnight.',
  'The locals trade stories about "{w}" here, and pay in moonlight.',
  'Fog gathers here whenever somebody says "{w}" out loud.',
  'A tiny door at the bottom reads: "{w}, back in five minutes."',
  'Echoes bounce here, but they come back as "{w}" every time.',
  'It smells faintly of rain, old paper, and the idea of "{w}".',
]
const CREATURE_ADJ = ['Moss-backed', 'Polite', 'Suspicious', 'Glowing', 'Sleepy', 'Three-eyed', 'Tiny', 'Enormous', 'Mildly cursed', 'Philosophical']
const CREATURES = [
  ['🦊', 'Fox'], ['🐉', 'Wyrm'], ['🦉', 'Owl'], ['🐙', 'Octopus'], ['🐌', 'Snail'],
  ['🦌', 'Stag'], ['🐸', 'Toad'], ['🦇', 'Bat'], ['🐢', 'Tortoise'], ['🦑', 'Squid'],
]
const CREATURE_TEXT = [
  'guards the tides and refuses to explain why.',
  'collects lost vowels and keeps them in a hat.',
  'is the self-appointed mayor of the {biome}.',
  'will only talk to you about the weather.',
  'has been waiting here since before "{w}" had a name.',
]
const REALM = ['Realm', 'Isles', 'Kingdom', 'Wilds', 'Reach', 'Expanse', 'Hollow', 'Dominion']
const SYL_A = ['Al', 'Be', 'Cor', 'Dun', 'El', 'Fen', 'Gal', 'Hol', 'Ith', 'Kal', 'Lor', 'Mor', 'Nar', 'Ost', 'Pel', 'Quin', 'Ral', 'Syl', 'Tor', 'Ul', 'Vel', 'Wyn', 'Yar', 'Zan']
const SYL_B = ['a', 'o', 'e', 'i', 'u', 'ia', 'ou', 'ae']
const SYL_C = ['dor', 'wick', 'mere', 'thal', 'ven', 'gard', 'lon', 'rest', 'fall', 'shire', 'mont', 'haven']
const MOODS = [
  'A world that grew from a single word.',
  'A place stitched together out of letters and fog.',
  'Somebody dreamed this up and then forgot to wake it.',
  'An island that exists only while it is being read.',
]

const pick = (r, arr) => arr[Math.floor(r() * arr.length)]
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

export function cleanWord(raw) {
  return (raw || '').replace(/\s+/g, ' ').trim().slice(0, 24)
}
export function lettersOf(word) {
  return [...word].filter((c) => /\p{L}/u.test(c)).slice(0, 10)
}

export function generate(rawWord) {
  const word = cleanWord(rawWord)
  const seedFn = xmur3(word.toLowerCase())
  const seed = seedFn()
  const r = mulberry32(seedFn())

  // terrain, retry until the main landmass is big enough
  let tiles, comp, sizes, best = -1
  for (let attempt = 0; attempt < 12; attempt++) {
    tiles = terrain(seed, attempt)
    ;({ comp, sizes } = components(tiles))
    best = sizes.length ? sizes.indexOf(Math.max(...sizes)) : -1
    if (best >= 0 && sizes[best] >= 220) break
  }
  const mainland = []
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) if (comp[idx(x, y)] === best) mainland.push({ x, y })

  // start: mainland tile closest to the center, preferring gentle terrain
  let start = mainland[0]
  let bestScore = Infinity
  for (const t of mainland) {
    const b = tiles[idx(t.x, t.y)]
    const gentle = b === B.GRASS || b === B.SAND || b === B.FOREST ? 0 : 3
    const sc = Math.hypot(t.x - COLS / 2, t.y - ROWS / 2) + gentle
    if (sc < bestScore) { bestScore = sc; start = t }
  }

  const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
  const taken = [start]
  const place = (minStart, minOther) => {
    for (let tries = 0; tries < 400; tries++) {
      const relax = tries > 250 ? 2 : 0
      const t = mainland[Math.floor(r() * mainland.length)]
      if (dist(t, start) < Math.max(2, minStart - relax)) continue
      if (taken.some((o) => dist(t, o) < Math.max(2, minOther - relax))) continue
      taken.push(t)
      return t
    }
    const t = mainland[Math.floor(r() * mainland.length)]
    taken.push(t)
    return t
  }

  const letters = lettersOf(word)
  const relics = letters.map((ch, i) => ({ ...place(8, 5), ch: ch.toUpperCase(), i }))

  const landmarks = []
  const usedNames = new Set()
  for (let i = 0; i < 6; i++) {
    const t = place(3, 4)
    let a, n
    do { a = Math.floor(r() * ADJ.length); n = Math.floor(r() * NOUN.length) }
    while (usedNames.has(a + '-' + n))
    usedNames.add(a + '-' + n)
    landmarks.push({
      x: t.x, y: t.y, icon: ICONS[n],
      name: `The ${ADJ[a]} ${NOUN[n]}`,
      text: pick(r, LORE).replaceAll('{w}', word),
    })
  }

  // biome stats
  const counts = new Array(9).fill(0)
  for (let i = 0; i < tiles.length; i++) counts[tiles[i]]++
  const landTotal = counts.slice(1).reduce((a, b) => a + b, 0) || 1
  let top = B.GRASS, topN = -1
  for (let b = 2; b <= 7; b++) if (counts[b] > topN) { topN = counts[b]; top = b }

  // creatures
  const creatures = []
  const cu = new Set()
  while (creatures.length < 3) {
    const c = Math.floor(r() * CREATURES.length)
    if (cu.has(c)) continue
    cu.add(c)
    creatures.push({
      icon: CREATURES[c][0],
      name: `${pick(r, CREATURE_ADJ)} ${CREATURES[c][1]}`,
      text: pick(r, CREATURE_TEXT)
        .replaceAll('{w}', word)
        .replaceAll('{biome}', BIOME_NAMES[top]),
    })
  }

  // name
  const place1 = pick(r, SYL_A) + pick(r, SYL_B) + pick(r, SYL_C)
  const name = `${cap(place1)}, ${pick(r, REALM)} of ${cap(word)}`

  // shading for texture
  const shade = new Float32Array(COLS * ROWS)
  for (let i = 0; i < shade.length; i++) shade[i] = (r() - 0.5) * 5
  const hueShift = (seed % 80) - 40

  return {
    word, name, tagline: pick(r, MOODS), tiles, shade, hueShift, start,
    relics, landmarks, creatures,
    stats: { landPct: Math.round((landTotal / tiles.length) * 100), top: BIOME_NAMES[top] },
  }
}

// ---------- exploration ----------
export function revealAround(revealed, x, y) {
  const out = new Uint8Array(revealed)
  for (let dy = -VIEW; dy <= VIEW; dy++)
    for (let dx = -VIEW; dx <= VIEW; dx++) {
      if (dx * dx + dy * dy > VIEW * VIEW + 1) continue
      const nx = x + dx, ny = y + dy
      if (inBounds(nx, ny)) out[idx(nx, ny)] = 1
    }
  return out
}

// BFS over tiles that are walkable AND already revealed (no walking into the fog by click)
export function findPath(tiles, revealed, from, to) {
  if (!isWalkable(tiles, to.x, to.y) || !revealed[idx(to.x, to.y)]) return null
  const prev = new Int32Array(COLS * ROWS).fill(-2)
  prev[idx(from.x, from.y)] = -1
  const q = [from]
  for (let h = 0; h < q.length; h++) {
    const c = q[h]
    if (c.x === to.x && c.y === to.y) break
    for (const [dx, dy] of DIRS) {
      const nx = c.x + dx, ny = c.y + dy
      if (!isWalkable(tiles, nx, ny) || !revealed[idx(nx, ny)] || prev[idx(nx, ny)] !== -2) continue
      prev[idx(nx, ny)] = idx(c.x, c.y)
      q.push({ x: nx, y: ny })
    }
  }
  if (prev[idx(to.x, to.y)] === -2) return null
  const path = []
  let cur = idx(to.x, to.y)
  while (cur !== -1 && cur !== idx(from.x, from.y)) {
    path.push({ x: cur % COLS, y: Math.floor(cur / COLS) })
    cur = prev[cur]
  }
  return path.reverse()
}

export const SUGGESTIONS = ['moonlight', 'spaghetti', 'procrastination', 'octopus', 'nostalgia', 'midnight snack', 'dragon', 'monday', 'cheese', 'quantum', 'friendship', 'tuesday']
