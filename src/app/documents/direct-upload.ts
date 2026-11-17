'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

type UploadMetadata = {
  id_propiedad: number; id_tipo_documento: number; id_documento?: number;
  fecha_vencimiento: string; name: string; size: number; contentType: string;
};

async function request(path: string, body: unknown) {
  const token = (await cookies()).get('auth_token')?.value;
  if (!token) throw new Error('La sesión venció. Vuelve a iniciar sesión.');
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/documento/subidas/${path}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body), cache: 'no-store',
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(Array.isArray(data?.message) ? data.message.join(', ') : data?.message || 'No se pudo procesar la subida.');
  return data;
}

export async function authorizeDocumentUpload(metadata: UploadMetadata): Promise<{url: string; token: string} | {error: string}> {
  try { return await request('autorizar', metadata); }
  catch (error) { return { error: error instanceof Error ? error.message : 'No se pudo autorizar la subida.' }; }
}

export async function confirmDocumentUpload(token: string): Promise<{success: true} | {error: string}> {
  try {
    await request('confirmar', { token });
    revalidatePath('/documentos');
    revalidatePath('/documents');
    revalidatePath('/propiedades');
    revalidatePath('/locales');
    return { success: true };
  } catch (error) { return { error: error instanceof Error ? error.message : 'No se pudo confirmar la subida.' }; }
}
