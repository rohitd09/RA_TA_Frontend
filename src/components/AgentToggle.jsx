import { Pencil, FlaskConical } from 'lucide-react'

/**
 * AgentToggle — sliding pill switch between TA and RA agents.
 * @param {boolean} isRA - true if Research Assistant is active
 * @param {function} onToggle - callback to flip the agent
 */
export default function AgentToggle({ isRA, onToggle }) {
  return (
    <div className="toggle-container" role="group" aria-label="Switch between Teaching and Research Assistant">
      {/* TA Label */}
      <span className={`toggle-label ta-label ${isRA ? 'inactive' : ''}`}>
        <Pencil size={14} />
        TA Agent
      </span>

      {/* Sliding Track */}
      <button
        id="agent-toggle-btn"
        className="toggle-track"
        onClick={onToggle}
        role="switch"
        aria-checked={isRA}
        aria-label={isRA ? 'Switch to Teaching Assistant' : 'Switch to Research Assistant'}
        title={isRA ? 'Click to switch to Teaching Assistant' : 'Click to switch to Research Assistant'}
      >
        <span className={`toggle-thumb ${isRA ? 'is-ra' : ''}`}>
          {isRA
            ? <FlaskConical size={14} />
            : <Pencil size={14} />
          }
        </span>
      </button>

      {/* RA Label */}
      <span className={`toggle-label ra-label ${!isRA ? 'inactive' : ''}`}>
        <FlaskConical size={14} />
        RA Agent
      </span>
    </div>
  )
}
