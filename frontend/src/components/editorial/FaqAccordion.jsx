import React, { useState } from 'react'
import { Plus, Minus } from 'lucide-react'

export function FaqAccordion({ items = [] }) {
  const [openIdx, setOpenIdx] = useState(0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {items.map((item, idx) => {
        const isOpen = openIdx === idx
        return (
          <div key={item.q} className={`mj-faq-item ${isOpen ? 'is-open' : ''}`}>
            <button
              type="button"
              className="mj-faq-btn"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
            >
              <span style={{ fontWeight: isOpen ? 500 : 400 }}>{item.q}</span>
              <span className="mj-faq-icon" aria-hidden="true">
                {isOpen ? <Minus size={14} /> : <Plus size={14} />}
              </span>
            </button>
            {isOpen && <div className="mj-faq-body">{item.a}</div>}
          </div>
        )
      })}
    </div>
  )
}

export default FaqAccordion
