import { useNavigate } from 'react-router-dom'
import type { Veiculo } from '../types'

interface Props {
  veiculo: Veiculo
  favoritado?: boolean
  onFavoritar?: (id: string) => void
}

export function CardVeiculo({ veiculo, favoritado = false, onFavoritar }: Props) {
  const navigate = useNavigate()
  const foto = veiculo.fotos?.[0]?.url

  return (
    <div style={styles.card}>
      <div style={styles.imagemContainer} onClick={() => navigate(`/veiculo/${veiculo.id}`)}>
        {foto ? (
          <img src={foto} alt={`${veiculo.marca} ${veiculo.modelo}`} style={styles.imagem} />
        ) : (
          <div style={styles.semFoto}>Sem foto</div>
        )}
        {veiculo.destaque && <span style={styles.tagDestaque}>Destaque</span>}
      </div>

      <div style={styles.info}>
        <h3 style={styles.nome} onClick={() => navigate(`/veiculo/${veiculo.id}`)}>
          {veiculo.marca} {veiculo.modelo}
        </h3>
        <p style={styles.detalhes}>
          {veiculo.ano} · {veiculo.km.toLocaleString('pt-BR')} km · {veiculo.combustivel}
        </p>
        <div style={styles.rodape}>
          <span style={styles.preco}>
            {veiculo.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
          {onFavoritar && (
            <button onClick={() => onFavoritar(veiculo.id)} style={styles.botaoFavorito}>
              {favoritado ? '❤️' : '🤍'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    cursor: 'default',
    transition: 'transform 0.2s',
  },
  imagemContainer: {
    position: 'relative',
    cursor: 'pointer',
  },
  imagem: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
    display: 'block',
  },
  semFoto: {
    width: '100%',
    height: '200px',
    backgroundColor: '#f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#999',
    fontSize: '0.9rem',
  },
  tagDestaque: {
    position: 'absolute',
    top: '0.5rem',
    left: '0.5rem',
    backgroundColor: '#facc15',
    color: '#1a1a1a',
    padding: '0.2rem 0.6rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: 600,
  },
  info: { padding: '1rem' },
  nome: {
    margin: '0 0 0.25rem',
    fontSize: '1rem',
    fontWeight: 700,
    color: '#1a1a1a',
    cursor: 'pointer',
  },
  detalhes: {
    margin: '0 0 0.75rem',
    fontSize: '0.85rem',
    color: '#666',
  },
  rodape: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  preco: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#1a1a1a',
  },
  botaoFavorito: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.2rem',
    padding: '0.2rem',
  },
}