
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { UserSocietyClient } from '@/components/user-society/user-society-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { fetchAllPages } from '@/lib/fetch-all-pages';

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

type ApiResponse<T> = {
  payload: {
    datos: T;
  };
};

// We will fetch all users for the association modal
async function getUsers(token: string): Promise<User[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  try {
    // Catálogo completo para el selector (la API pagina de a 10 por defecto).
    const users = await fetchAllPages<any>(`${API_URL}/usuario/listarUsuarios`, token);
    return users.map(user => ({ id_usuario: user.id_usuario, nombre: user.nombre }));

  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

// We will fetch all societies for the dropdown
async function getSocieties(token: string): Promise<Society[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  try {
    // Catálogo completo para el selector (la API pagina de a 10 por defecto).
    const societies = await fetchAllPages<RawSociety>(`${API_URL}/sociedad/listarSociedades`, token);
    return societies.map((society) => ({
      id_sociedad: society.id_sociedad,
      nombre: society.nombre_sociedad,
    }));
  } catch (error) {
    console.error('Error fetching societies:', error);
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
