
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LocalsClient } from '@/components/locals/locals-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { fetchAllPages } from '@/lib/fetch-all-pages';
import { fetchPage, readListParams, type PageSearchParams } from '@/lib/pagination';

type Session = {
  nombre: string;
  email: string;
  rol_usuario_id: number;
  nombre_rol: string;
  id_usuario: number;
  tokenExp?: number;
};

type Local = {
  id_local: number;
  nombre_local: string;
  descripcion: string;
  tipo_local: number;
  id_propiedad: number;
  nro_cliente_saesa: string;
  nro_cliente_suralis: string;
};

type Property = {
  id_propiedad: number;
  direccion: string;
  descripcion: string;
  longitud: string;
  latitud: string;
  id_sociedad: number;
  rol_propiedad: string;
};

async function getProperties(token: string): Promise<Property[]> {
  // Catálogo completo: se usa para el selector del formulario y para mostrar la dirección.
  try {
    return await fetchAllPages<Property>(`${process.env.NEXT_PUBLIC_API_URL}/propiedad/listarPropiedades`, token);
  } catch (error) {
    console.error('Failed to fetch properties', error);
    return [];
  }
}

export default async function LocalsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const params = readListParams(await searchParams);
  const [{ datos: locals, pagination }, properties] = await Promise.all([
    fetchPage<Local>(`${process.env.NEXT_PUBLIC_API_URL}/locales/listarlocales`, token, params, '/locales'),
    getProperties(token),
  ]);

  return (
    <DashboardLayout
      user={user}
      title="Gestión de Locales"
      description="Administra los locales del sistema."
    >
      <LocalsClient data={locals} pagination={pagination} properties={properties} />
    </DashboardLayout>
  );
}
