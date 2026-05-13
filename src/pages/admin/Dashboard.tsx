import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api/axios'
import type { Dashboard as DashboardType } from '../../types'
import { Spinner } from '../../components/Spinner'

export function Dashboard() {
  const [dados, setDados] = useState<DashboardType | null>(null)
  const [carregando, setCarregando] = useState(true)
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.get<DashboardType>('/admin/dashboard')
      .then(res => setDados(res.data))
      .finally(() => setCarregando(false))
  }, [])

  function handleLogout() {
    logout()
    navigate('/admin/login')
  }

  if (carregando) return <Spinner />

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.titulo}>Painel Admin</h1>
        <div style={styles.headerDir}>
          <span style={styles.nomeUsuario}>{usuario?.nome}</span>
          <button onClick={handleLogout} style={styles.botaoLogout}>Sair</button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.acoes}>
          <button onClick={() => navigate('/admin/estoque')} style={styles.botao}>
            Ver Estoque
          </button>
          <button onClick={() => navigate('/admin/veiculos/novo')} style={styles.botaoPrimario}>
            + Cadastrar Veículo
          </button>
          <button onClick={() => navigate('/admin/leads')} style={styles.botao}>
            Ver Leads
          </button>
        </div>

        <div style={styles.cards}>
          <div style={styles.card}>
            <span style={styles.cardValor}>{dados?.total ?? '-'}</span>
            <span style={styles.cardLabel}>Total de Veículos</span>
          </div>
          <div style={styles.card}>
            <span style={styles.cardValor}>{dados?.ativos ?? '-'}</span>
            <span style={styles.cardLabel}>Disponíveis</span>
          </div>
          <div style={styles.card}>
            <span style={styles.cardValor}>{dados?.vendidos ?? '-'}</span>
            <span style={styles.cardLabel}>Vendidos</span>
          </div>
          <div style={styles.card}>
            <span style={styles.cardValor}>{dados?.destaques ?? '-'}</span>
            <span style={styles.cardLabel}>Destaques</span>
          </div>
        </div>
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    padding: '1rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titulo: { margin: 0, fontSize: '1.2rem' },
  headerDir: { display: 'flex', alignItems: 'center', gap: '1rem' },
  nomeUsuario: { fontSize: '0.9rem', color: '#ccc' },
  botaoLogout: {
    padding: '0.4rem 0.8rem',
    backgroundColor: 'transparent',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  main: { padding: '2rem' },
  acoes: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  },
  botao: {
    padding: '0.65rem 1.2rem',
    backgroundColor: '#fff',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  botaoPrimario: {
    padding: '0.65rem 1.2rem',
    backgroundColor: '#1a1a1a',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 600,
  },
  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1rem',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  cardValor: { fontSize: '2rem', fontWeight: 700, color: '#1a1a1a' },
  cardLabel: { fontSize: '0.85rem', color: '#666' },
}