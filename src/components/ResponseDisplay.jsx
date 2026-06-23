import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  GraduationCap,
  Microscope,
  Copy,
  Check,
  Volume2,
  AlertTriangle,
} from 'lucide-react'

/**
 * ResponseDisplay — renders loading skeleton, error state, or markdown-formatted response.
 *
 * Markdown is rendered via react-markdown + remark-gfm so that RA responses
 * (which use ### headings, **bold**, bullet lists, numbered lists, code blocks,
 * blockquotes, and inline links) display beautifully.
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
    // Strip markdown syntax for cleaner TTS
    const plainText = response
      .replace(/#{1,6}\s+/g, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`{1,3}[^`]*`{1,3}/g, '')
      .replace(/>\s*/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    const utterance = new SpeechSynthesisUtterance(plainText)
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
        <div className="response-body markdown-body">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {response}
          </ReactMarkdown>
        </div>
      </div>
    )
  }

  return null
}

/* ─── Custom markdown component overrides (themed to design system) ─── */
const markdownComponents = {
  // Headings
  h1: ({ children }) => <h1 className="md-h1">{children}</h1>,
  h2: ({ children }) => <h2 className="md-h2">{children}</h2>,
  h3: ({ children }) => <h3 className="md-h3">{children}</h3>,
  h4: ({ children }) => <h4 className="md-h4">{children}</h4>,

  // Paragraphs
  p: ({ children }) => <p className="md-p">{children}</p>,

  // Bold / italic
  strong: ({ children }) => <strong className="md-strong">{children}</strong>,
  em: ({ children }) => <em className="md-em">{children}</em>,

  // Lists
  ul: ({ children }) => <ul className="md-ul">{children}</ul>,
  ol: ({ children }) => <ol className="md-ol">{children}</ol>,
  li: ({ children }) => <li className="md-li">{children}</li>,

  // Code — inline and block
  code: ({ inline, className, children }) => {
    if (inline) {
      return <code className="md-code-inline">{children}</code>
    }
    return (
      <div className="md-code-block-wrap">
        <pre className="md-code-block">
          <code>{children}</code>
        </pre>
      </div>
    )
  },

  // Blockquote
  blockquote: ({ children }) => <blockquote className="md-blockquote">{children}</blockquote>,

  // Horizontal rule
  hr: () => <hr className="md-hr" />,

  // Links — open in new tab safely
  a: ({ href, children }) => (
    <a
      className="md-link"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),

  // Tables (GFM)
  table: ({ children }) => (
    <div className="md-table-wrap">
      <table className="md-table">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead>{children}</thead>,
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr className="md-tr">{children}</tr>,
  th: ({ children }) => <th className="md-th">{children}</th>,
  td: ({ children }) => <td className="md-td">{children}</td>,
}
