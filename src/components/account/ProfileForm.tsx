'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Le nom doit contenir au moins 2 caracteres'),
  email: z.string().email('Adresse email invalide'),
});

type ProfileValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  defaultValues?: Partial<ProfileValues>;
  onSubmit?: (values: ProfileValues) => void | Promise<void>;
  loading?: boolean;
  className?: string;
}

export function ProfileForm({
  defaultValues,
  onSubmit,
  loading = false,
  className,
}: ProfileFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: defaultValues?.full_name ?? '',
      email: defaultValues?.email ?? '',
    },
  });

  const handleFormSubmit = handleSubmit((values) => {
    onSubmit?.(values);
  });

  return (
    <form
      onSubmit={handleFormSubmit}
      className={cn('space-y-5', className)}
      noValidate
    >
      <Input
        label="Nom complet"
        placeholder="Votre nom"
        icon={<User className="h-4 w-4" />}
        error={errors.full_name?.message}
        {...register('full_name')}
      />

      <Input
        label="Email"
        type="email"
        placeholder="votre@email.com"
        icon={<Mail className="h-4 w-4" />}
        error={errors.email?.message}
        {...register('email')}
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        loading={loading}
      >
        Sauvegarder les modifications
      </Button>
    </form>
  );
}
