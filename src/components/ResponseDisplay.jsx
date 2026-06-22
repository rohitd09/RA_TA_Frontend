import { useState } from 'react'
import {
  GraduationCap,
  Microscope,
  Copy,
  Check,
  Volume2,
  BookOpen,
  Search,
  AlertTriangle
} from 'lucide-react'

/**
 * ResponseDisplay — renders loading skeleton, error state, or formatted response.
 */
export default function ResponseDisplay({ isRA, loading, error, response, query }) {

  const [copied, setCopied] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  function handleCopy() {
    if (!response) return
    navigator.clipboard.writeText(response).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function handleSpeak() {
    if (!response || !window.speechSynthesis) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(response)
    utterance.rate = 0.95
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  const AgentIcon = isRA ? Microscope : GraduationCap
  const agentLabel = isRA ? 'Research Assistant' : 'Teaching Assistant'

  /* ─── Loading Skeleton ─── */
  if (loading) {
    return (
      <div className="skeleton-card" aria-busy="true" aria-label="Loading response">
        <div className="skeleton-header">
          <div className="skeleton-block skeleton-icon" />
          <div className="skeleton-block skeleton-title" />
        </div>
        <div className="skeleton-block skeleton-line skeleton-line-full" />
        <div className="skeleton-block skeleton-line skeleton-line-90" />
        <div className="skeleton-block skeleton-line skeleton-line-80" />
        <div className="skeleton-block skeleton-line skeleton-line-full" />
        <div className="skeleton-block skeleton-line skeleton-line-65" />
        <div className="skeleton-block skeleton-line skeleton-line-80" />
        <div className="loading-dots" aria-label="Generating response">
          <div className="loading-dot" />
          <div className="loading-dot" />
          <div className="loading-dot" />
        </div>
      </div>
    )
  }

  /* ─── Error State ─── */
  if (error) {
    return (
      <div className="error-card" role="alert">
        <div className="error-icon-wrap">
          <AlertTriangle />
        </div>
        <div className="error-content">
          <h4>Failed to get response</h4>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  /* ─── Response ─── */
  if (response) {
    return (
      <div className="response-card" role="region" aria-label="Agent response">
        <div className="response-header">
          <div className="response-meta">
            <AgentIcon size={16} />
            <span className="response-meta-title">{agentLabel}</span>
            {query && (
              <span className="response-query-preview" title={query}>
                &ldquo;{query}&rdquo;
              </span>
            )}
          </div>
          <div className="response-actions">
            <button
              id="copy-response-btn"
              className={`action-btn ${copied ? 'copied' : ''}`}
              onClick={handleCopy}
              title="Copy response"
              aria-label="Copy response to clipboard"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              id="speak-response-btn"
              className="action-btn"
              onClick={handleSpeak}
              title={speaking ? 'Stop reading' : 'Read aloud'}
              aria-label={speaking ? 'Stop reading aloud' : 'Read response aloud'}
              style={speaking ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : {}}
            >
              <Volume2 size={13} />
              {speaking ? 'Stop' : 'Listen'}
            </button>
          </div>
        </div>
        <div className="response-body">
          {formatResponse(response)}
        </div>
      </div>
    )
  }

  return null
}

/* ─── Simple formatter: bold **text**, numbered lists ─── */
function formatResponse(text) {
  if (!text) return null
  // Split into lines and wrap numbered items
  const lines = text.split('\n')
  return lines.map((line, i) => {
    // Bold markdown (**word**)
    const parts = line.split(/(\*\*[^*]+\*\*)/g)
    const formatted = parts.map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j}>{part.slice(2, -2)}</strong>
      }
      return part
    })
    return (
      <span key={i}>
        {formatted}
        {i < lines.length - 1 && <br />}
      </span>
    )
  })
}
