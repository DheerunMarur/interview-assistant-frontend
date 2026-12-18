import { useState } from 'react'
import ReactMarkdown from 'react-markdown'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])

  async function signup() {
    setAuthError('')
    const response = await fetch('http://127.0.0.1:8000/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    if (!response.ok) {
      const err = await response.json()
      setAuthError(err.detail)
      return
    }
    login()
  }

  async function login() {
    setAuthError('')
    const formData = new URLSearchParams()
    formData.append('username', username)
    formData.append('password', password)

    const response = await fetch('http://127.0.0.1:8000/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData,
    })
    if (!response.ok) {
      setAuthError('Incorrect username or password')
      return
    }
    const data = await response.json()
    localStorage.setItem('token', data.access_token)
    setToken(data.access_token)
  }

  function logout() {
  localStorage.removeItem('token')
  setToken(null)
  setMessages([])
  setUsername('')
  setPassword('')
}

  async function sendMessage() {
    if (!input.trim()) return
    setMessages((prev) => [...prev, { role: 'user', text: input }])
    setInput('')

    const response = await fetch('http://127.0.0.1:8000/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message: input }),
    })

    if (response.status === 401) {
      logout()
      return
    }
    const data = await response.json()
setMessages((prev) => [...prev, { role: 'ai', text: data.reply, sources: data.sources }])  }

  if (!token) {
    return (
      <div style={{ maxWidth: 400, margin: '80px auto', fontFamily: 'sans-serif' }}>
        <h2>Login / Signup</h2>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
        {authError && <p style={{ color: 'red' }}>{authError}</p>}
        <button onClick={login} style={{ padding: 8, marginRight: 8 }}>Login</button>
        <button onClick={signup} style={{ padding: 8 }}>Sign Up</button>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h2>Interview Assistant Chat</h2>
        <button onClick={logout} style={{ padding: 8, height: 36 }}>Logout</button>
      </div>
      <div style={{ border: '1px solid #ccc', minHeight: 300, padding: 10, marginBottom: 10 }}>
        {messages.map((msg, i) => (
  <div key={i} style={{ marginBottom: 12 }}>
    <strong>{msg.role === 'user' ? 'You' : 'AI'}:</strong>
    {msg.role === 'ai' ? <ReactMarkdown>{msg.text}</ReactMarkdown> : <p>{msg.text}</p>}
    {msg.sources && msg.sources.length > 0 && (
      <details style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
        <summary>Sources ({msg.sources.length})</summary>
        {msg.sources.map((src, j) => (
          <p key={j} style={{ margin: '4px 0' }}>{src}</p>
        ))}
      </details>
    )}
  </div>
))}
      </div>
      <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." style={{ width: '80%', padding: 8 }} />
      <button onClick={sendMessage} style={{ padding: 8 }}>Send</button>
    </div>
  )
}

export default App