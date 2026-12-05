
import { cookies } from 'next/headers';
import { fetchAllPages } from '@/lib/fetch-all-pages';
import { redirect } from 'next/navigation';
import { UserSocietyClient } from '@/components/user-society/user-society-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';

type Session = {
  nombre: string;
  email: string;
  rol_usuario_id: number;
  nombre_rol: string;
  id_usuario: number;
  tokenExp?: number;
};

type User = {
  id_usuario: number;
  nombre: string;
};

type Society = {
  id_sociedad: number;
  nombre: string;
};

type RawSociety = {
  id_sociedad: number;
  nombre_sociedad: string;
}


// We will fetch all users for the association modal
async function getUsers(token: string): Promise<User[]> {
  try {
    const rows = await fetchAllPages<User>(`${process.env.NEXT_PUBLIC_API_URL}/usuario/listarUsuarios`, token);
    return rows.map((user) => ({ id_usuario: user.id_usuario, nombre: user.nombre }));
  } catch (error) {
    console.error('Failed to fetch users', error);
    return [];
  }
}

// We will fetch all societies for the dropdown
async function getSocieties(token: string): Promise<Society[]> {
  try {
    const rows = await fetchAllPages<RawSociety>(`${process.env.NEXT_PUBLIC_API_URL}/sociedad/listarSociedades`, token);
    return rows.map((society) => ({ id_sociedad: society.id_sociedad, nombre: society.nombre_sociedad }));
  } catch (error) {
    console.error('Failed to fetch societies', error);
    return [];
  }
}


export default async function UserSocietyPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  // Fetch all users and societies for the dropdowns
  const [users, societies] = await Promise.all([
    getUsers(token),
    getSocieties(token)
  ]);

  return (
    <DashboardLayout 
      user={user}
      title="Gestión de Usuario/Sociedad"
      description="Asocia usuarios a sociedades y visualiza las relaciones existentes."
    >
      <UserSocietyClient allUsers={users} allSocieties={societies} />
    </DashboardLayout>
  );
}
