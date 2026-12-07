
'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

import { DataTable } from '@/components/ui/data-table';
import { ListFilters } from '@/components/ui/list-filters';
import type { PaginationInfo } from '@/lib/pagination';
import { Button } from '../ui/button';
import { DocumentFormModal } from './document-form-modal';
import { columns, DocumentColumn } from './columns';
import { Card, CardContent, CardHeader } from '../ui/card';

type Property = {
  id_propiedad: number;
  direccion: string;
};

type DocumentType = {
    id_tipo_documento: number;
    nombre_tipo_documento: string;
};

interface DocumentsClientProps {
  data: DocumentColumn[];
  pagination: PaginationInfo;
  properties: Property[];
  documentTypes: DocumentType[];
}

export const DocumentsClient: React.FC<DocumentsClientProps> = ({ data, pagination, properties, documentTypes }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const tableColumns = columns({ properties, documentTypes });

  return (
    <div className="space-y-4">
      <DocumentFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={null}
        properties={properties}
        documentTypes={documentTypes}
      />
      <Card>
        <CardHeader className="p-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <ListFilters placeholder="Buscar por nombre, propiedad o tipo..." dateLabel="Filtrar por fecha de subida" />
              <div className="flex items-center space-x-2 w-full md:w-auto">
                  <Button onClick={() => setIsModalOpen(true)} size="sm" className="w-full">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Subir Documento
                  </Button>
              </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
            <DataTable 
              columns={tableColumns} 
              data={data}
              pagination={pagination}
              rowIdKey="id_documento"
            />
        </CardContent>
      </Card>
    </div>
  );
};
