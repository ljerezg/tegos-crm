import { supabase } from './supabase'

// Decide qué datos puede ver cada usuario del CRM.
//  - administrador y visor: todo (devuelve null = sin filtro)
//  - propietario: inmuebles de los que es propietario principal o copropietario
//  - personalizado: inmuebles asignados en Usuarios + los de su propietario vinculado (si lo tiene)
//  - cualquier otro caso: nada
// Devuelve { inmuebleIds, propietarioIds }: null = sin filtro; [] = no ve nada.
export async function getAlcance(perfil) {
  if (perfil?.rol === 'administrador' || perfil?.rol === 'visor') {
    return { inmuebleIds: null, propietarioIds: null }
  }

  const pid = (perfil?.rol === 'propietario' || perfil?.rol === 'personalizado') ? perfil?.propietario_id : null
  const tareas = []
  if (pid) {
    tareas.push(supabase.from('inmuebles').select('id').eq('propietario_id', pid))
    tareas.push(supabase.from('inmueble_propietarios').select('inmueble_id').eq('propietario_id', pid))
  }
  if (perfil?.rol === 'personalizado' && perfil?.id) {
    tareas.push(supabase.from('usuario_inmuebles').select('inmueble_id').eq('usuario_id', perfil.id))
  }
  const res = await Promise.all(tareas)
  const inmuebleIds = [...new Set(res.flatMap(r => (r.data || []).map(x => x.id ?? x.inmueble_id)))]

  let propietarioIds = pid ? [pid] : []
  if (perfil?.rol === 'personalizado' && inmuebleIds.length > 0) {
    const [{ data: inms }, { data: co }] = await Promise.all([
      supabase.from('inmuebles').select('propietario_id').in('id', inmuebleIds),
      supabase.from('inmueble_propietarios').select('propietario_id').in('inmueble_id', inmuebleIds),
    ])
    propietarioIds = [...new Set([
      ...propietarioIds,
      ...(inms || []).map(i => i.propietario_id),
      ...(co || []).map(i => i.propietario_id),
    ].filter(Boolean))]
  }

  return { inmuebleIds, propietarioIds }
}

// Aplica el filtro a una consulta de Supabase. Con lista vacía no devuelve nada.
export function filtrarPor(query, columna, ids) {
  if (ids === null || ids === undefined) return query
  return ids.length === 0 ? query.eq(columna, -1) : query.in(columna, ids)
}
