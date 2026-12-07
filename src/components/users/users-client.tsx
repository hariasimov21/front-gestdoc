
'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { UserFormModal } from './user-form-modal';
import { columns, UserColumn } from './columns';
import { ListFilters } from '@/components/ui/list-filters';
import type { PaginationInfo } from '@/lib/pagination';
import { Card, CardContent, CardHeader } from '../ui/card';

type Role = {
  id_rol_usuario: number;
  nombre_rol: string;
  descripcion: string;
};

interface UsersClientProps {
  data: UserColumn[];
  pagination: PaginationInfo;
  roles: Role[];
}

export const UsersClient: React.FC<UsersClientProps> = ({ data, pagination, roles }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const tableColumns = columns(roles);
  
  return (
    <div className="space-y-4">
      <UserFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={null}
        roles={roles}
      />
      <Card>
        <CardHeader className="p-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <ListFilters placeholder="Buscar por nombre, email o rol..." />
                <div className="flex items-center space-x-2 w-full md:w-auto">
                    <Button onClick={() => setIsModalOpen(true)} size="sm" className="w-full md:w-auto">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Crear Usuario
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
            <DataTable 
                columns={tableColumns} 
                data={data}
                pagination={pagination}
            />
        </CardContent>
      </Card>
    </div>
  );
};
