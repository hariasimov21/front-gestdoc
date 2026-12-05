
import { cookies } from 'next/headers';
import { fetchAllPages } from '@/lib/fetch-all-pages';
import { redirect } from 'next/navigation';
import { LocalsClient } from '@/components/locals/locals-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';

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

async function getLocals(token: string): Promise<Local[]> {
  try {
    return await fetchAllPages<Local>(`${process.env.NEXT_PUBLIC_API_URL}/locales/listarlocales`, token);
  } catch (error) {
    console.error('Failed to fetch locals', error);
    return [];
  }
}

async function getProperties(token: string): Promise<Property[]> {
  try {
    return await fetchAllPages<Property>(`${process.env.NEXT_PUBLIC_API_URL}/propiedad/listarPropiedades`, token);
  } catch (error) {
    console.error('Failed to fetch properties', error);
    return [];
  }
}

export default async function LocalsPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const [locals, properties] = await Promise.all([getLocals(token), getProperties(token)]);

  return (
    <DashboardLayout
      user={user}
      title="Gestión de Locales"
      description="Administra los locales del sistema."
    >
      <LocalsClient data={locals} properties={properties} />
    </DashboardLayout>
  );
}
