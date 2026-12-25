import { PrinterIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export type FormatoPapel = 'A4' | 'A5'

interface PrintDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  formato: FormatoPapel
  children: ReactNode
}

const PAGE_CSS: Record<FormatoPapel, string> = {
  A4: '@page { size: A4 portrait; margin: 10mm; }',
  A5: '@page { size: A5 landscape; margin: 8mm; }',
}

/**
 * Vista previa de un documento imprimible. Mientras está abierto, el mismo
 * documento se monta en #print-root, que es lo único visible al imprimir.
 */
export function PrintDialog({ open, onOpenChange, title, formato, children }: PrintDialogProps) {
  const printRoot = document.getElementById('print-root')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-0 p-0 sm:max-w-4xl">
        <DialogHeader className="border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <DialogTitle>{title}</DialogTitle>
            <Badge variant="secondary">{formato === 'A5' ? 'A5 horizontal' : 'A4'}</Badge>
          </div>
          <DialogDescription>Revisa el documento antes de imprimirlo.</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto bg-muted/60 p-4 sm:p-6">
          <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-md bg-white shadow-sm ring-1 ring-black/5">{children}</div>
        </div>

        <DialogFooter className="mx-0 mb-0 px-6 py-4">
          <DialogClose asChild>
            <Button variant="outline">Cerrar</Button>
          </DialogClose>
          <Button onClick={() => window.print()}>
            <PrinterIcon /> Imprimir ahora
          </Button>
        </DialogFooter>

        {open &&
          printRoot &&
          createPortal(
            <>
              <style>{PAGE_CSS[formato]}</style>
              {children}
            </>,
            printRoot,
          )}
      </DialogContent>
    </Dialog>
  )
}
