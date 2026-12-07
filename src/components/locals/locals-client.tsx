
'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '../ui/button';
import { LocalFormModal } from './local-form-modal';
import { columns, LocalColumn } from './columns';
import { ListFilters } from '@/components/ui/list-filters';
import type { PaginationInfo } from '@/lib/pagination';
import { Card, CardContent, CardHeader } from '../ui/card';

import type { Property } from './columns';

interface LocalsClientProps {
  data: LocalColumn[];
  pagination: PaginationInfo;
  properties: Property[];
}

export const LocalsClient: React.FC<LocalsClientProps> = ({ data, pagination, properties }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const tableColumns = columns(properties);

  return (
    <div className="space-y-4">
      <LocalFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={null}
        properties={properties}
      />
      <Card>
        <CardHeader className="p-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <ListFilters placeholder="Buscar por local, descripción, N° cliente o propiedad..." />
            <div className="flex items-center space-x-2 w-full md:w-auto">
              <Button onClick={() => setIsModalOpen(true)} size="sm" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" />
                Crear Local
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <DataTable columns={tableColumns} data={data} pagination={pagination} />
        </CardContent>
      </Card>
    </div>
  );
};
