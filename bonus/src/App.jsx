import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  COLS, ROWS, VIEW, BIOME_HSL, B, SUGGESTIONS,
  generate, cleanWord, lettersOf, idx, isWalkable, revealAround, findPath,
} from './world.js'

// ---------- tiny hash router so every world has a shareable link ----------
function readHash() {
  const m = window.location.hash.match(/^#w=(.*)$/)
  if (!m) return null
  try {
    const w = cleanWord(decodeURIComponent(m[1]))
    return lettersOf(w).length ? w : null
  } catch {
    return null
  }
}
const goWord = (w) => { window.location.hash = 'w=' + encodeURIComponent(w) }
const goHome = () => { window.location.hash = '' }

export default function App() {
  const [word, setWord] = useState(readHash)
  useEffect(() => {
    const on = () => setWord(readHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return word ? <Game key={word} word={word} /> : <Title />
}

// ---------- title screen ----------
const FLOATERS = 'WORDLAND✦ABCDEFGHIJKLMNOPRSTUVWY'.split('')

function Title() {
  const [value, setValue] = useState('')
  const [err, setErr] = useState('')

  const start = (raw) => {
    const w = cleanWord(raw)
    if (!lettersOf(w).length) {
      setErr('Give me at least one letter to build a world from.')
      return
    }
    goWord(w)
  }

  return (
    <main className="title">
      <div className="floaters" aria-hidden="true">
        {FLOATERS.map((c, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              animationDelay: `${-(i * 1.7) % 14}s`,
              animationDuration: `${12 + (i % 7) * 2}s`,
              fontSize: `${18 + (i % 5) * 10}px`,
            }}
          >
            {c}
          </span>
        ))}
      </div>
      <div className="title-card">
        <p className="eyebrow">a world for every word</p>
        <h1>Wordland</h1>
        <p className="lead">
          Type any word. It becomes an island, with its own name, creatures and secrets.
          Explore the fog and recover every letter to wake the word up.
        </p>
        <form
          onSubmit={(e) => { e.preventDefault(); start(value) }}
          className="word-form"
        >
          <input
            value={value}
            onChange={(e) => { setValue(e.target.value); setErr('') }}
            placeholder="try “moonlight”"
            maxLength={24}
            autoFocus
            aria-label="Your word"
          />
          <button type="submit" className="primary">Build my world</button>
        </form>
        {err && <p className="err" role="alert">{err}</p>}
        <div className="chips">
          {SUGGESTIONS.slice(0, 8).map((s) => (
            <button key={s} className="chip" onClick={() => start(s)}>{s}</button>
          ))}
          <button
            className="chip surprise"
            onClick={() => start(SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)])}
          >
            🎲 surprise me
          </button>
        </div>
      </div>
    </main>
  )
}

// ---------- game logic (pure) ----------
function newGame(world) {
  return {
    pos: { ...world.start },
    revealed: revealAround(new Uint8Array(COLS * ROWS), world.start.x, world.start.y),
    collected: [],
    found: [],
    steps: 0,
    log: [{ kind: 'info', text: `You wash ashore on ${world.name}. Something here knows your word.` }],
  }
}

function stepTo(world, g, nx, ny) {
  const revealed = revealAround(g.revealed, nx, ny)
  let { collected, found, log } = g
  const ri = world.relics.findIndex((r) => r.x === nx && r.y === ny)
  if (ri >= 0 && !g.collected.includes(ri)) {
    collected = [...collected, ri]
    log = [...log, { kind: 'relic', text: `You found the letter “${world.relics[ri].ch}”.` }]
  }
  const li = world.landmarks.findIndex((l) => l.x === nx && l.y === ny)
  if (li >= 0 && !g.found.includes(li)) {
    const l = world.landmarks[li]
    found = [...found, li]
    log = [...log, { kind: 'lore', text: `${l.icon} ${l.name}. ${l.text}` }]
  }
  return { pos: { x: nx, y: ny }, revealed, collected, found, steps: g.steps + 1, log }
}

const ARROWS = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗']

