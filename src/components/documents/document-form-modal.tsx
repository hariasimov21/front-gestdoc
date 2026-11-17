
'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { authorizeDocumentUpload, confirmDocumentUpload } from '@/app/documents/direct-upload';
import { Loader2, CalendarIcon, FileUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO, isValid } from 'date-fns';
import { es } from 'date-fns/locale';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Combobox } from '../ui/combobox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { updateDocument } from '@/app/documents/actions';
import { DocumentColumn } from './columns';

type Property = {
  id_propiedad: number;
  direccion: string;
};

type DocumentType = {
    id_tipo_documento: number;
    nombre_tipo_documento: string;
};

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MiB

const createFormSchema = z.object({
  id_propiedad: z.string().min(1, 'La propiedad es requerida.'),
  id_tipo_documento: z.string().min(1, 'El tipo de documento es requerido.'),
  fecha_vencimiento: z.date({ required_error: 'La fecha de vencimiento es requerida.' }),
  file: z.any()
    .refine((files) => files?.length > 0, 'El archivo es requerido.')
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `El tamaño máximo del archivo es 25MB.`),
});

const updateFormSchema = z.object({
    id_propiedad: z.string().min(1, 'La propiedad es requerida.'),
    id_tipo_documento: z.string().min(1, 'El tipo de documento es requerido.'),
    fecha_vencimiento: z.date({ required_error: 'La fecha de vencimiento es requerida.' }),
    file: z.any()
      .optional()
      .refine((files) => !files || files.length === 0 || files?.[0]?.size <= MAX_FILE_SIZE, `El tamaño máximo del archivo es 25MB.`),
});


interface DocumentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: DocumentColumn | null;
  properties: Property[];
  documentTypes: DocumentType[];
}

