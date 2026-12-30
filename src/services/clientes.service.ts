import { api, notifyDataChange } from '@/services/http'
import type { Cliente } from '@/types'

export type ClienteInput = Omit<Cliente, 'id' | 'numeroHistoria' | 'edad' | 'fechaRegistro'>

export const clientesService = {
  /** GET /clientes */
  listar(): Promise<Cliente[]> {
    return api.get('/clientes')
  },

  /** GET /clientes/{id} */
  obtener(id: string): Promise<Cliente> {
    return api.get(`/clientes/${encodeURIComponent(id)}`)
  },

  /** GET /clientes?documento=... → null si no existe */
  async buscarPorDocumento(documento: string): Promise<Cliente | null> {
    const res = await api.get<Cliente[]>(`/clientes?documento=${encodeURIComponent(documento)}`)
    return res[0] ?? null
  },

  /** POST /clientes → 409 si el documento ya está registrado */
  async registrar(input: ClienteInput): Promise<Cliente> {
    const cliente = await api.post<Cliente>('/clientes', input)
    notifyDataChange()
    return cliente
  },
}
