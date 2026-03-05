import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { createUserClient } from '../mqtt'
import WhipAnimation from '../components/WhipAnimation'
import PoAlert from '../components/PoAlert'

function sendNotification(text) {
  if (!('Notification' in window)) return
  if (Notification.permission === 'granted') {
    new Notification(text, {
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🪢</text></svg>'
    })
  }
}

function generateUserId() {
  return Math.random().toString(36).slice(2, 10)
}

export default function UserView() {
  const [name, setName] = useState('')
  const [joined, setJoined] = useState(false)
  const [connected, setConnected] = useState(false)
  const [trigger, setTrigger] = useState(0)
  const [lastWhip, setLastWhip] = useState(null)
  const [showPoAlert, setShowPoAlert] = useState(false)
  const [notifPermission, setNotifPermission] = useState(
    'Notification' in window ? Notification.permission : 'denied'
  )
  const clientRef = useRef(null)
  const userIdRef = useRef(generateUserId())

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then((perm) => setNotifPermission(perm))
    }
  }, [])

  const handleJoin = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setJoined(true)
  }

  const handlePoAlertDone = useCallback(() => {
    setShowPoAlert(false)
  }, [])

  useEffect(() => {
    if (!joined) return

    const client = createUserClient({
      userId: userIdRef.current,
      userName: name.trim(),
      onWhip: () => {
        setTrigger((t) => t + 1)
        setLastWhip(new Date().toLocaleTimeString('pt-BR'))
        sendNotification('🪢 Chicotada recebida')
      },
      onPoOnline: () => {
        setShowPoAlert(true)
        sendNotification('👁 O PO está observando')
      }
    })

    client.on('connect', () => setConnected(true))
    client.on('close', () => setConnected(false))
    clientRef.current = client

    return () => {
      if (client._heartbeatInterval) clearInterval(client._heartbeatInterval)
      client.end(true)
    }
  }, [joined, name])

  const requestPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then((perm) => setNotifPermission(perm))
    }
  }

  if (!joined) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '1.5rem', padding: '2rem', textAlign: 'center'
      }}>
        <Link to="/" style={{ alignSelf: 'flex-start', fontSize: '0.9rem' }}>← Voltar</Link>
        <h1 style={{ fontSize: '2.5rem' }}>💻 Entrar como Dev</h1>
        <p style={{ color: '#aaa' }}>Digite seu nome para entrar</p>
        <form onSubmit={handleJoin} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem'
        }}>
          <input
            type="text" value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome" autoFocus maxLength={30}
            style={{
              padding: '0.8rem 1.2rem', fontSize: '1.1rem', borderRadius: '10px',
              border: '2px solid #333', background: '#16213e', color: '#eee',
              outline: 'none', width: '250px', textAlign: 'center'
            }}
          />
          <button type="submit" style={{
            padding: '0.8rem 2rem', fontSize: '1.1rem', fontWeight: 'bold',
            background: 'linear-gradient(135deg, #0f3460, #1a5276)', color: '#fff',
            border: 'none', borderRadius: '10px', cursor: 'pointer'
          }}>
            Entrar
          </button>
        </form>
      </div>
    )
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      gap: '1.5rem', padding: '2rem', textAlign: 'center'
    }}>
      <PoAlert visible={showPoAlert} onDone={handlePoAlertDone} />

      <Link to="/" style={{ alignSelf: 'flex-start', fontSize: '0.9rem' }}>← Voltar</Link>
      <h1 style={{ fontSize: '2.5rem' }}>💻 {name}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
        <span style={{
          width: 12, height: 12, borderRadius: '50%',
          background: connected ? '#4CAF50' : '#f44336', display: 'inline-block'
        }} />
        {connected ? 'Conectado - Aguardando chicotada...' : 'Conectando ao broker...'}
      </div>

      {notifPermission !== 'granted' && (
        <button onClick={requestPermission} style={{
          padding: '0.5rem 1rem', background: '#0f3460', color: '#fff',
          border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem'
        }}>
          🔔 Ativar notificações
        </button>
      )}

      <WhipAnimation trigger={trigger} />

      {lastWhip && (
        <p style={{ color: '#aaa', fontSize: '0.9rem' }}>
          Última chicotada: <strong style={{ color: '#FFD700' }}>{lastWhip}</strong>
        </p>
      )}
    </div>
  )
}
