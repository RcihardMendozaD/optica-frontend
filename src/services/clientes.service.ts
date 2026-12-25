import { api, USE_MOCKS } from '@/services/http'
import { db, notFound, respond } from '@/services/mock-db'
import type { Cliente } from '@/types'

export const clientesService = {
  /** GET /clientes */
  listar(): Promise<Cliente[]> {
    if (!USE_MOCKS) return api.get('/clientes')
    return respond(db.clientes)
  },

  /** GET /clientes/{id} */
  obtener(id: string): Promise<Cliente> {
    if (!USE_MOCKS) return api.get(`/clientes/${id}`)
    return respond(db.clientes.find((c) => c.id === id) ?? notFound('Cliente', id))
  },

  /** GET /clientes?documento=... → null si no existe */
  async buscarPorDocumento(documento: string): Promise<Cliente | null> {
    if (!USE_MOCKS) {
      const res = await api.get<Cliente[]>(`/clientes?documento=${encodeURIComponent(documento)}`)
      return res[0] ?? null
    }
    return respond(db.clientes.find((c) => c.documento === documento) ?? null)
  },
}
