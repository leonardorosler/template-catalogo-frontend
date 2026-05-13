import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { Spinner } from '../../components/Spinner'

interface Lead {
  id: string
  tipo: 'VENDER_CARRO' | 'FINANCIAMENTO'
  nome: string
  telefone: string
  email?: string
  dados: Record<string, string>
  lido: boolean
  criadoEm: string
}

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [carregando, setCarregando] = useState(true)
  const [filtro, setFiltro] = useState<'TODOS' | 'VENDER_CARRO' | 'FINANCIAMENTO'>('TODOS')
  const navigate = useNavigate()

  useEffect(() => { carregarLeads() }, [])

  async function carregarLeads() {
    try {
      const params = filtro !== 'TODOS' ? { tipo: filtro } : {}
      const { data } = await api.get<Lead[]>('/leads', { params })
      setLeads(data)
    } finally {
      setCarregando(false)
    }
  }

  async function handleLido(id: string) {
    const { data } = await api.patch<Lead>(`/leads/${id}/lido`)
    setLeads(prev => prev.map(l => l.id === id ? data : l))
  }

  const leadsFiltrados = filtro === 'TODOS' ? leads : leads.filter(l => l.tipo === filtro)

  if (carregando) return <Spinner />

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/admin')} style={styles.botaoVoltar}>← Voltar</button>
        <h1 style={styles.titulo}>Leads</h1>
        <div />
      </header>

      <main style={styles.main}>
        <div style={styles.filtros}>
          {(['TODOS', 'VENDER_CARRO', 'FINANCIAMENTO'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              style={{ ...styles.filtroBotao, ...(filtro === f ? styles.filtroAtivo : {}) }}
            >
              {f === 'TODOS' ? 'Todos' : f === 'VENDER_CARRO' ? 'Vender Carro' : 'Financiamento'}
            </button>
          ))}
        </div>

        {leadsFiltrados.length === 0 ? (
          <p style={styles.vazio}>Nenhum lead encontrado.</p>
        ) : (
          <div style={styles.lista}>
            {leadsFiltrados.map(lead => (
              <div key={lead.id} style={{ ...styles.card, opacity: lead.lido ? 0.6 : 1 }}>
                <div style={styles.cardHeader}>
                  <div>
                    <span style={lead.tipo === 'VENDER_CARRO' ? styles.tagVender : styles.tagFinanciamento}>
                      {lead.tipo === 'VENDER_CARRO' ? 'Vender Carro' : 'Financiamento'}
                    </span>
                    <h3 style={styles.nome}>{lead.nome}</h3>
                    <p style={styles.contato}>
                      📞 {lead.telefone}
                      {lead.email && ` · ✉️ ${lead.email}`}
                    </p>
                  </div>
                  <div style={styles.cardAcoes}>
                    <span style={styles.data}>
                      {new Date(lead.criadoEm).toLocaleDateString('pt-BR')}
                    </span>
                    <button onClick={() => handleLido(lead.id)} style={styles.botaoLido}>
                      {lead.lido ? 'Marcar não lido' : 'Marcar lido'}
                    </button>
                  </div>
                </div>

                <div style={styles.dados}>
                  {Object.entries(lead.dados).map(([k, v]) => v && (
                    <div key={k} style={styles.dado}>
                      <span style={styles.dadoLabel}>{k.replace(/([A-Z])/g, ' $1').toLowerCase()}</span>
                      <span style={styles.dadoValor}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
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
    backgroundColor: '#1a1a1a', color: '#fff', padding: '1rem 2rem',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  titulo: { margin: 0, fontSize: '1.2rem' },
  botaoVoltar: {
    padding: '0.4rem 0.8rem', backgroundColor: 'transparent', color: '#fff',
    border: '1px solid #555', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem',
  },
  main: { padding: '2rem', maxWidth: '900px', margin: '0 auto' },
  filtros: { display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' },
  filtroBotao: {
    padding: '0.5rem 1rem', backgroundColor: '#fff', border: '1px solid #ddd',
    borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem',
  },
  filtroAtivo: { backgroundColor: '#1a1a1a', color: '#fff', borderColor: '#1a1a1a' },
  vazio: { textAlign: 'center', color: '#666' },
  lista: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  card: { backgroundColor: '#fff', borderRadius: '8px', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' },
  cardAcoes: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' },
  tagVender: { backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 },
  tagFinanciamento: { backgroundColor: '#dcfce7', color: '#15803d', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 },
  nome: { margin: '0.5rem 0 0.25rem', fontSize: '1rem' },
  contato: { margin: 0, color: '#666', fontSize: '0.85rem' },
  data: { fontSize: '0.8rem', color: '#999' },
  botaoLido: { padding: '0.3rem 0.7rem', backgroundColor: '#f0f0f0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
  dados: { display: 'flex', flexWrap: 'wrap', gap: '0.75rem', borderTop: '1px solid #f0f0f0', paddingTop: '1rem' },
  dado: { display: 'flex', flexDirection: 'column', gap: '0.1rem', minWidth: '120px' },
  dadoLabel: { fontSize: '0.75rem', color: '#999', textTransform: 'capitalize' },
  dadoValor: { fontSize: '0.9rem', color: '#1a1a1a', fontWeight: 500 },
}