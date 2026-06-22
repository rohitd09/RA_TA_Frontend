import { useEffect, useRef } from 'react'

/* TA symbols: classroom / pencil related */
const TA_SYMBOLS = ['✏️', '📐', '📏', '📚', '🖊️', '📝', '🎓', '🏫', '📖', '💡', '📌', '✏️', '🔢', '🧮']

/* RA symbols: research / science related */
const RA_SYMBOLS = ['🔬', '🔭', '🧬', '⚗️', '🧪', '🔍', '📡', '🛸', '⚛️', '🔎', '📊', '🧠', '💻', '🌐']

const SYMBOL_COUNT = 14

/**
 * SymbolBackground — Generates floating animated emoji symbols based on the active agent theme.
 */
export default function SymbolBackground({ isRA }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const symbols = isRA ? RA_SYMBOLS : TA_SYMBOLS
    const container = containerRef.current
    if (!container) return

    // Clear old symbols
    container.innerHTML = ''

    for (let i = 0; i < SYMBOL_COUNT; i++) {
      const span = document.createElement('span')
      span.className = 'float-symbol'
      span.textContent = symbols[i % symbols.length]

      // Randomize position and timing
      const leftPct = Math.random() * 92 + 2
      const delay   = Math.random() * 16
      const dur     = 14 + Math.random() * 14
      const fontSize = 1.0 + Math.random() * 1.5

      span.style.left          = `${leftPct}%`
      span.style.bottom        = `-${40 + Math.random() * 60}px`
      span.style.animationDelay    = `${delay}s`
      span.style.animationDuration = `${dur}s`
      span.style.fontSize      = `${fontSize}rem`

      container.appendChild(span)
    }
  }, [isRA])

  return (
    <>
      {/* Chalk lines (TA) / Grid (RA) */}
      <div className="bg-chalklines" />
      <div className="bg-grid" />

      {/* Glow orbs */}
      <div className="glow-orb glow-orb-1" />
      <div className="glow-orb glow-orb-2" />

      {/* Floating symbols */}
      <div
        ref={containerRef}
        className="bg-canvas"
        aria-hidden="true"
      />
    </>
  )
}
