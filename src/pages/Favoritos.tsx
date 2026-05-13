import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { CardVeiculo } from '../components/CardVeiculo'
import type { Veiculo } from '../types'
import { Spinner } from '../components/Spinner'

const SESSION_KEY = 'catalogo_session_id'

function getSessionId() {
  let id = localStorage.getItem(SESSION_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(SESSION_KEY, id)
  }
  return id
}

export function Favoritos() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([])
  const [carregando, setCarregando] = useState(true)
  const navigate = useNavigate()
  const sessionId = getSessionId()

  useEffect(() => {
    carregarFavoritos()
  }, [])

  async function carregarFavoritos() {
    try {
      const { data } = await api.get<Veiculo[]>(`/favoritos?sessionId=${sessionId}`)
      setVeiculos(data)
    } finally {
      setCarregando(false)
    }
  }

  async function handleDesfavoritar(veiculoId: string) {
    await api.delete(`/favoritos/${veiculoId}`, { data: { sessionId } })
    setVeiculos(prev => prev.filter(v => v.id !== veiculoId))
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/catalogo')} style={styles.botaoVoltar}>← Voltar</button>
        <h1 style={styles.titulo}>❤️ Favoritos</h1>
        <div />
      </header>

      <main style={styles.main}>
        {carregando ? (
          <Spinner />
        ) : veiculos.length === 0 ? (
          <div style={styles.vazio}>
            <p>Você ainda não favoritou nenhum veículo.</p>
            <button onClick={() => navigate('/catalogo')} style={styles.botaoPrimario}>
              Ver catálogo
            </button>
          </div>
        ) : (
          <div style={styles.grid}>
            {veiculos.map(v => (
              <CardVeiculo
                key={v.id}
                veiculo={v}
                favoritado={true}
                onFavoritar={handleDesfavoritar}
              />
            ))}
          </div>
        )}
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
  botaoVoltar: {
    padding: '0.4rem 0.8rem',
    backgroundColor: 'transparent',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  main: { padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  info: { textAlign: 'center', color: '#666' },
  vazio: { textAlign: 'center', color: '#666', marginTop: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1rem',
  },
  botaoPrimario: {
    padding: '0.65rem 1.5rem',
    backgroundColor: '#1a1a1a',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 600,
  },
}