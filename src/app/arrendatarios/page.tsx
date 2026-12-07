
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { TenantsClient } from '@/components/tenants/tenants-client';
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

type Tenant = {
  id_arrendatario: number;
  nombre: string;
  fecha_registro: string;
  email: string;
  rubro: string;
  rut_arrendatario: string;
};

export default async function TenantsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  const token = cookieStore.get('auth_token')?.value;

  if (!sessionCookie || !token) {
    redirect('/ingresar');
  }

  const user: Session = JSON.parse(sessionCookie);
  const params = readListParams(await searchParams);
  const { datos: tenants, pagination } = await fetchPage<Tenant>(
    `${process.env.NEXT_PUBLIC_API_URL}/arrendatario/listarArrendatarios`, token, params, '/arrendatarios',
  );

  return (
    <DashboardLayout 
      user={user}
      title="Gestión de Arrendatarios"
      description="Administra los arrendatarios del sistema."
    >
      <TenantsClient data={tenants} pagination={pagination} />
    </DashboardLayout>
  );
}
