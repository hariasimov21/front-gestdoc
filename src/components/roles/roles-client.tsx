
'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { DataTable } from '@/components/ui/data-table';
import { columns, RoleColumn } from './columns';
import { RoleFormModal } from './role-form-modal';
import { Button } from '../ui/button';
import { PlusCircle } from 'lucide-react';
import { ListFilters } from '@/components/ui/list-filters';
import type { PaginationInfo } from '@/lib/pagination';
import { Card, CardContent, CardHeader } from '../ui/card';

interface RolesClientProps {
  data: RoleColumn[];
  pagination: PaginationInfo;
}

export const RolesClient: React.FC<RolesClientProps> = ({ data, pagination }) => {
  const searchParams = useSearchParams();
  const highlightedId = searchParams.get('highlight');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <div className="space-y-4">
      <RoleFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={null}
      />
      <Card>
        <CardHeader className="p-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <ListFilters placeholder="Buscar por nombre o descripción..." />
                <div className="flex items-center space-x-2 w-full md:w-auto">
                    <Button onClick={() => setIsModalOpen(true)} size="sm" className="w-full md:w-auto">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Crear Rol
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
            <DataTable 
                columns={columns} 
                data={data}
                pagination={pagination}
                highlightedRowId={highlightedId}
                rowIdKey="id_rol_usuario"
            />
        </CardContent>
      </Card>
    </div>
  );
};
