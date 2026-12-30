import { useBeforeUnload, useBlocker } from 'react-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Props {
  /** Nombre del módulo, para el texto del aviso */
  modulo: string
  /** Se consulta al momento de salir */
  hayCambios: () => boolean
}

/**
 * Pide confirmar antes de perder un formulario a medio llenar: al ir a otra página,
 * elegir otro paciente o volver atrás. Al recargar o cerrar la pestaña avisa el navegador.
 */
export function ConfirmarSalida({ modulo, hayCambios }: Props) {
  const blocker = useBlocker(
    ({ currentLocation: a, nextLocation: b }) => (a.pathname !== b.pathname || a.search !== b.search) && hayCambios(),
  )
  useBeforeUnload((e) => {
    if (hayCambios()) e.preventDefault()
  })

  return (
    <Dialog open={blocker.state === 'blocked'} onOpenChange={(o) => !o && blocker.reset?.()}>
      <DialogContent role="alertdialog">
        <DialogHeader>
          <DialogTitle>¿Seguro que deseas salir de {modulo}?</DialogTitle>
          <DialogDescription>Si sales ahora, perderás todo lo que completaste en el formulario.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="destructive" onClick={() => blocker.proceed?.()}>
            Salir y perder los datos
          </Button>
          <Button type="button" autoFocus onClick={() => blocker.reset?.()}>
            Seguir en {modulo}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
