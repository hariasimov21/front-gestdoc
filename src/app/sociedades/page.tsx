
import { cookies } from 'next/headers';
import { fetchAllPages } from '@/lib/fetch-all-pages';
import { redirect } from 'next/navigation';
import { SocietiesClient } from '@/components/societies/societies-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';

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

async function getSocieties(token: string): Promise<Society[]> {
  try {
    const rows = await fetchAllPages<RawSociety>(`${process.env.NEXT_PUBLIC_API_URL}/sociedad/listarSociedades`, token);
    return rows.map((society) => ({ id_sociedad: society.id_sociedad, nombre: society.nombre_sociedad }));
  } catch (error) {
    console.error('Failed to fetch societies', error);
    return [];
  }
}

export default async function SocietiesPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const societies = await getSocieties(token);

  return (
    <DashboardLayout 
      user={user}
      title="Gestión de Sociedades"
      description="Administra las sociedades del sistema."
    >
      <SocietiesClient data={societies} />
    </DashboardLayout>
  );
}
