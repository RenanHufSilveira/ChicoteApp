import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { createManagerClient, publishWhipAll, publishWhipUser, publishPoOnline } from '../mqtt'
import WhipAnimation from '../components/WhipAnimation'

const SENHA = 'mortadela'
const STALE_TIMEOUT = 25000

function LoginGate({ onSuccess }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (senha === SENHA) {
      onSuccess()
    } else {
      setErro(true)
      setSenha('')
    }
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      gap: '1.5rem', padding: '2rem', textAlign: 'center'
    }}>
      <Link to="/" style={{ alignSelf: 'flex-start', fontSize: '0.9rem' }}>← Voltar</Link>
      <h1 style={{ fontSize: '2.5rem' }}>🔒 Acesso do PO</h1>
      <p style={{ color: '#aaa' }}>Digite a senha para acessar o painel</p>
      <form onSubmit={handleSubmit} style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem'
      }}>
        <input
          type="password" value={senha}
          onChange={(e) => { setSenha(e.target.value); setErro(false) }}
          placeholder="Senha" autoFocus
          style={{
            padding: '0.8rem 1.2rem', fontSize: '1.1rem', borderRadius: '10px',
            border: erro ? '2px solid #e94560' : '2px solid #333',
            background: '#16213e', color: '#eee', outline: 'none',
            width: '250px', textAlign: 'center'
          }}
        />
        {erro && <p style={{ color: '#e94560', fontSize: '0.9rem' }}>Senha incorreta</p>}
        <button type="submit" style={{
          padding: '0.8rem 2rem', fontSize: '1.1rem', fontWeight: 'bold',
          background: 'linear-gradient(135deg, #e94560, #c0392b)', color: '#fff',
          border: 'none', borderRadius: '10px', cursor: 'pointer'
        }}>
          Entrar
        </button>
      </form>
    </div>
  )
}

export default function ManagerView() {
  const [authenticated, setAuthenticated] = useState(false)
  const [connected, setConnected] = useState(false)
  const [whipCount, setWhipCount] = useState(0)
  const [trigger, setTrigger] = useState(0)
  const [users, setUsers] = useState({})
  const [poNotified, setPoNotified] = useState(false)
  const clientRef = useRef(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setUsers((prev) => {
        const now = Date.now()
        const active = {}
        for (const [id, user] of Object.entries(prev)) {
          if (now - user.lastSeen < STALE_TIMEOUT) {
            active[id] = user
          }
        }
        return active
      })
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  const handlePresence = useCallback((data) => {
    setUsers((prev) => ({
      ...prev,
      [data.userId]: {
        name: data.userName,
        lastSeen: Date.now()
      }
    }))
  }, [])

  useEffect(() => {
    if (!authenticated) return
    const client = createManagerClient({ onPresence: handlePresence })

    client.on('connect', () => {
      setConnected(true)
      // Notificar devs que o PO entrou
      if (!poNotified) {
        publishPoOnline(client)
        setPoNotified(true)
      }
    })

    client.on('close', () => setConnected(false))
    clientRef.current = client
    return () => { client.end(true) }
  }, [authenticated, handlePresence, poNotified])

  if (!authenticated) {
    return <LoginGate onSuccess={() => setAuthenticated(true)} />
  }

  const handleWhipAll = () => {
    if (!clientRef.current || !connected) return
    publishWhipAll(clientRef.current)
    setWhipCount((c) => c + 1)
    setTrigger((t) => t + 1)
  }

  const handleWhipUser = (userId) => {
    if (!clientRef.current || !connected) return
    publishWhipUser(clientRef.current, userId)
    setWhipCount((c) => c + 1)
    setTrigger((t) => t + 1)
  }

  const userList = Object.entries(users)

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      gap: '1.5rem', padding: '2rem', textAlign: 'center', maxWidth: '700px', margin: '0 auto'
    }}>
      <Link to="/" style={{ alignSelf: 'flex-start', fontSize: '0.9rem' }}>← Voltar</Link>
      <h1 style={{ fontSize: '2.5rem' }}>👔 Painel do PO</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
        <span style={{
          width: 12, height: 12, borderRadius: '50%',
          background: connected ? '#4CAF50' : '#f44336', display: 'inline-block'
        }} />
        {connected ? 'Conectado ao broker' : 'Desconectado'}
      </div>

      <button
        onClick={handleWhipAll}
        disabled={!connected}
        aria-label="Estalar o chicote para todos"
        style={{
          padding: '1.2rem 2.5rem', fontSize: '1.3rem', fontWeight: 'bold',
          background: connected ? 'linear-gradient(135deg, #e94560, #c0392b)' : '#555',
          color: '#fff', border: 'none', borderRadius: '16px',
          cursor: connected ? 'pointer' : 'not-allowed',
          transition: 'transform 0.1s, box-shadow 0.2s',
          boxShadow: connected ? '0 4px 20px rgba(233, 69, 96, 0.4)' : 'none'
        }}
        onMouseDown={(e) => connected && (e.target.style.transform = 'scale(0.95)')}
        onMouseUp={(e) => connected && (e.target.style.transform = 'scale(1)')}
      >
        🪢 CHICOTADA GERAL
      </button>

      <p style={{ color: '#aaa', fontSize: '0.9rem' }}>
        Chicotadas: <strong style={{ color: '#FFD700' }}>{whipCount}</strong>
      </p>

      <div style={{
        width: '100%', background: '#16213e', borderRadius: '12px',
        padding: '1rem', textAlign: 'left'
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: '0.8rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', margin: 0 }}>
            Devs online ({userList.length})
          </h2>
          <span style={{ fontSize: '0.75rem', color: '#666' }}>
            Atualiza a cada 15s
          </span>
        </div>

        {userList.length === 0 ? (
          <p style={{ color: '#666', fontSize: '0.9rem', textAlign: 'center', padding: '1rem 0' }}>
            Nenhum dev conectado
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {userList.map(([userId, user]) => (
              <div key={userId} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: '#1a1a2e', borderRadius: '8px', padding: '0.6rem 1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: '#4CAF50', display: 'inline-block'
                  }} />
                  <span style={{ fontSize: '0.95rem' }}>{user.name}</span>
                </div>
                <button
                  onClick={() => handleWhipUser(userId)}
                  disabled={!connected}
                  style={{
                    padding: '0.3rem 0.8rem', fontSize: '0.8rem', fontWeight: 'bold',
                    background: connected ? '#e94560' : '#555',
                    color: '#fff', border: 'none', borderRadius: '6px',
                    cursor: connected ? 'pointer' : 'not-allowed'
                  }}
                >
                  🪢 Chicotear
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <WhipAnimation trigger={trigger} muted />
    </div>
  )
}
