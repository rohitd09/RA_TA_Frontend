import { useState, useRef, useCallback } from 'react'
import {
  Pencil,
  Microscope,
  GraduationCap,
  Search,
  SendHorizonal,
  History,
  BookOpen,
  Lightbulb,
  Atom,
  FlaskConical,
} from 'lucide-react'

import AgentToggle from './components/AgentToggle.jsx'
import ResponseDisplay from './components/ResponseDisplay.jsx'
import SymbolBackground from './components/SymbolBackground.jsx'

/* ─── API base ─── */
const BASE_URL = '/api'

/**
 * extractFinalResponse — parses the backend's Workflow Response payload.
 *
 * The backend may return one of two shapes:
 *   A) A plain string  → returned as-is  (TA agent simple case)
 *   B) An object with a `messages` array (ReAct multi-step agent)
 *      Each message has a `type` field: "human", "ai", or "tool".
 *      AI messages that made tool calls have empty `content` with `tool_calls` populated.
 *      The FINAL answer is the last AI message whose `content` is a non-empty string.
 */
function extractFinalResponse(workflowResponse) {
  // Case A — plain string (TA agent)
  if (typeof workflowResponse === 'string') {
    return workflowResponse.trim()
  }

  // Case B — object with messages array (RA / ReAct multi-step agent)
  if (workflowResponse && Array.isArray(workflowResponse.messages)) {
    const messages = workflowResponse.messages

    // Walk backwards to find the last AI message with actual text content
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i]
      if (msg.type === 'ai') {
        // Non-empty string content — this is the final answer
        if (typeof msg.content === 'string' && msg.content.trim().length > 0) {
          return msg.content.trim()
        }
        // Some providers return content as an array of parts; skip tool-call-only messages
        if (Array.isArray(msg.content)) {
          const textParts = msg.content
            .filter(p => p.type === 'text' && p.text && p.text.trim().length > 0)
            .map(p => p.text.trim())
          if (textParts.length > 0) return textParts.join('\n\n')
        }
      }
    }

    // Fallback: return raw JSON if no clean AI message found
    return JSON.stringify(workflowResponse, null, 2)
  }

  // Absolute fallback
  return JSON.stringify(workflowResponse, null, 2)
}

/* ─── Example queries per agent ─── */
const TA_SUGGESTIONS = [
  'Explain pointers in C',
  'What is recursion?',
  'Arrays vs linked lists',
  'How does malloc work?',
]

const RA_SUGGESTIONS = [
  'Transformer architecture in NLP',
  'Quantum computing fundamentals',
  'CRISPR gene editing overview',
  'Reinforcement learning survey',
]

