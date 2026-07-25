import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'motion/react';
import { Pencil, UserRound } from 'lucide-react';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { pseudoSchema } from '@/lib/validation/pseudo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const formSchema = z.object({ pseudo: pseudoSchema });
type FormValues = z.infer<typeof formSchema>;

export function PseudoGateForm() {
  const pseudo = usePlayerStore((state) => state.pseudo);
  const setPseudo = usePlayerStore((state) => state.setPseudo);
  const [editing, setEditing] = useState(!pseudo);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { pseudo: pseudo ?? '' },
  });

  const onSubmit = handleSubmit((values) => {
    setPseudo(values.pseudo);
    setEditing(false);
  });

  if (!editing && pseudo) {
    return (
      <motion.div layout className="animate-fade-in">
        <Card>
          <CardContent className="flex items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary">
                <UserRound className="size-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Connecté en tant que</p>
                <p className="font-medium">{pseudo}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setEditing(true)}
              aria-label="Changer de pseudo"
            >
              <Pencil className="size-4" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div layout className="animate-fade-in">
      <Card>
        <CardContent className="py-6">
          <form onSubmit={onSubmit} className="space-y-2">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-3">
                <Label htmlFor="pseudo">Votre pseudo</Label>
                <Input id="pseudo" placeholder="Nom d'utilisateur" autoFocus {...register('pseudo')} />
              </div>
              <Button type="submit">Valider</Button>
            </div>
            {errors.pseudo && <p className="text-xs text-danger">{errors.pseudo.message}</p>}
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