export const DocumentFormModal: React.FC<DocumentFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  properties,
  documentTypes
}) => {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  
  const isEditing = !!initialData;
  const title = isEditing ? 'Editar Documento' : 'Subir Documento';
  const description = isEditing ? 'Actualiza los detalles o reemplaza el archivo.' : 'Añade un nuevo documento al sistema.';
  const actionLabel = isEditing ? 'Guardar Cambios' : 'Subir';
  
  const formSchema = isEditing ? updateFormSchema : createFormSchema;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData ? { 
        id_propiedad: String(initialData.id_propiedad),
        id_tipo_documento: String(initialData.id_tipo_documento),
        fecha_vencimiento: initialData.fecha_vencimiento ? parseISO(initialData.fecha_vencimiento) : new Date(),
        file: undefined,
     } : {
      id_propiedad: '',
      id_tipo_documento: '',
      fecha_vencimiento: undefined,
      file: undefined,
    },
  });

  const fileRef = form.register('file');

  const [pending, setPending] = useState(false);
  const router = useRouter();
  const submitting = useRef(false);

  const submit = form.handleSubmit(async values => {
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    try {
      const file: File | undefined = values.file?.[0];
      if (file) {
        const metadata = {
          id_propiedad: Number(values.id_propiedad),
          id_tipo_documento: Number(values.id_tipo_documento),
          ...(initialData ? { id_documento: initialData.id_documento } : {}),
          fecha_vencimiento: format(values.fecha_vencimiento, 'yyyy-MM-dd'),
          name: file.name, size: file.size, contentType: file.type || 'application/octet-stream',
        };
        const authorization = await authorizeDocumentUpload(metadata);
        if ('error' in authorization) throw new Error(authorization.error);
        let uploaded: Response;
        try {
          uploaded = await fetch(authorization.url, {
            method: 'PUT', headers: { 'Content-Type': metadata.contentType }, body: file,
            credentials: 'omit', signal: AbortSignal.timeout(600000),
          });
        } catch {
          throw new Error('No se pudo subir a Cloudflare. Revisa tu conexión y la configuración CORS del bucket.');
        }
        if (!uploaded.ok) throw new Error(`Cloudflare rechazó la subida (${uploaded.status}). Vuelve a intentarlo.`);
        const confirmation = await confirmDocumentUpload(authorization.token);
        if ('error' in confirmation) throw new Error(confirmation.error);
      } else if (initialData) {
        // Metadata-only edit: never send the file input through a Server Action.
        const data = new FormData();
        data.set('id_documento', String(initialData.id_documento));
        data.set('id_propiedad', values.id_propiedad);
        data.set('id_tipo_documento', values.id_tipo_documento);
        data.set('fecha_vencimiento', format(values.fecha_vencimiento, 'yyyy-MM-dd'));
        const result = await updateDocument({}, data);
        if (result.error) throw new Error(result.error);
      } else { throw new Error('Selecciona un archivo.'); }
      toast({ title: `Documento ${isEditing ? 'actualizado' : 'creado'} con éxito.` });
      form.reset();
      onClose();
      router.refresh();
    } catch (error) {
      toast({ variant: 'destructive', title: 'No se pudo guardar el documento',
        description: error instanceof Error ? error.message : 'Vuelve a intentarlo.' });
    } finally { submitting.current = false; setPending(false); }
  });

  const handleClose = () => {
    if (submitting.current) return;
    setCalendarOpen(false);
    form.reset();
    onClose();
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form 
            ref={formRef}
            onSubmit={submit}
            className="space-y-4"
            encType="multipart/form-data"
          >
            {isEditing && <input type="hidden" name="id_documento" value={initialData.id_documento} />}
             <FormField
              control={form.control}
              name="id_propiedad"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Propiedad</FormLabel>
                   <FormControl>
                      <Combobox
                        options={properties.map(p => ({ value: String(p.id_propiedad), label: p.direccion }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Seleccione una propiedad"
                        searchPlaceholder="Buscar propiedad..."
                        emptyPlaceholder="No se encontró propiedad."
                      />
                   </FormControl>
                   <input type="hidden" name={field.name} value={field.value} />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="id_tipo_documento"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Documento</FormLabel>
                   <FormControl>
                      <Combobox
                        options={documentTypes.map(p => ({ value: String(p.id_tipo_documento), label: p.nombre_tipo_documento }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Seleccione un tipo"
                        searchPlaceholder="Buscar tipo..."
                        emptyPlaceholder="No se encontró tipo."
                      />
                   </FormControl>
                   <input type="hidden" name={field.name} value={field.value} />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="fecha_vencimiento"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Fecha de Vencimiento</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input
                        type="date"
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        disabled={pending}
                        min="1900-01-01"
                        max="2100-12-31"
                        value={field.value && isValid(field.value) ? format(field.value, 'yyyy-MM-dd') : ''}
                        onChange={event => {
                          const date = event.target.value ? parseISO(event.target.value) : undefined;
                          field.onChange(date && isValid(date) ? date : undefined);
                        }}
                        className="flex-1"
                      />
                    </FormControl>
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                      <PopoverTrigger asChild>
                        <Button type="button" variant="outline" size="icon" disabled={pending}
                          aria-label="Abrir calendario de fecha de vencimiento">
                          <CalendarIcon className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                          mode="single"
                          required
                          locale={es}
                          captionLayout="dropdown-buttons"
                          fromYear={1900}
                          toYear={2100}
                          defaultMonth={field.value}
                          selected={field.value}
                          onSelect={date => {
                            if (!date) return;
                            field.onChange(date);
                            field.onBlur();
                            setCalendarOpen(false);
                          }}
                          classNames={{
                            caption: 'flex justify-center pt-1 relative items-center gap-1 px-8',
                            caption_label: 'sr-only',
                            caption_dropdowns: 'flex gap-1',
                            dropdown: 'rounded-md border border-input bg-background px-1 py-1 text-sm text-foreground',
                            vhidden: 'sr-only',
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <p className="text-xs text-muted-foreground">Escribe la fecha o selecciónala en el calendario.</p>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
                control={form.control}
                name="file"
                render={() => (
                    <FormItem>
                        <FormLabel>Archivo {isEditing && '(Opcional)'}</FormLabel>
                        {isEditing && (
                          <p className="text-sm text-muted-foreground truncate">
                            {initialData.nombre_documento}
                          </p>
                        )}
                        <FormControl>
                            <Input 
                                type="file"
                                disabled={pending}
                                {...fileRef} 
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            
            <DialogFooter>
              <Button type="button" variant="outline" disabled={pending} onClick={handleClose}>
                Cancelar
              </Button>
              <SubmitButton label={actionLabel} pending={pending} />
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

function SubmitButton({ label, pending }: { label: string; pending: boolean }) {
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin mr-2" /> : <FileUp className="mr-2" />}
      {pending ? 'Procesando...' : label}
    </Button>
  );
}
