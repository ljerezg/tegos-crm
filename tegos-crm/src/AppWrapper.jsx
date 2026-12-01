import { useEffect, useRef, useState } from 'react'
import { supabase } from './lib/supabase'
import Login from './pages/Login.jsx'
import App from './App.jsx'

export default function AppWrapper() {
  const [session, setSession] = useState(undefined)
  // undefined = cargando, null = sin perfil
  const [perfil, setPerfil] = useState(undefined)
  const perfilDe = useRef(null) // usuario cuyo perfil esta cargado/cargando

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) cargarPerfil(session.user.id)
      else { perfilDe.current = null; setPerfil(null) }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) cargarPerfil(session.user.id)
      else { perfilDe.current = null; setPerfil(null) }
    })
    return () => subscription.unsubscribe()
  }, [])

  async function cargarPerfil(userId) {
    // La sesion se renueva sola cada cierto tiempo: si es el mismo usuario no recargamos
    if (perfilDe.current === userId) return
    perfilDe.current = userId
    setPerfil(undefined)
    const { data } = await supabase.from('perfil_usuario').select('*').eq('id', userId).single()
    setPerfil(data || null)
  }

  if (session === undefined) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <i className="ti ti-loader ti-spin" style={{ fontSize: 24, color: 'var(--text3)' }} />
    </div>
  )

  if (!session) return <Login onLogin={() => {}} />

  // Esperar al perfil antes de mostrar el CRM: los permisos dependen de el
  if (perfil === undefined) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <i className="ti ti-loader ti-spin" style={{ fontSize: 24, color: 'var(--text3)' }} />
    </div>
  )

  return <App perfil={perfil} />
}
