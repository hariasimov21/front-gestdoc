'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { DateRange } from 'react-day-picker';
import { format, parseISO } from 'date-fns';
import { Calendar as CalendarIcon, Loader2, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type SelectFilter = {
  /** Parámetro de la URL que controla el selector (p. ej. estado). */
  param: string;
  label: string;
  defaultValue: string;
  options: { value: string; label: string }[];
};

interface ListFiltersProps {
  placeholder: string;
  /** Selector adicional guardado en la URL; "Limpiar" no lo modifica. */
  select?: SelectFilter;
  /** Si se indica, muestra un selector de rango de fechas que filtra en la API (?desde&hasta). */
  dateLabel?: string;
}

const toParam = (date?: Date) => (date ? format(date, 'yyyy-MM-dd') : '');

/**
 * Búsqueda y filtro de fechas guardados en la URL. La API filtra sobre todos los registros
 * y cualquier cambio vuelve a la página 1.
 */
export function ListFilters({ placeholder, dateLabel, select }: ListFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const urlBuscar = searchParams.get('buscar') ?? '';
  const urlDesde = searchParams.get('desde') ?? '';
  const urlHasta = searchParams.get('hasta') ?? '';

  const [text, setText] = useState(urlBuscar);
  const lastPushed = useRef(urlBuscar);

  // Si la URL cambia desde fuera (atrás/adelante del navegador), sincroniza el campo.
  useEffect(() => {
    if (urlBuscar !== lastPushed.current) {
      lastPushed.current = urlBuscar;
      setText(urlBuscar);
    }
  }, [urlBuscar]);

  const navigate = (changes: Record<string, string>) => {
    const query = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) query.set(key, value);
      else query.delete(key);
    }
    query.delete('pagina');
    query.delete('highlight'); // al filtrar, el resaltado de un enlace previo deja de aplicar
    const qs = query.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname));
  };

  // Espera a que el usuario deje de escribir antes de consultar la API.
  useEffect(() => {
    const value = text.trim();
    if (value === lastPushed.current) return;
    const timer = setTimeout(() => {
      lastPushed.current = value;
      navigate({ buscar: value });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const dateRange: DateRange | undefined = urlDesde
    ? { from: parseISO(urlDesde), to: urlHasta ? parseISO(urlHasta) : undefined }
    : undefined;

  const onSelectRange = (range: DateRange | undefined) => {
    navigate({ desde: toParam(range?.from), hasta: toParam(range?.to ?? range?.from) });
  };

  const hasFilters = Boolean(text || urlDesde || urlHasta);

  const clear = () => {
    setText('');
    lastPushed.current = '';
    navigate({ buscar: '', desde: '', hasta: '' });
  };

  return (
    <div className="flex w-full flex-col items-center gap-2 md:flex-row">
      {select && (
        <select
          aria-label={select.label}
          value={searchParams.get(select.param) ?? select.defaultValue}
          onChange={(event) =>
            navigate({ [select.param]: event.target.value === select.defaultValue ? '' : event.target.value })
          }
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm md:w-auto"
        >
          {select.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
      {dateLabel && (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn('h-9 w-full justify-start text-left font-normal md:w-[260px]', !dateRange && 'text-muted-foreground')}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, 'LLL dd, y')} - {format(dateRange.to, 'LLL dd, y')}
                  </>
                ) : (
                  format(dateRange.from, 'LLL dd, y')
                )
              ) : (
                <span>{dateLabel}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={onSelectRange}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      )}
      <div className="relative w-full md:w-[260px]">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={100}
          className="h-9 w-full pl-8"
        />
      </div>
      {hasFilters && (
        <Button variant="ghost" onClick={clear} className="h-9 w-full px-3 md:w-auto">
          <X className="mr-2 h-4 w-4" />
          Limpiar
        </Button>
      )}
      {isPending && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="Buscando" />}
    </div>
  );
}
