import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

/*
  WARNING: This demo calls OpenAI directly from the browser using
  VITE_OPENAI_API_KEY. This exposes your API key to anyone who can
  view the site and network traffic. Do NOT use this approach in
  production. Use a backend proxy to keep your key secret.
*/

type Role = 'user' | 'assistant' | 'system'
type ChatMessage = { id: string; role: Role; content: string }

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: crypto.randomUUID(),
    role: "system",
    content: "You are a helpful assistant."
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading])

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault()
    if (!canSend) return

    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: 'user', content: input.trim() }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
      if (!apiKey) {
        throw new Error('Missing VITE_OPENAI_API_KEY in environment')
      }

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.7,
          messages: [...messages, userMessage].map(({ role, content }) => ({ role, content })),
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json() as any
      const content: string = data?.choices?.[0]?.message?.content ?? ''
      const ai: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: content || '(no response)' }
      setMessages(prev => [...prev, ai])
    } catch (err: any) {
      const ai: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: `Error: ${String(err?.message ?? err)}` }
      setMessages(prev => [...prev, ai])
    } finally {
      setLoading(false)
    }
  }

  const ThinkingDots = () => (
    <div className="thinking">
      <span></span>
      <span></span>
      <span></span>
    </div>
  )

  return (
    <div className="app">
      <div className="chat" ref={chatRef}>
        {messages.filter(m => m.role !== 'system').map(m => (
          <div key={m.id} className={`msg ${m.role === 'user' ? 'user' : 'assistant'}`}>
            {m.role === 'assistant' && <div className="avatar">AI</div>}
            <div className="bubble">{m.content}</div>
            {m.role === 'user' && <div className="avatar">You</div>}
          </div>
        ))}
        {loading && (
          <div className="msg assistant">
            <div className="avatar">AI</div>
            <div className="bubble">
              <ThinkingDots />
            </div>
          </div>
        )}
      </div>
      <div className="composer">
        <form onSubmit={sendMessage}>
          <textarea
            rows={1}
            placeholder="Type your message..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void sendMessage()
              }
            }}
          />
          <button className="send-btn" type="submit" disabled={!canSend}>
            {loading ? 'Sending...' : 'Send'}
          </button>
        </form>
        <div className="hint">Shift+Enter for newline • Press Enter to send</div>
      </div>
    </div>
  )
}

export default App
