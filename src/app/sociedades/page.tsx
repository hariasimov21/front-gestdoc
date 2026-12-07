
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SocietiesClient } from '@/components/societies/societies-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { fetchPage, readListParams, type PageSearchParams } from '@/lib/pagination';

type Session = {
  nombre: string;
  email: string;
  rol_usuario_id: number;
  nombre_rol: string;
  id_usuario: number;
  tokenExp?: number;
};

type Society = {
  id_sociedad: number;
  nombre: string;
};

type RawSociety = {
  id_sociedad: number;
  nombre_sociedad: string;
}

export default async function SocietiesPage({ searchParams }: { searchParams: PageSearchParams }) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const params = readListParams(await searchParams);
  const { datos, pagination } = await fetchPage<RawSociety>(
    `${process.env.NEXT_PUBLIC_API_URL}/sociedad/listarSociedades`, token, params, '/sociedades',
  );
  // The backend response has "nombre_sociedad" but the rest of the app uses "nombre".
  const societies: Society[] = datos.map((society) => ({ id_sociedad: society.id_sociedad, nombre: society.nombre_sociedad }));

  return (
    <DashboardLayout 
      user={user}
      title="Gestión de Sociedades"
      description="Administra las sociedades del sistema."
    >
      <SocietiesClient data={societies} pagination={pagination} />
    </DashboardLayout>
  );
}
