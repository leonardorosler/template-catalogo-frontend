import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

const prazos = ['12', '24', '36', '48', '60']

export function Financiamento() {
  const [form, setForm] = useState({
    nome: '', telefone: '', email: '', cpf: '',
    veiculoInteresse: '', valorEntrada: '', prazo: '36', rendaMensal: ''
  })
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const navigate = useNavigate()

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      await api.post('/leads/financiamento', form)
      setEnviado(true)
    } catch {
      setErro('Erro ao enviar. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  if (enviado) return (
    <div style={styles.container}>
      <div style={styles.sucesso}>
        <h2>✅ Simulação recebida!</h2>
        <p>Nossa equipe analisará seu perfil e entrará em contato em breve.</p>
        <button onClick={() => navigate('/')} style={styles.botao}>Voltar ao início</button>
      </div>
    </div>
  )

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/')} style={styles.botaoVoltar}>← Voltar</button>
        <h1 style={styles.titulo}>Simulação de Financiamento</h1>
        <div />
      </header>

      <main style={styles.main}>
        <p style={styles.descricao}>Preencha os dados abaixo e nossa equipe entrará em contato com as melhores condições.</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {erro && <p style={styles.erro}>{erro}</p>}

          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Seus dados</legend>
            <div style={styles.grid}>
              <div style={styles.campo}>
                <label style={styles.label}>Nome *</label>
                <input name="nome" value={form.nome} onChange={handleChange} style={styles.input} required />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Telefone *</label>
                <input name="telefone" value={form.telefone} onChange={handleChange} style={styles.input} required />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Email</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} style={styles.input} />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>CPF</label>
                <input name="cpf" value={form.cpf} onChange={handleChange} style={styles.input} />
              </div>
            </div>
          </fieldset>

          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Dados do financiamento</legend>
            <div style={styles.grid}>
              <div style={styles.campo}>
                <label style={styles.label}>Veículo de interesse *</label>
                <input name="veiculoInteresse" placeholder="Ex: Honda Civic 2022"
                  value={form.veiculoInteresse} onChange={handleChange} style={styles.input} required />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Valor de entrada (R$) *</label>
                <input name="valorEntrada" type="number" value={form.valorEntrada}
                  onChange={handleChange} style={styles.input} required />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Prazo desejado *</label>
                <select name="prazo" value={form.prazo} onChange={handleChange} style={styles.input}>
                  {prazos.map(p => <option key={p} value={p}>{p} meses</option>)}
                </select>
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Renda mensal aproximada (R$)</label>
                <input name="rendaMensal" type="number" value={form.rendaMensal}
                  onChange={handleChange} style={styles.input} />
              </div>
            </div>
          </fieldset>

          <button type="submit" style={styles.botao} disabled={carregando}>
            {carregando ? 'Enviando...' : 'Solicitar simulação'}
          </button>
        </form>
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
  main: { padding: '2rem', maxWidth: '700px', margin: '0 auto' },
  descricao: { color: '#666', marginBottom: '1.5rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  erro: { backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.75rem', borderRadius: '4px' },
  fieldset: { border: '1px solid #ddd', borderRadius: '8px', padding: '1.25rem', backgroundColor: '#fff' },
  legend: { fontWeight: 600, fontSize: '0.95rem', color: '#444', padding: '0 0.5rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' },
  campo: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  label: { fontSize: '0.85rem', fontWeight: 600, color: '#444' },
  input: { padding: '0.65rem', borderRadius: '4px', border: '1px solid #ddd', fontSize: '0.9rem', backgroundColor: '#fff' },
  botao: {
    padding: '0.85rem', backgroundColor: '#1a1a1a', color: '#fff', border: 'none',
    borderRadius: '6px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
  },
  sucesso: {
    maxWidth: '400px', margin: '4rem auto', textAlign: 'center', backgroundColor: '#fff',
    padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center',
  },
}