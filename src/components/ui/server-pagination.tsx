'use client';

import { useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PaginationInfo } from '@/lib/pagination';

/** Paginación cuyo estado vive en la URL (?pagina=N); cada cambio pide esa página a la API. */
export function ServerPagination({ pagina, paginasTotales, total }: PaginationInfo) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const ultima = Math.max(1, paginasTotales);

  const goTo = (page: number) => {
    const query = new URLSearchParams(searchParams.toString());
    if (page <= 1) query.delete('pagina');
    else query.set('pagina', String(page));
    // El resaltado (?highlight) solo aplica a la página a la que llevó el enlace.
    query.delete('highlight');
    const qs = query.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  };

  const canPrevious = pagina > 1 && !isPending;
  const canNext = pagina < ultima && !isPending;

  return (
    <div className="flex flex-col gap-2 px-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {total} registro(s)
        {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-label="Cargando" />}
      </div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="text-sm font-medium">
          Página {Math.min(pagina, ultima)} de {ultima}
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" className="hidden h-8 w-8 p-0 lg:flex" onClick={() => goTo(1)} disabled={!canPrevious}>
            <span className="sr-only">Ir a la primera página</span>
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="h-8 w-8 p-0" onClick={() => goTo(pagina - 1)} disabled={!canPrevious}>
            <span className="sr-only">Ir a la página anterior</span>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="h-8 w-8 p-0" onClick={() => goTo(pagina + 1)} disabled={!canNext}>
            <span className="sr-only">Ir a la página siguiente</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="hidden h-8 w-8 p-0 lg:flex" onClick={() => goTo(ultima)} disabled={!canNext}>
            <span className="sr-only">Ir a la última página</span>
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
