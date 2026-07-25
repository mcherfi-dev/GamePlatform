import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { joinPasswordSchema, type JoinPasswordFormValues } from '@/lib/validation/lobby';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface JoinPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lobbyCode: string;
  onSubmit: (password: string) => void | Promise<void>;
  submitting?: boolean;
  errorMessage?: string | null;
}

export function JoinPasswordDialog({
  open,
  onOpenChange,
  lobbyCode,
  onSubmit,
  submitting = false,
  errorMessage,
}: JoinPasswordDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<JoinPasswordFormValues>({
    resolver: zodResolver(joinPasswordSchema),
    defaultValues: { password: '' },
  });

  const submit = handleSubmit(async (values) => {
    await onSubmit(values.password);
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="size-4" aria-hidden="true" />
            Partie privée
          </DialogTitle>
          <DialogDescription>La partie {lobbyCode} nécessite un mot de passe.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Label htmlFor="join-password">Mot de passe</Label>
          <Input id="join-password" type="password" autoFocus {...register('password')} />
          {errors.password && <p className="text-xs text-danger">{errors.password.message}</p>}
          {errorMessage && <p className="text-xs text-danger">{errorMessage}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={submitting}>
              Rejoindre
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
