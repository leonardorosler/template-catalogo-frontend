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

export function Catalogo() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([])
  const [favoritos, setFavoritos] = useState<string[]>([])
  const [carregando, setCarregando] = useState(true)
  const [filtros, setFiltros] = useState({
    marca: '',
    modelo: '',
    preco_max: '',
    combustivel: '',
    cambio: '',
  })
  const navigate = useNavigate()
  const sessionId = getSessionId()

  useEffect(() => {
    carregarFavoritos()
    carregarVeiculos()
  }, [])

  async function carregarVeiculos(params?: Record<string, string>) {
    setCarregando(true)
    try {
      const { data } = await api.get<Veiculo[]>('/veiculos', { params })
      setVeiculos(data)
    } finally {
      setCarregando(false)
    }
  }

  async function carregarFavoritos() {
    try {
      const { data } = await api.get<Veiculo[]>(`/favoritos?sessionId=${sessionId}`)
      setFavoritos(data.map(v => v.id))
    } catch {}
  }

  async function handleFavoritar(veiculoId: string) {
    if (favoritos.includes(veiculoId)) {
      await api.delete(`/favoritos/${veiculoId}`, { data: { sessionId } })
      setFavoritos(prev => prev.filter(id => id !== veiculoId))
    } else {
      await api.post('/favoritos', { sessionId, veiculoId })
      setFavoritos(prev => [...prev, veiculoId])
    }
  }

  function handleFiltrar(e: React.FormEvent) {
    e.preventDefault()
    const params: Record<string, string> = {}
    Object.entries(filtros).forEach(([k, v]) => { if (v) params[k] = v })
    carregarVeiculos(params)
  }

  function handleLimpar() {
    setFiltros({ marca: '', modelo: '', preco_max: '', combustivel: '', cambio: '' })
    carregarVeiculos()
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.titulo} onClick={() => navigate('/')}>🚗 Catálogo</h1>
        <button onClick={() => navigate('/favoritos')} style={styles.botaoFavoritos}>
          ❤️ Favoritos ({favoritos.length})
        </button>
      </header>

      <div style={styles.layout}>
        <aside style={styles.sidebar}>
          <form onSubmit={handleFiltrar} style={styles.filtros}>
            <h3 style={styles.filtroTitulo}>Filtros</h3>

            <div style={styles.campo}>
              <label style={styles.label}>Marca</label>
              <input
                value={filtros.marca}
                onChange={e => setFiltros(p => ({ ...p, marca: e.target.value }))}
                style={styles.input}
                placeholder="Ex: Toyota"
              />
            </div>

            <div style={styles.campo}>
              <label style={styles.label}>Modelo</label>
              <input
                value={filtros.modelo}
                onChange={e => setFiltros(p => ({ ...p, modelo: e.target.value }))}
                style={styles.input}
                placeholder="Ex: Corolla"
              />
            </div>

            <div style={styles.campo}>
              <label style={styles.label}>Preço máximo</label>
              <input
                type="number"
                value={filtros.preco_max}
                onChange={e => setFiltros(p => ({ ...p, preco_max: e.target.value }))}
                style={styles.input}
                placeholder="Ex: 80000"
              />
            </div>

            <div style={styles.campo}>
              <label style={styles.label}>Combustível</label>
              <select
                value={filtros.combustivel}
                onChange={e => setFiltros(p => ({ ...p, combustivel: e.target.value }))}
                style={styles.input}
              >
                <option value="">Todos</option>
                {['GASOLINA', 'ETANOL', 'FLEX', 'DIESEL', 'ELETRICO', 'HIBRIDO'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div style={styles.campo}>
              <label style={styles.label}>Câmbio</label>
              <select
                value={filtros.cambio}
                onChange={e => setFiltros(p => ({ ...p, cambio: e.target.value }))}
                style={styles.input}
              >
                <option value="">Todos</option>
                {['MANUAL', 'AUTOMATICO', 'CVT'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <button type="submit" style={styles.botaoPrimario}>Filtrar</button>
            <button type="button" onClick={handleLimpar} style={styles.botaoSecundario}>Limpar</button>
          </form>
        </aside>

        <main style={styles.main}>
          {carregando ? (
            <Spinner />
          ) : veiculos.length === 0 ? (
            <p style={styles.info}>Nenhum veículo encontrado.</p>
          ) : (
            <div style={styles.grid}>
              {veiculos.map(v => (
                <CardVeiculo
                  key={v.id}
                  veiculo={v}
                  favoritado={favoritos.includes(v.id)}
                  onFavoritar={handleFavoritar}
                />
              ))}
            </div>
          )}
        </main>
      </div>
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
  titulo: { margin: 0, fontSize: '1.2rem', cursor: 'pointer' },
  botaoFavoritos: {
    padding: '0.4rem 0.8rem',
    backgroundColor: 'transparent',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  layout: { display: 'flex', gap: '1.5rem', padding: '1.5rem' },
  sidebar: { width: '240px', flexShrink: 0 },
  filtros: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  filtroTitulo: { margin: 0, fontSize: '1rem', color: '#1a1a1a' },
  campo: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  label: { fontSize: '0.8rem', fontWeight: 600, color: '#444' },
  input: {
    padding: '0.5rem',
    borderRadius: '4px',
    border: '1px solid #ddd',
    fontSize: '0.9rem',
    backgroundColor: '#fff',
  },
  botaoPrimario: {
    padding: '0.6rem',
    backgroundColor: '#1a1a1a',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  botaoSecundario: {
    padding: '0.6rem',
    backgroundColor: '#f0f0f0',
    color: '#444',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  main: { flex: 1 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1rem',
  },
  info: { textAlign: 'center', color: '#666', marginTop: '2rem' },
}