import { useState, useRef, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function AIChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', text: '¡Hola! Puedo consultar la base de datos del CRM. Pregúntame cualquier cosa, por ejemplo:\n• ¿Cuánto paga de renta el inquilino del piso de Alcalá 23?\n• ¿Qué contratos vencen este año?\n• ¿Qué inmuebles gestiona Luis Jerez?' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function handleSend() {
    const question = input.trim()
    if (!question || loading) return
    setMessages(m => [...m, { role: 'user', text: question }])
    setInput('')
    setLoading(true)
    try {
      const { data, error } = await supabase.functions.invoke('ai-chat', { body: { question } })
      if (error) throw error
      setMessages(m => [...m, { role: 'assistant', text: data?.answer || 'Sin respuesta.' }])
    } catch (err) {
      setMessages(m => [...m, { role: 'assistant', text: 'Error al conectar con el asistente.' }])
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        title="Asistente IA"
        style={{
          position: 'fixed', bottom: 24, right: 24,
          width: 52, height: 52, borderRadius: '50%',
          background: 'var(--accent, #6366f1)', color: '#fff',
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)', zIndex: 10000, fontSize: 22,
          transition: 'transform 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        {open ? '✕' : '✦'}
      </button>

      {open && (
        <div style={{
          position: 'fixed', bottom: 86, right: 24, width: 360, height: 480,
          background: 'var(--bg, #fff)', border: '1px solid var(--border, #e5e7eb)',
          borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
          display: 'flex', flexDirection: 'column', zIndex: 9999, overflow: 'hidden',
        }}>
          <div style={{
            padding: '12px 16px', background: 'var(--accent, #6366f1)',
            color: '#fff', fontWeight: 600, fontSize: 14,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 18 }}>✦</span>
            Asistente IA — CRM Tegos
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '85%', padding: '8px 12px',
                  borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  background: msg.role === 'user' ? 'var(--accent, #6366f1)' : 'var(--bg2, #f3f4f6)',
                  color: msg.role === 'user' ? '#fff' : 'var(--text, #111)',
                  fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{ padding: '8px 14px', borderRadius: '14px 14px 14px 4px', background: 'var(--bg2, #f3f4f6)', color: 'var(--text3, #9ca3af)', fontSize: 13 }}>Consultando...</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border, #e5e7eb)', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <textarea
              value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
              placeholder="Escribe tu pregunta..." rows={1}
              style={{
                flex: 1, resize: 'none', border: '1px solid var(--border, #e5e7eb)',
                borderRadius: 10, padding: '8px 10px', fontSize: 13, fontFamily: 'inherit',
                background: 'var(--bg, #fff)', color: 'var(--text, #111)', outline: 'none', lineHeight: 1.4,
              }}
            />
            <button onClick={handleSend} disabled={loading || !input.trim()}
              style={{
                background: 'var(--accent, #6366f1)', color: '#fff', border: 'none',
                borderRadius: 10, padding: '8px 14px',
                cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                opacity: loading || !input.trim() ? 0.5 : 1, fontSize: 16, lineHeight: 1,
              }}
            >➤</button>
          </div>
        </div>
      )}
    </>
  )
}
