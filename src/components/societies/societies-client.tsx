
'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '../ui/button';
import { SocietyFormModal } from './society-form-modal';
import { columns, SocietyColumn } from './columns';
import { ListFilters } from '@/components/ui/list-filters';
import type { PaginationInfo } from '@/lib/pagination';
import { Card, CardContent, CardHeader } from '../ui/card';

interface SocietiesClientProps {
  data: SocietyColumn[];
  pagination: PaginationInfo;
}

export const SocietiesClient: React.FC<SocietiesClientProps> = ({ data, pagination }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <div className="space-y-4">
      <SocietyFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={null}
      />
      <Card>
        <CardHeader className="p-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <ListFilters placeholder="Buscar por nombre..." />
                <div className="flex items-center space-x-2 w-full md:w-auto">
                    <Button onClick={() => setIsModalOpen(true)} size="sm" className="w-full md:w-auto">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Crear Sociedad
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