// ---------- the game ----------
function Game({ word }) {
  const world = useMemo(() => generate(word), [word])
  const [g, setG] = useState(() => newGame(world))
  const [size, setSize] = useState({ w: 640 })
  const [dismissed, setDismissed] = useState(false)
  const [hint, setHint] = useState(null)
  const [toast, setToast] = useState('')
  const [copied, setCopied] = useState(false)

  const gRef = useRef(g)
  gRef.current = g
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const walkTimer = useRef(null)
  const toastTimer = useRef(null)

  const won = g.collected.length === world.relics.length
  const explored = Math.round((g.revealed.reduce((a, b) => a + b, 0) / g.revealed.length) * 100)

  const say = useCallback((msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 1800)
  }, [])

  const cancelWalk = useCallback(() => {
    if (walkTimer.current) { clearInterval(walkTimer.current); walkTimer.current = null }
  }, [])

  useEffect(() => () => { cancelWalk(); clearTimeout(toastTimer.current) }, [cancelWalk])

  const move = useCallback((dx, dy) => {
    cancelWalk()
    setG((prev) => {
      const nx = prev.pos.x + dx, ny = prev.pos.y + dy
      if (!isWalkable(world.tiles, nx, ny)) return prev
      return stepTo(world, prev, nx, ny)
    })
  }, [world, cancelWalk])

  // keyboard
  useEffect(() => {
    const keys = {
      ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
      ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
      ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
      ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
    }
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA/.test(e.target.tagName)) return
      const d = keys[e.key]
      if (!d) return
      e.preventDefault()
      move(d[0], d[1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [move])

  // click / tap to walk
  const onPointer = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * COLS)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS)
    const cur = gRef.current
    if (x === cur.pos.x && y === cur.pos.y) return
    const path = findPath(world.tiles, cur.revealed, cur.pos, { x, y })
    if (!path || !path.length) {
      say(cur.revealed[idx(x, y)] ? "You can't get there from here." : 'Too foggy to walk into.')
      return
    }
    cancelWalk()
    let i = 0
    walkTimer.current = setInterval(() => {
      if (i >= path.length) { cancelWalk(); return }
      const p = path[i++]
      setG((prev) => stepTo(world, prev, p.x, p.y))
    }, 75)
  }

  // compass hint to the nearest missing letter
  const whisper = () => {
    const missing = world.relics.filter((_, i) => !g.collected.includes(i))
    if (!missing.length) return
    let best = missing[0], bd = Infinity
    for (const r of missing) {
      const d = Math.abs(r.x - g.pos.x) + Math.abs(r.y - g.pos.y)
      if (d < bd) { bd = d; best = r }
    }
    const ang = Math.atan2(best.y - g.pos.y, best.x - g.pos.x)
    const arrow = ARROWS[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8]
    setHint({ steps: g.steps, text: `${arrow} the wind carries a letter from about ${bd} steps away` })
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      say('Copy the link from your address bar.')
    }
  }

  // size the canvas to its container
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: Math.max(280, Math.floor(el.clientWidth)) }))
    ro.observe(el)
    setSize({ w: Math.max(280, Math.floor(el.clientWidth)) })
    return () => ro.disconnect()
  }, [])

  // render loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const ts = size.w / COLS
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(size.w * dpr)
    canvas.height = Math.round(ts * ROWS * dpr)
    canvas.style.width = size.w + 'px'
    canvas.style.height = ts * ROWS + 'px'
    let raf

    const loop = (t) => {
      const cur = gRef.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size.w, ts * ROWS)
      const vis = (x, y) => (x - cur.pos.x) ** 2 + (y - cur.pos.y) ** 2 <= VIEW * VIEW + 1

      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const i = idx(x, y)
          const px = x * ts, py = y * ts
          if (!cur.revealed[i]) {
            // fog: lighter, desaturated violet with slow drifting wisps, clearly not deep sea
            const wisp = Math.sin(t / 1400 + x * 0.55 + y * 0.8) * 1.6 + world.shade[i] * 0.5
            ctx.fillStyle = `hsl(262 22% ${15 + wisp}%)`
            ctx.fillRect(px, py, ts + 1, ts + 1)
            continue
          }
          const b = world.tiles[i]
          let [h, s, l] = BIOME_HSL[b]
          if (b >= B.SAND) h += world.hueShift
          l += world.shade[i]
          if (b <= B.SHALLOW) l += Math.sin(t / 700 + x * 0.8 + y * 0.6) * 2
          ctx.fillStyle = `hsl(${h} ${s}% ${l}%)`
          ctx.fillRect(px, py, ts + 1, ts + 1)

          if (b === B.FOREST) {
            ctx.fillStyle = `hsl(${h} ${s + 10}% ${l - 9}%)`
            ctx.beginPath()
            ctx.moveTo(px + ts * 0.5, py + ts * 0.12)
            ctx.lineTo(px + ts * 0.18, py + ts * 0.82)
            ctx.lineTo(px + ts * 0.82, py + ts * 0.82)
            ctx.fill()
          } else if (b === B.MOUNTAIN) {
            ctx.fillStyle = `hsl(${h} ${s}% ${l - 14}%)`
            ctx.beginPath()
            ctx.moveTo(px + ts * 0.5, py + ts * 0.1)
            ctx.lineTo(px + ts * 0.08, py + ts * 0.9)
            ctx.lineTo(px + ts * 0.92, py + ts * 0.9)
            ctx.fill()
            ctx.fillStyle = 'rgba(255,255,255,.75)'
            ctx.beginPath()
            ctx.moveTo(px + ts * 0.5, py + ts * 0.1)
            ctx.lineTo(px + ts * 0.36, py + ts * 0.4)
            ctx.lineTo(px + ts * 0.64, py + ts * 0.4)
            ctx.fill()
          } else if (b === B.SWAMP) {
            ctx.strokeStyle = `hsl(${h} ${s + 15}% ${l + 12}%)`
            ctx.lineWidth = Math.max(1, ts * 0.06)
            ctx.beginPath()
            ctx.arc(px + ts * 0.5, py + ts * 0.55, ts * 0.22, 0, Math.PI * 2)
            ctx.stroke()
          }
          if (!vis(x, y)) {
            ctx.fillStyle = 'rgba(8,6,20,0.55)'
            ctx.fillRect(px, py, ts + 1, ts + 1)
          }
        }
      }

      // landmarks
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `${ts * 1.05}px serif`
      world.landmarks.forEach((l, i) => {
        if (!cur.revealed[idx(l.x, l.y)]) return
        const cx = l.x * ts + ts / 2, cy = l.y * ts + ts / 2
        const seen = cur.found.includes(i)
        ctx.save()
        ctx.globalAlpha = vis(l.x, l.y) ? 1 : 0.75
        // soft halo: gold until discovered, violet afterwards
        ctx.fillStyle = seen ? 'rgba(160,140,255,0.28)' : `rgba(255,216,107,${0.3 + Math.sin(t / 400 + i) * 0.1})`
        ctx.beginPath()
        ctx.arc(cx, cy, ts * 0.62, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowColor = seen ? '#a08cff' : '#ffd86b'
        ctx.shadowBlur = 10
        ctx.fillText(l.icon, cx, cy + 1)
        ctx.restore()
      })

      // relics (glowing letters)
      world.relics.forEach((r, i) => {
        if (cur.collected.includes(i) || !cur.revealed[idx(r.x, r.y)]) return
        const pulse = 1 + Math.sin(t / 260 + i) * 0.12
        ctx.save()
        ctx.shadowColor = '#ffd86b'
        ctx.shadowBlur = 14
        ctx.fillStyle = '#ffe9a8'
        ctx.beginPath()
        ctx.arc(r.x * ts + ts / 2, r.y * ts + ts / 2, ts * 0.36 * pulse, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        ctx.fillStyle = '#3b2a05'
        ctx.font = `700 ${ts * 0.5}px Cinzel, serif`
        ctx.fillText(r.ch, r.x * ts + ts / 2, r.y * ts + ts / 2 + 1)
      })

      // player
      const bob = Math.sin(t / 300) * ts * 0.03
      ctx.save()
      ctx.shadowColor = '#ffffff'
      ctx.shadowBlur = 16
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(cur.pos.x * ts + ts / 2, cur.pos.y * ts + ts / 2 + bob, ts * 0.32, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      ctx.fillStyle = '#6c4cf0'
      ctx.beginPath()
      ctx.arc(cur.pos.x * ts + ts / 2, cur.pos.y * ts + ts / 2 + bob, ts * 0.16, 0, Math.PI * 2)
      ctx.fill()

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [world, size])

  const letters = world.relics
  const activeHint = hint && hint.steps === g.steps ? hint.text : null
  const recent = g.log.slice(-6).reverse()

  return (
    <main className="game">
      <header className="topbar">
        <button className="ghost" onClick={goHome}>← New word</button>
        <div className="world-title">
          <h2>{world.name}</h2>
          <p>{world.tagline}</p>
        </div>
        <button className="ghost" onClick={share}>{copied ? 'Link copied ✓' : 'Share world'}</button>
      </header>

      <div className="layout">
        <section className="map-col">
          <div className="map" ref={wrapRef}>
            <canvas ref={canvasRef} onPointerDown={onPointer} aria-label="World map" />
            {toast && <div className="toast">{toast}</div>}
          </div>

          <div className="dpad" aria-label="Move controls">
            <button aria-label="Up" onClick={() => move(0, -1)}>▲</button>
            <button aria-label="Left" onClick={() => move(-1, 0)}>◀</button>
            <button aria-label="Down" onClick={() => move(0, 1)}>▼</button>
            <button aria-label="Right" onClick={() => move(1, 0)}>▶</button>
          </div>
          <p className="hintline">Arrow keys / WASD to walk, or tap any lit tile.</p>
        </section>

        <aside className="panel">
          <div className="card">
            <h3>Recover the word</h3>
            <div className="slots">
              {letters.map((r, i) => (
                <span key={i} className={'slot' + (g.collected.includes(i) ? ' on' : '')}>
                  {g.collected.includes(i) ? r.ch : '·'}
                </span>
              ))}
            </div>
            <div className="stats">
              <span><b>{g.collected.length}/{letters.length}</b> letters</span>
              <span><b>{g.steps}</b> steps</span>
              <span><b>{explored}%</b> explored</span>
            </div>
            <button className="primary wide" onClick={whisper} disabled={won}>🧭 Ask the wind</button>
            {activeHint && <p className="whisper">{activeHint}</p>}
          </div>

          <div className="card">
            <h3>Journal</h3>
            <ul className="journal">
              {recent.map((l, i) => (
                <li key={g.log.length - i} className={l.kind}>{l.text}</li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3>Locals <small>({world.landmarks.length} landmarks, {world.stats.landPct}% land, mostly {world.stats.top.toLowerCase()})</small></h3>
            <ul className="locals">
              {world.creatures.map((c) => (
                <li key={c.name}><span>{c.icon}</span><div><b>{c.name}</b> {c.text}</div></li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {won && !dismissed && (
        <div className="overlay" role="dialog" aria-modal="true">
          <div className="win">
            <p className="eyebrow">the word awakens</p>
            <h2>“{world.word}”</h2>
            <p>
              You recovered every letter in <b>{g.steps}</b> steps and explored <b>{explored}%</b> of{' '}
              {world.name}. The island exhales, and the fog turns to confetti.
            </p>
            <div className="win-actions">
              <button className="primary" onClick={goHome}>Build another world</button>
              <button className="ghost" onClick={share}>{copied ? 'Link copied ✓' : 'Share this world'}</button>
              <button className="ghost" onClick={() => setDismissed(true)}>Keep exploring</button>
            </div>
            <div className="confetti" aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => (
                <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.25}s`, background: `hsl(${(i * 47) % 360} 80% 65%)` }} />
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
