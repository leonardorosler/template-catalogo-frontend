import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import type { Veiculo } from '../../types'

const combustiveis = ['GASOLINA', 'ETANOL', 'FLEX', 'DIESEL', 'ELETRICO', 'HIBRIDO']
const cambios = ['MANUAL', 'AUTOMATICO', 'CVT']

interface FormData {
  marca: string
  modelo: string
  ano: string
  preco: string
  km: string
  combustivel: string
  cambio: string
  cor: string
  descricao: string
}

const formInicial: FormData = {
  marca: '',
  modelo: '',
  ano: '',
  preco: '',
  km: '',
  combustivel: 'FLEX',
  cambio: 'MANUAL',
  cor: '',
  descricao: '',
}

export function FormVeiculo() {
  const [form, setForm] = useState<FormData>(formInicial)
  const [fotos, setFotos] = useState<File[]>([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const { id } = useParams()
  const navigate = useNavigate()
  const editando = !!id

  useEffect(() => {
    if (editando) {
      api.get<Veiculo>(`/veiculos/${id}`).then(({ data }) => {
        setForm({
          marca: data.marca,
          modelo: data.modelo,
          ano: String(data.ano),
          preco: String(data.preco),
          km: String(data.km),
          combustivel: data.combustivel,
          cambio: data.cambio,
          cor: data.cor,
          descricao: data.descricao ?? '',
        })
      })
    }
  }, [id])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)

    try {
      const dados = {
        ...form,
        ano: Number(form.ano),
        preco: Number(form.preco),
        km: Number(form.km),
      }

      let veiculoId = id

      if (editando) {
        await api.put(`/veiculos/${id}`, dados)
      } else {
        const { data } = await api.post<Veiculo>('/veiculos', dados)
        veiculoId = data.id
      }

      // Upload de fotos se houver
      for (const foto of fotos) {
        const formData = new FormData()
        formData.append('foto', foto)
        await api.post(`/veiculos/${veiculoId}/fotos`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      }

      navigate('/admin/estoque')
    } catch {
      setErro('Erro ao salvar veículo. Verifique os dados.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/admin/estoque')} style={styles.botaoVoltar}>← Voltar</button>
        <h1 style={styles.titulo}>{editando ? 'Editar Veículo' : 'Novo Veículo'}</h1>
        <div />
      </header>

      <main style={styles.main}>
        <form onSubmit={handleSubmit} style={styles.form}>
          {erro && <p style={styles.erro}>{erro}</p>}

          <div style={styles.grid}>
            <div style={styles.campo}>
              <label style={styles.label}>Marca</label>
              <input name="marca" value={form.marca} onChange={handleChange} style={styles.input} required />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Modelo</label>
              <input name="modelo" value={form.modelo} onChange={handleChange} style={styles.input} required />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Ano</label>
              <input name="ano" type="number" value={form.ano} onChange={handleChange} style={styles.input} required />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Preço (R$)</label>
              <input name="preco" type="number" value={form.preco} onChange={handleChange} style={styles.input} required />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>KM</label>
              <input name="km" type="number" value={form.km} onChange={handleChange} style={styles.input} required />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Cor</label>
              <input name="cor" value={form.cor} onChange={handleChange} style={styles.input} required />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Combustível</label>
              <select name="combustivel" value={form.combustivel} onChange={handleChange} style={styles.input}>
                {combustiveis.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Câmbio</label>
              <select name="cambio" value={form.cambio} onChange={handleChange} style={styles.input}>
                {cambios.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div style={styles.campo}>
            <label style={styles.label}>Descrição</label>
            <textarea
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
              style={{ ...styles.input, minHeight: '100px', resize: 'vertical' }}
            />
          </div>

          <div style={styles.campo}>
            <label style={styles.label}>Fotos</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={e => setFotos(Array.from(e.target.files ?? []))}
              style={styles.input}
            />
            {fotos.length > 0 && (
              <p style={styles.infoFotos}>{fotos.length} foto(s) selecionada(s)</p>
            )}
          </div>

          <button type="submit" style={styles.botaoPrimario} disabled={carregando}>
            {carregando ? 'Salvando...' : editando ? 'Salvar Alterações' : 'Cadastrar Veículo'}
          </button>
        </form>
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
  main: { padding: '2rem', maxWidth: '800px', margin: '0 auto' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  erro: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    padding: '0.75rem',
    borderRadius: '4px',
    fontSize: '0.9rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  campo: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  label: { fontSize: '0.85rem', fontWeight: 600, color: '#444' },
  input: {
    padding: '0.65rem',
    borderRadius: '4px',
    border: '1px solid #ddd',
    fontSize: '0.95rem',
    backgroundColor: '#fff',
  },
  infoFotos: { fontSize: '0.85rem', color: '#666', margin: 0 },
  botaoPrimario: {
    padding: '0.75rem',
    backgroundColor: '#1a1a1a',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
} 