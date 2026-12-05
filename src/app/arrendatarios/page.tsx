
import { cookies } from 'next/headers';
import { fetchAllPages } from '@/lib/fetch-all-pages';
import { redirect } from 'next/navigation';
import { TenantsClient } from '@/components/tenants/tenants-client';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';

type Session = {
  nombre: string;
  email: string;
  rol_usuario_id: number;
  nombre_rol: string;
  id_usuario: number;
  tokenExp?: number;
};

type Tenant = {
  id_arrendatario: number;
  nombre: string;
  fecha_registro: string;
  email: string;
  rubro: string;
  rut_arrendatario: string;
};

async function getTenants(token: string): Promise<Tenant[]> {
  try {
    return await fetchAllPages<Tenant>(`${process.env.NEXT_PUBLIC_API_URL}/arrendatario/listarArrendatarios`, token);
  } catch (error) {
    console.error('Failed to fetch tenants', error);
    return [];
  }
}

export default async function TenantsPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const tenants = await getTenants(token);

  return (
    <DashboardLayout 
      user={user}
      title="Gestión de Arrendatarios"
      description="Administra los arrendatarios del sistema."
    >
      <TenantsClient data={tenants} />
    </DashboardLayout>
  );
}
