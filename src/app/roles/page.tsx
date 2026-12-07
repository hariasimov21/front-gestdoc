
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { RolesClient } from '@/components/roles/roles-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { fetchPage, readListParams, type PageSearchParams } from '@/lib/pagination';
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

export default async function RolesPage({ searchParams }: { searchParams: PageSearchParams }) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const params = readListParams(await searchParams);
  const { datos, pagination } = await fetchPage<any>(
    `${process.env.NEXT_PUBLIC_API_URL}/rol-usuario/listarRolUsuarios`, token, params, '/roles',
  );
  // The backend response for roles has "nombre" but the rest of the app uses "nombre_rol".
  const roles: Role[] = datos.map((role) => ({
    id_rol_usuario: role.id_rol_usuario,
    nombre_rol: role.nombre || role.nombre_rol,
    descripcion: role.descripcion,
  }));

  return (
    <DashboardLayout 
      user={user}
      title="Gestión de Roles"
      description="Administra los roles de usuario del sistema."
    >
      <Suspense fallback={<div>Loading roles...</div>}>
        <RolesClient data={roles} pagination={pagination} />
      </Suspense>
    </DashboardLayout>
  );
}
