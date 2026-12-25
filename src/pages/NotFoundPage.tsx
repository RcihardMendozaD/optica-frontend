import { CompassIcon } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared/EmptyState'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <EmptyState icon={CompassIcon} title="Página no encontrada" description="La dirección que buscas no existe.">
      <Button asChild className="mt-2">
        <Link to="/admision">Ir a Admisión</Link>
      </Button>
    </EmptyState>
  )
}
