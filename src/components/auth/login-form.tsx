
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFormStatus } from 'react-dom';
import { useEffect, useActionState } from 'react';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { login } from '@/app/ingresar/actions';

const formSchema = z.object({
  email_usuario: z.string().email({ message: 'Por favor, introduce un email válido.' }),
  contrasena: z.string().min(1, { message: 'La contraseña es obligatoria.' }),
});

export function LoginForm() {
  const [state, formAction] = useActionState(login, undefined);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email_usuario: '',
      contrasena: '',
    },
  });

  useEffect(() => {
    if (state?.error) {
      toast({
        variant: 'destructive',
        title: 'Error de inicio de sesión',
        description: state.error,
      });
    }
  }, [state, toast]);

  return (
    <div className="w-full max-w-md">
        <div className="mx-auto grid gap-6">
            <div className="grid gap-2 text-center">
                <h1 className="text-3xl font-bold">Iniciar Sesión</h1>
                <p className="text-balance text-muted-foreground">
                    Introduce tus credenciales para acceder al panel.
                </p>
            </div>
            <Form {...form}>
                <form action={formAction} className="grid gap-4">
                    <FormField
                    control={form.control}
                    name="email_usuario"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                            <Input placeholder="nombre@ejemplo.com" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="contrasena"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Contraseña</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <SubmitButton />
                </form>
            </Form>
        </div>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Iniciar Sesión'}
    </Button>
  );
}