export default function App() {
  const [isRA, setIsRA]       = useState(false)
  const [query, setQuery]     = useState('')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState(null)
  const [error, setError]     = useState(null)
  const [lastQuery, setLastQuery] = useState('')
  const [history, setHistory] = useState([])

  const textareaRef = useRef(null)

  /* ─── Switch agent ─── */
  function handleToggle() {
    setIsRA(prev => !prev)
    setResponse(null)
    setError(null)
    setQuery('')
  }

  /* ─── Submit query ─── */
  /* ─── Submit query ─── */
  const handleSubmit = useCallback(async (queryOverride, isRaOverride) => {
    const q = (queryOverride || query).trim()
    if (!q || loading) return

    setLoading(true)
    setError(null)
    setResponse(null)
    setLastQuery(q)

    const targetIsRA = isRaOverride !== undefined ? isRaOverride : isRA

    const endpoint = targetIsRA
      ? `${BASE_URL}/generate_research_summary/${encodeURIComponent(q)}`
      : `${BASE_URL}/generate-homework/${encodeURIComponent(q)}`

    try {
      const res = await fetch(endpoint)
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}: ${res.statusText}`)
      }
      const data = await res.json()

      // Parse the Workflow Response — may be a string or a ReAct messages object
      const workflowPayload = data['Workflow Response'] ?? data
      const text = extractFinalResponse(workflowPayload)
      setResponse(text)

      // Save to history (deduplicate)
      setHistory(prev => {
        const entry = { q, agent: targetIsRA ? 'RA' : 'TA' }
        const filtered = prev.filter(h => h.q !== q).slice(0, 8)
        return [entry, ...filtered]
      })
    } catch (err) {
      setError(err.message || 'An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [query, isRA, loading])

  /* ─── Textarea keyboard handler ─── */
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  /* ─── Suggestion click ─── */
  function handleSuggestion(s) {
    setQuery(s)
    handleSubmit(s)
    textareaRef.current?.focus()
  }

  /* ─── History chip click ─── */
  function handleHistory(item) {
    const targetRA = item.agent === 'RA'
    setQuery(item.q)
    if (targetRA !== isRA) {
      setIsRA(targetRA)
    }
    handleSubmit(item.q, targetRA)
  }

  const suggestions = isRA ? RA_SUGGESTIONS : TA_SUGGESTIONS
  const showEmpty   = !loading && !response && !error

  return (
    <div className={`app-wrapper ${isRA ? 'theme-ra' : 'theme-ta'}`}>

      {/* ── Animated Background ── */}
      <SymbolBackground isRA={isRA} />

      {/* ── Header ── */}
      <header className="app-header">
        <div className="logo-area">
          <div className="logo-icon-wrap">
            {isRA
              ? <Microscope size={22} />
              : <GraduationCap size={22} />
            }
          </div>
          <div className="logo-text">
            <span className="logo-title">MIT AOE AI Agents</span>
            <span className="logo-sub">{isRA ? 'Research Assistant' : 'Teaching Assistant'}</span>
          </div>
        </div>

        <div className="header-badge">
          <span className="status-dot" />
          {isRA ? 'RA' : 'TA'} · Online
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="hero-section">
        {/* Agent Badge */}
        <div className="hero-agent-label">
          {isRA
            ? <><FlaskConical size={13} /> Research Assistant</>
            : <><Pencil size={13} /> Teaching Assistant</>
          }
        </div>

        {/* Heading */}
        <h1 className="hero-title">
          {isRA ? (
            <>Ask your <span className="accent-word">Research</span> Questions</>
          ) : (
            <>Ask your <span className="accent-word">Homework</span> Questions</>
          )}
        </h1>

        {/* Description */}
        <p className="hero-description">
          {isRA
            ? 'Get deep research summaries, literature reviews, and expert analysis from across the internet and academic databases.'
            : 'Get clear, curriculum-aligned answers for C programming and MIT AOE coursework — powered by your course materials and the web.'
          }
        </p>

        {/* Toggle */}
        <AgentToggle isRA={isRA} onToggle={handleToggle} />
      </section>

      {/* ── Main Content ── */}
      <main className="main-content">

        {/* Query Card */}
        <div className="query-card">
          <div className="query-label">
            {isRA ? <Search size={14} /> : <BookOpen size={14} />}
            {isRA ? 'Research Query' : 'Your Question'}
          </div>
          <div className="query-input-wrap">
            <textarea
              id="query-input"
              ref={textareaRef}
              className="query-textarea"
              placeholder={isRA
                ? 'e.g. Summarise recent advances in transformer models…'
                : 'e.g. Explain how pointers work in C…'
              }
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              aria-label={isRA ? 'Research query input' : 'Homework question input'}
              disabled={loading}
            />
            <button
              id="submit-query-btn"
              className="submit-btn"
              onClick={() => handleSubmit()}
              disabled={loading || !query.trim()}
              aria-label="Submit query"
            >
              <SendHorizonal size={16} />
              {loading ? (isRA ? 'Searching…' : 'Thinking…') : 'Ask'}
            </button>
          </div>
        </div>

        {/* Empty State with Suggestions */}
        {showEmpty && (
          <div className="empty-state">
            <div className="empty-icon-ring">
              {isRA ? <Atom size={30} /> : <Lightbulb size={30} />}
            </div>
            <p className="empty-title">
              {isRA ? 'Ready to research' : 'Ready to help'}
            </p>
            <p className="empty-sub">
              {isRA
                ? 'Type a topic above and I\'ll generate a detailed research summary.'
                : 'Ask any question from your C programming syllabus!'
              }
            </p>
            {/* Suggestion Chips */}
            <div className="suggestion-chips">
              {suggestions.map((s) => (
                <button
                  key={s}
                  id={`suggestion-${s.replace(/\s+/g, '-').toLowerCase().slice(0, 30)}`}
                  className="suggestion-chip"
                  onClick={() => handleSuggestion(s)}
                  aria-label={`Suggest: ${s}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Response / Loading / Error */}
        <ResponseDisplay
          isRA={isRA}
          loading={loading}
          error={error}
          response={response}
          query={lastQuery}
        />

      </main>

      {/* ── History ── */}
      {history.length > 0 && (
        <section className="history-section" aria-label="Recent queries">
          <div className="history-title">
            <History size={12} />
            Recent Queries
          </div>
          <div className="history-list">
            {history.map((item, i) => (
              <button
                key={i}
                id={`history-chip-${i}`}
                className="history-chip"
                onClick={() => handleHistory(item)}
                title={`${item.agent}: ${item.q}`}
                aria-label={`Repeat query: ${item.q}`}
              >
                {item.agent === 'RA' ? <FlaskConical size={11} /> : <Pencil size={11} />}
                {item.q.length > 35 ? item.q.slice(0, 35) + '…' : item.q}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Footer ── */}
      <footer className="app-footer">
        MIT AOE &mdash; AI Agents &mdash; Built with <span>Vite + React</span> &mdash; Powered by <span>LangGraph</span>
      </footer>

    </div>
  )
}
