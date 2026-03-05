import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '2rem',
      textAlign: 'center'
    }}>
      <h1 style={{ fontSize: '3rem' }}>🪢 Chicote App</h1>
      <p style={{ fontSize: '1.2rem', color: '#aaa' }}>
        Escolha sua visualização
      </p>
      <div style={{ display: 'flex', gap: '2rem' }}>
        <Link to="/gerente" style={{
          padding: '1rem 2rem',
          background: '#e94560',
          borderRadius: '12px',
          color: '#fff',
          fontSize: '1.2rem'
        }}>
          👔 Product Owner
        </Link>
        <Link to="/usuario" style={{
          padding: '1rem 2rem',
          background: '#0f3460',
          borderRadius: '12px',
          color: '#fff',
          fontSize: '1.2rem'
        }}>
          💻 Dev
        </Link>
      </div>
    </div>
  )
}
