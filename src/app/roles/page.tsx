
import { cookies } from 'next/headers';
import { fetchAllPages } from '@/lib/fetch-all-pages';
import { redirect } from 'next/navigation';
import { RolesClient } from '@/components/roles/roles-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Suspense } from 'react';

type Session = {
  nombre: string;
  email: string;
  rol_usuario_id: number;
  nombre_rol: string;
  id_usuario: number;
  tokenExp?: number;
};

export type Role = {
  id_rol_usuario: number;
  nombre_rol: string;
  descripcion: string;
};

async function getRoles(token: string): Promise<Role[]> {
  try {
    const rows = await fetchAllPages<any>(`${process.env.NEXT_PUBLIC_API_URL}/rol-usuario/listarRolUsuarios`, token);
    return rows.map((role) => ({
      id_rol_usuario: role.id_rol_usuario,
      nombre_rol: role.nombre || role.nombre_rol,
      descripcion: role.descripcion,
    }));
  } catch (error) {
    console.error('Failed to fetch roles', error);
    return [];
  }
}

export default async function RolesPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const roles = await getRoles(token);

  return (
    <DashboardLayout 
      user={user}
      title="Gestión de Roles"
      description="Administra los roles de usuario del sistema."
    >
      <Suspense fallback={<div>Loading roles...</div>}>
        <RolesClient data={roles} />
      </Suspense>
    </DashboardLayout>
  );
}
