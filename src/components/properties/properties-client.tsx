
'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '../ui/button';
import { PropertyFormModal } from './property-form-modal';
import { columns, PropertyColumn } from './columns';
import { ListFilters } from '@/components/ui/list-filters';
import type { PaginationInfo } from '@/lib/pagination';
import { Card, CardContent, CardHeader } from '../ui/card';

type Society = {
    id_sociedad: number;
    nombre: string;
};

interface PropertiesClientProps {
  data: PropertyColumn[];
  pagination: PaginationInfo;
  societies: Society[];
}

export const PropertiesClient: React.FC<PropertiesClientProps> = ({ data, pagination, societies }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const tableColumns = columns(societies);

  return (
    <div className="space-y-4">
      <PropertyFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={null}
        societies={societies}
      />
        <Card>
            <CardHeader className="p-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <ListFilters placeholder="Buscar por dirección, rol, descripción o sociedad..." />
                    <div className="flex items-center space-x-2 w-full md:w-auto">
                        <Button onClick={() => setIsModalOpen(true)} size="sm" className="w-full md:w-auto">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Crear Propiedad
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
