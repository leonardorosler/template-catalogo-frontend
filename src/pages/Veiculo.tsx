import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import type { Veiculo as VeiculoType } from '../types'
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

export function Veiculo() {
  const [veiculo, setVeiculo] = useState<VeiculoType | null>(null)
  const [fotoAtiva, setFotoAtiva] = useState(0)
  const [favoritado, setFavoritado] = useState(false)
  const { id } = useParams()
  const navigate = useNavigate()
  const sessionId = getSessionId()

  useEffect(() => {
    api.get<VeiculoType>(`/veiculos/${id}`).then(({ data }) => {
      setVeiculo(data)
    })
    api.get<VeiculoType[]>(`/favoritos?sessionId=${sessionId}`).then(({ data }) => {
      setFavoritado(data.some(v => v.id === id))
    })
  }, [id])

  async function handleFavoritar() {
    if (favoritado) {
      await api.delete(`/favoritos/${id}`, { data: { sessionId } })
      setFavoritado(false)
    } else {
      await api.post('/favoritos', { sessionId, veiculoId: id })
      setFavoritado(true)
    }
  }

  function handleWhatsApp() {
    if (!veiculo) return
    const texto = `Olá! Tenho interesse no ${veiculo.marca} ${veiculo.modelo} ${veiculo.ano}.`
    const numero = import.meta.env.VITE_WHATSAPP ?? ''
    window.open(`https://wa.me/${numero}?text=${encodeURIComponent(texto)}`, '_blank')
  }

  if (!veiculo) return <Spinner />

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/catalogo')} style={styles.botaoVoltar}>← Voltar</button>
        <h1 style={styles.titulo}>{veiculo.marca} {veiculo.modelo}</h1>
        <div />
      </header>

      <main style={styles.main}>
        <div style={styles.layout}>
          {/* Galeria */}
          <div style={styles.galeria}>
            <div style={styles.fotoGrande}>
              {veiculo.fotos.length > 0 ? (
                <img
                  src={veiculo.fotos[fotoAtiva].url}
                  alt={`${veiculo.marca} ${veiculo.modelo}`}
                  style={styles.imagemGrande}
                />
              ) : (
                <div style={styles.semFoto}>Sem fotos</div>
              )}
            </div>

            {veiculo.fotos.length > 1 && (
              <div style={styles.miniaturas}>
                {veiculo.fotos.map((foto, i) => (
                  <img
                    key={foto.id}
                    src={foto.url}
                    onClick={() => setFotoAtiva(i)}
                    style={{
                      ...styles.miniatura,
                      border: i === fotoAtiva ? '2px solid #1a1a1a' : '2px solid transparent',
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Detalhes */}
          <div style={styles.detalhes}>
            <div style={styles.cabecalho}>
              <div>
                <h2 style={styles.nomeVeiculo}>{veiculo.marca} {veiculo.modelo}</h2>
                <p style={styles.anoKm}>{veiculo.ano} · {veiculo.km.toLocaleString('pt-BR')} km</p>
              </div>
              <button onClick={handleFavoritar} style={styles.botaoFavorito}>
                {favoritado ? '❤️' : '🤍'}
              </button>
            </div>

            <p style={styles.preco}>
              {veiculo.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>

            <div style={styles.specs}>
              <div style={styles.spec}>
                <span style={styles.specLabel}>Combustível</span>
                <span style={styles.specValor}>{veiculo.combustivel}</span>
              </div>
              <div style={styles.spec}>
                <span style={styles.specLabel}>Câmbio</span>
                <span style={styles.specValor}>{veiculo.cambio}</span>
              </div>
              <div style={styles.spec}>
                <span style={styles.specLabel}>Cor</span>
                <span style={styles.specValor}>{veiculo.cor}</span>
              </div>
            </div>

            {veiculo.descricao && (
              <div style={styles.descricao}>
                <h4 style={styles.descricaoTitulo}>Descrição</h4>
                <p style={styles.descricaoTexto}>{veiculo.descricao}</p>
              </div>
            )}

            <button onClick={handleWhatsApp} style={styles.botaoWhatsApp}>
              💬 Falar no WhatsApp
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', backgroundColor: '#f5f5f5' },
  loading: { padding: '2rem', textAlign: 'center' },
  header: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    padding: '1rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titulo: { margin: 0, fontSize: '1.1rem' },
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
  layout: { display: 'flex', gap: '2rem', flexWrap: 'wrap' },
  galeria: { flex: '1 1 500px' },
  fotoGrande: { borderRadius: '8px', overflow: 'hidden', marginBottom: '0.75rem' },
  imagemGrande: { width: '100%', height: '380px', objectFit: 'cover', display: 'block' },
  semFoto: {
    width: '100%',
    height: '380px',
    backgroundColor: '#e0e0e0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#999',
  },
  miniaturas: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' },
  miniatura: {
    width: '80px',
    height: '60px',
    objectFit: 'cover',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  detalhes: { flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  cabecalho: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  nomeVeiculo: { margin: '0 0 0.25rem', fontSize: '1.5rem', color: '#1a1a1a' },
  anoKm: { margin: 0, color: '#666', fontSize: '0.9rem' },
  botaoFavorito: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' },
  preco: { margin: 0, fontSize: '2rem', fontWeight: 700, color: '#1a1a1a' },
  specs: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  spec: {
    backgroundColor: '#fff',
    borderRadius: '6px',
    padding: '0.75rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
    flex: '1 1 80px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  },
  specLabel: { fontSize: '0.75rem', color: '#888' },
  specValor: { fontSize: '0.9rem', fontWeight: 600, color: '#1a1a1a' },
  descricao: { backgroundColor: '#fff', borderRadius: '6px', padding: '1rem' },
  descricaoTitulo: { margin: '0 0 0.5rem', fontSize: '0.9rem', color: '#444' },
  descricaoTexto: { margin: 0, fontSize: '0.95rem', color: '#555', lineHeight: 1.6 },
  botaoWhatsApp: {
    padding: '0.9rem',
    backgroundColor: '#25d366',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
}