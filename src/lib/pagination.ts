import { redirect } from 'next/navigation';

/** Registros por página en los listados paginados por la API. */
export const PAGE_SIZE = 10;

export type PaginationInfo = {
  pagina: number;
  paginasTotales: number;
  total: number;
};

export type PageSearchParams = Promise<Record<string, string | string[] | undefined>>;

export type ListParams = {
  pagina: number;
  buscar: string;
  desde: string;
  hasta: string;
};

/** Lee pagina/buscar/desde/hasta de la URL, descartando valores inválidos. */
export function readListParams(params: Record<string, string | string[] | undefined>): ListParams {
  const one = (key: string) => (typeof params[key] === 'string' ? (params[key] as string) : '');
  const date = (value: string) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '');
  const pagina = one('pagina');
  return {
    pagina: /^\d+$/.test(pagina) ? Math.max(1, Number(pagina)) : 1,
    buscar: one('buscar').trim().slice(0, 100),
    desde: date(one('desde')),
    hasta: date(one('hasta')),
  };
}

type PaginatedResponse<T> = {
  payload?: { datos?: T[]; total?: number; pagina?: number; paginasTotales?: number };
};

/**
 * Pide una sola página de un listado de la API (PAGE_SIZE registros) con los filtros de la URL.
 * Si la página pedida ya no existe (p. ej. tras eliminar el último registro), redirige a la última.
 * `extra`: otros parámetros para la API (p. ej. estado); los de `keepInUrl` se conservan al redirigir.
 */
export async function fetchPage<T>(
  url: string,
  token: string,
  params: ListParams,
  pathname: string,
  extra: Record<string, string> = {},
  keepInUrl: Record<string, string> = {},
): Promise<{ datos: T[]; pagination: PaginationInfo; error?: string }> {
  const endpoint = new URL(url);
  endpoint.searchParams.set('pagina', String(params.pagina));
  endpoint.searchParams.set('limite', String(PAGE_SIZE));
  if (params.buscar) endpoint.searchParams.set('buscar', params.buscar);
  if (params.desde) endpoint.searchParams.set('desde', params.desde);
  if (params.hasta) endpoint.searchParams.set('hasta', params.hasta);
  for (const [key, value] of Object.entries(extra)) if (value) endpoint.searchParams.set(key, value);

  const empty = { datos: [] as T[], pagination: { pagina: params.pagina, paginasTotales: 0, total: 0 } };
  let data: PaginatedResponse<T>;
  try {
    const response = await fetch(endpoint.toString(), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!response.ok) {
      console.error(`No se pudo cargar ${endpoint.pathname} (${response.status})`);
      return { ...empty, error: 'No se pudo cargar el listado.' };
    }
    data = await response.json();
  } catch (error) {
    console.error(`No se pudo cargar ${endpoint.pathname}`, error);
    return { ...empty, error: 'No se pudo conectar con la API.' };
  }

  const pagination: PaginationInfo = {
    pagina: data.payload?.pagina ?? params.pagina,
    paginasTotales: data.payload?.paginasTotales ?? 0,
    total: data.payload?.total ?? 0,
  };

  if (pagination.paginasTotales > 0 && params.pagina > pagination.paginasTotales) {
    const query = new URLSearchParams();
    if (params.buscar) query.set('buscar', params.buscar);
    if (params.desde) query.set('desde', params.desde);
    if (params.hasta) query.set('hasta', params.hasta);
    for (const [key, value] of Object.entries(keepInUrl)) if (value) query.set(key, value);
    if (pagination.paginasTotales > 1) query.set('pagina', String(pagination.paginasTotales));
    const qs = query.toString();
    redirect(qs ? `${pathname}?${qs}` : pathname);
  }

  return { datos: data.payload?.datos ?? [], pagination };
}
