
'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PlusCircle } from 'lucide-react';

import { DataTable } from '@/components/ui/data-table';
import { ListFilters } from '@/components/ui/list-filters';
import type { PaginationInfo } from '@/lib/pagination';
import { Button } from '../ui/button';
import { LeaseFormModal } from './lease-form-modal';
import { columns, LeaseColumn } from './columns';
import { Card, CardContent, CardHeader } from '../ui/card';

const ESTADO_FILTER = {
  param: 'estado',
  label: 'Estado del arriendo',
  defaultValue: 'activos',
  options: [
    { value: 'activos', label: 'Activos' },
    { value: 'inactivos', label: 'Inactivos' },
    { value: 'todos', label: 'Todos' },
  ],
};

type Tenant = {
  id_arrendatario: number;
  nombre: string;
};

interface LeasesClientProps {
  data: LeaseColumn[];
  pagination: PaginationInfo;
  tenants: Tenant[];
  locals: { id_local: number; nombre_local: string; id_propiedad: number }[];
  properties: { id_propiedad: number; direccion: string }[];
}

function LeasesClientContent({ data, pagination, tenants, locals, properties }: LeasesClientProps) {
  const searchParams = useSearchParams();
  const highlightedId = searchParams.get('highlight');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const tableColumns = columns({ tenants, locals, properties });

  return (
    <div className="space-y-4">
      <LeaseFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={null}
        tenants={tenants}
        locals={locals}
        properties={properties}
      />
      <Card>
        <CardHeader className="p-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <ListFilters
                  placeholder="Buscar por arrendatario, local o propiedad..."
                  dateLabel="Filtrar por fecha de inicio"
                  select={ESTADO_FILTER}
                />
                  <div className="flex items-center space-x-2 w-full md:w-auto">
                      <Button onClick={() => setIsModalOpen(true)} size="sm" className="w-full">
                          <PlusCircle className="mr-2 h-4 w-4" />
                          Crear Arriendo
                      </Button>
                  </div>
            </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
            <DataTable 
                columns={tableColumns} 
                data={data}
                pagination={pagination}
                highlightedRowId={highlightedId}
                rowIdKey="id_arriendo"
            />
        </CardContent>
      </Card>
    </div>
  );
}

export const LeasesClient: React.FC<LeasesClientProps> = (props) => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LeasesClientContent {...props} />
    </Suspense>
  )
}
