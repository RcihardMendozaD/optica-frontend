import { EraserIcon } from 'lucide-react'
import { type Ref, useEffect, useImperativeHandle, useRef } from 'react'
import { Button } from '@/components/ui/button'

export interface SignaturePadHandle {
  /** PNG en base64, o null si no se ha firmado */
  toDataUrl: () => string | null
  clear: () => void
}

/** Recuadro de firma con mouse, lápiz o dedo (Pointer Events). */
export function SignaturePad({ ref }: { ref?: Ref<SignaturePadHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const firmado = useRef(false)
  const dibujando = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ajustar = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.scale(dpr, dpr)
      ctx.lineWidth = 2.2
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#0f172a'
      firmado.current = false
    }
    ajustar()
    const ro = new ResizeObserver(ajustar)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])

  const punto = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const clear = () => {
    const canvas = canvasRef.current
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
    firmado.current = false
  }

  useImperativeHandle(ref, () => ({
    toDataUrl: () => (firmado.current && canvasRef.current ? canvasRef.current.toDataURL('image/png') : null),
    clear,
  }))

  return (
    <div className="mx-auto w-full max-w-md space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Firme en el recuadro (mouse o táctil)</span>
        <Button type="button" variant="ghost" size="xs" className="text-destructive" onClick={clear}>
          <EraserIcon /> Borrar firma
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border-2 border-dashed bg-white">
        <canvas
          ref={canvasRef}
          className="block h-36 w-full cursor-crosshair touch-none"
          aria-label="Recuadro de firma"
          onPointerDown={(e) => {
            const ctx = e.currentTarget.getContext('2d')
            if (!ctx) return
            e.currentTarget.setPointerCapture(e.pointerId)
            dibujando.current = true
            firmado.current = true
            const p = punto(e)
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
          }}
          onPointerMove={(e) => {
            if (!dibujando.current) return
            const ctx = e.currentTarget.getContext('2d')
            const p = punto(e)
            ctx?.lineTo(p.x, p.y)
            ctx?.stroke()
          }}
          onPointerUp={() => (dibujando.current = false)}
          onPointerCancel={() => (dibujando.current = false)}
        />
      </div>
      <div className="border-t border-muted-foreground/40 pt-1 text-center text-xs font-medium text-muted-foreground">
        Firma y sello del profesional
      </div>
    </div>
  )
}
