import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { CardVeiculo } from '../components/CardVeiculo'
import type { Veiculo } from '../types'

export function Home() {
  const [destaques, setDestaques] = useState<Veiculo[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    api.get<Veiculo[]>('/veiculos/destaques').then(({ data }) => setDestaques(data))
  }, [])

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>🚗 AutoCatálogo</h1>
        <nav style={styles.nav}>
          <button onClick={() => navigate('/catalogo')} style={styles.navLink}>Ver todos</button>
          <button onClick={() => navigate('/vender-meu-carro')} style={styles.navLink}>Vender meu carro</button>
          <button onClick={() => navigate('/financiamento')} style={styles.navLink}>Financiamento</button>
          <button onClick={() => navigate('/favoritos')} style={styles.navLink}>❤️ Favoritos</button>
          <button onClick={() => navigate('/admin/login')} style={styles.navAdmin}>Admin</button>
        </nav>
      </header>

      <section style={styles.hero}>
        <div style={styles.heroConteudo}>
          <h2 style={styles.heroTitulo}>Encontre o carro ideal</h2>
          <p style={styles.heroSubtitulo}>Estoque selecionado com os melhores veículos para você.</p>
          <button onClick={() => navigate('/catalogo')} style={styles.heroBotao}>
            Ver catálogo completo →
          </button>
        </div>
      </section>

      {destaques.length > 0 && (
        <section style={styles.secao}>
          <div style={styles.secaoInner}>
            <h3 style={styles.secaoTitulo}>Destaques</h3>
            <div style={styles.grid}>
              {destaques.map(v => (
                <CardVeiculo key={v.id} veiculo={v} />
              ))}
            </div>
            <div style={styles.verTodos}>
              <button onClick={() => navigate('/catalogo')} style={styles.botaoSecundario}>
                Ver todos os veículos →
              </button>
            </div>
          </div>
        </section>
      )}

      <footer style={styles.footer}>
        <p style={styles.footerTexto}>© {new Date().getFullYear()} AutoCatálogo</p>
      </footer>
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
  logo: { margin: 0, fontSize: '1.2rem' },
  nav: { display: 'flex', gap: '0.75rem', alignItems: 'center' },
  navLink: {
    background: 'none',
    border: 'none',
    color: '#ccc',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  navAdmin: {
    padding: '0.4rem 0.8rem',
    backgroundColor: 'transparent',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  hero: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    padding: '4rem 2rem',
    textAlign: 'center',
  },
  heroConteudo: { maxWidth: '600px', margin: '0 auto' },
  heroTitulo: { margin: '0 0 1rem', fontSize: '2.5rem', fontWeight: 800 },
  heroSubtitulo: { margin: '0 0 2rem', color: '#aaa', fontSize: '1.1rem' },
  heroBotao: {
    padding: '0.85rem 2rem',
    backgroundColor: '#fff',
    color: '#1a1a1a',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  secao: { padding: '3rem 2rem' },
  secaoInner: { maxWidth: '1100px', margin: '0 auto' },
  secaoTitulo: { margin: '0 0 1.5rem', fontSize: '1.5rem', color: '#1a1a1a' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1rem',
  },
  verTodos: { textAlign: 'center', marginTop: '2rem' },
  botaoSecundario: {
    padding: '0.65rem 1.5rem',
    backgroundColor: '#fff',
    color: '#1a1a1a',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
  },
  footer: {
    backgroundColor: '#1a1a1a',
    color: '#666',
    padding: '1.5rem 2rem',
    textAlign: 'center',
  },
  footerTexto: { margin: 0, fontSize: '0.85rem' },
}