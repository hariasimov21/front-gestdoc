
'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

import { DataTable } from '@/components/ui/data-table';
import { ListFilters } from '@/components/ui/list-filters';
import type { PaginationInfo } from '@/lib/pagination';
import { Button } from '../ui/button';
import { TenantFormModal } from './tenant-form-modal';
import { columns, TenantColumn } from './columns';
import { Card, CardContent, CardHeader } from '../ui/card';

interface TenantsClientProps {
  data: TenantColumn[];
  pagination: PaginationInfo;
}

export const TenantsClient: React.FC<TenantsClientProps> = ({ data, pagination }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <div className="space-y-4">
      <TenantFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={null}
      />
      <Card>
        <CardHeader className="p-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <ListFilters placeholder="Buscar por nombre, RUT, email o rubro..." dateLabel="Filtrar por fecha de registro" />
                <div className="flex items-center space-x-2 w-full md:w-auto">
                    <Button onClick={() => setIsModalOpen(true)} size="sm" className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Crear Arrendatario
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
            <DataTable 
                columns={columns} 
                data={data}
                pagination={pagination}
            />
        </CardContent>
      </Card>
    </div>
  );
};
