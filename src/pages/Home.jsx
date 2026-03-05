import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '1.5rem',
      textAlign: 'center',
      padding: '2rem',
      maxWidth: '700px'
    }}>
      <h1 style={{ fontSize: '2.2rem', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
        🪢 ChicoteApp — Gestão Ágil de Produtividade
      </h1>

      <p style={{ fontSize: '1rem', color: '#aaa', lineHeight: 1.6 }}>
        O ChicoteApp é uma aplicação de produtividade para times de desenvolvimento
        que usa um conceito inovador: gamificação ao contrário.
      </p>
      <p style={{ fontSize: '1rem', color: '#aaa', lineHeight: 1.6 }}>
        Aqui, quem produz mais… recebe paz. Quem faz menos… ganha mais
        "incentivos motivacionais". 🐎
      </p>

      <p style={{ fontSize: '1.1rem', color: '#ccc', marginTop: '0.5rem' }}>
        Escolha uma opção e experimente o melhor da produtividade. ⚡💻
      </p>

      <div style={{ display: 'flex', gap: '2rem', marginTop: '0.5rem' }}>
        <Link to="/gerente" style={{
          padding: '1rem 2rem', background: '#e94560',
          borderRadius: '12px', color: '#fff', fontSize: '1.2rem'
        }}>
          👔 Product Owner
        </Link>
        <Link to="/usuario" style={{
          padding: '1rem 2rem', background: '#0f3460',
          borderRadius: '12px', color: '#fff', fontSize: '1.2rem'
        }}>
          💻 Dev
        </Link>
      </div>
    </div>
  )
}
