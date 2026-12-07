
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { PropertiesClient } from '@/components/properties/properties-client';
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

type Property = {
  id_propiedad: number;
  direccion: string;
  rol_propiedad: string;
  descripcion: string;
  longitud: string;
  latitud: string;
  id_sociedad: number;
};

type Society = {
    id_sociedad: number;
    nombre: string;
};

type RawSociety = {
  id_sociedad: number;
  nombre_sociedad: string;
}

async function getSocieties(token: string): Promise<Society[]> {
  // Catálogo completo: se usa para el selector del formulario y para mostrar el nombre.
  try {
    const societies = await fetchAllPages<RawSociety>(`${process.env.NEXT_PUBLIC_API_URL}/sociedad/listarSociedades`, token);
    // The backend response has "nombre_sociedad" but the rest of the app uses "nombre".
    return societies.map((society) => ({ id_sociedad: society.id_sociedad, nombre: society.nombre_sociedad }));
  } catch (error) {
    console.error('Failed to fetch societies', error);
    return [];
  }
}


export default async function PropertiesPage({ searchParams }: { searchParams: PageSearchParams }) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const params = readListParams(await searchParams);
  const [{ datos: properties, pagination }, societies] = await Promise.all([
    fetchPage<Property>(`${process.env.NEXT_PUBLIC_API_URL}/propiedad/listarPropiedades`, token, params, '/propiedades'),
    getSocieties(token),
  ]);

  const formattedProperties = properties.map(prop => {
    const society = societies.find(s => s.id_sociedad === prop.id_sociedad);
    return {
      ...prop,
      nombre_sociedad: society?.nombre || 'N/A',
    };
  });

  return (
    <DashboardLayout 
      user={user} 
      title="Gestión de Propiedades"
      description="Administra las propiedades del sistema."
    >
      <PropertiesClient data={formattedProperties} pagination={pagination} societies={societies} />
    </DashboardLayout>
  );
}
