import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import type { Veiculo } from '../../types'
import { Spinner } from '../../components/Spinner'

export function Estoque() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([])
  const [carregando, setCarregando] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    carregarEstoque()
  }, [])

  async function carregarEstoque() {
    try {
      const { data } = await api.get<Veiculo[]>('/admin/estoque')
      setVeiculos(data)
    } finally {
      setCarregando(false)
    }
  }

  async function handleDeletar(id: string) {
    if (!confirm('Deseja remover este veículo?')) return
    await api.delete(`/veiculos/${id}`)
    setVeiculos(prev => prev.filter(v => v.id !== id))
  }

  async function handleDestaque(id: string) {
    const { data } = await api.patch<Veiculo>(`/veiculos/${id}/destaque`)
    setVeiculos(prev => prev.map(v => v.id === id ? data : v))
  }

  async function handleVendido(id: string) {
    const { data } = await api.patch<Veiculo>(`/veiculos/${id}/vendido`)
    setVeiculos(prev => prev.map(v => v.id === id ? data : v))
  }

  if (carregando) return <Spinner />

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/admin')} style={styles.botaoVoltar}>← Voltar</button>
        <h1 style={styles.titulo}>Estoque</h1>
        <button onClick={() => navigate('/admin/veiculos/novo')} style={styles.botaoPrimario}>
          + Novo Veículo
        </button>
      </header>

      <main style={styles.main}>
        {veiculos.length === 0 ? (
          <p style={styles.vazio}>Nenhum veículo cadastrado.</p>
        ) : (
          <table style={styles.tabela}>
            <thead>
              <tr>
                <th style={styles.th}>Veículo</th>
                <th style={styles.th}>Ano</th>
                <th style={styles.th}>Preço</th>
                <th style={styles.th}>KM</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {veiculos.map(v => (
                <tr key={v.id} style={styles.tr}>
                  <td style={styles.td}>
                    <strong>{v.marca} {v.modelo}</strong>
                  </td>
                  <td style={styles.td}>{v.ano}</td>
                  <td style={styles.td}>
                    {v.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td style={styles.td}>{v.km.toLocaleString('pt-BR')} km</td>
                  <td style={styles.td}>
                    <span style={v.vendido ? styles.tagVendido : v.destaque ? styles.tagDestaque : styles.tagAtivo}>
                      {v.vendido ? 'Vendido' : v.destaque ? 'Destaque' : 'Ativo'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.acoes}>
                      <button onClick={() => navigate(`/admin/veiculos/${v.id}/editar`)} style={styles.botaoAcao}>
                        Editar
                      </button>
                      <button onClick={() => handleDestaque(v.id)} style={styles.botaoAcao}>
                        {v.destaque ? 'Remover destaque' : 'Destacar'}
                      </button>
                      <button onClick={() => handleVendido(v.id)} style={styles.botaoAcao}>
                        {v.vendido ? 'Reativar' : 'Marcar vendido'}
                      </button>
                      <button onClick={() => handleDeletar(v.id)} style={styles.botaoDeletar}>
                        Remover
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
  botaoPrimario: {
    padding: '0.5rem 1rem',
    backgroundColor: '#fff',
    color: '#1a1a1a',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  main: { padding: '2rem', overflowX: 'auto' },
  vazio: { textAlign: 'center', color: '#666' },
  tabela: { width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden' },
  th: { padding: '1rem', textAlign: 'left', backgroundColor: '#f0f0f0', fontSize: '0.85rem', fontWeight: 600, color: '#444' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '1rem', fontSize: '0.9rem', color: '#1a1a1a' },
  acoes: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' },
  botaoAcao: {
    padding: '0.3rem 0.6rem',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
  botaoDeletar: {
    padding: '0.3rem 0.6rem',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
  tagAtivo: { padding: '0.2rem 0.6rem', backgroundColor: '#dcfce7', color: '#16a34a', borderRadius: '999px', fontSize: '0.8rem' },
  tagVendido: { padding: '0.2rem 0.6rem', backgroundColor: '#f0f0f0', color: '#666', borderRadius: '999px', fontSize: '0.8rem' },
  tagDestaque: { padding: '0.2rem 0.6rem', backgroundColor: '#fef9c3', color: '#ca8a04', borderRadius: '999px', fontSize: '0.8rem' },
}