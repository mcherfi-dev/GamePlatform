import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router';
import { ArrowRight, KeyRound } from 'lucide-react';
import { joinByCodeSchema, type JoinByCodeFormValues } from '@/lib/validation/lobby';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export function JoinByCodeForm() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JoinByCodeFormValues>({
    resolver: zodResolver(joinByCodeSchema),
    defaultValues: { code: '' },
  });

  const onSubmit = handleSubmit((values) => {
    navigate(`/lobby/${values.code}`);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="size-5 text-accent" aria-hidden="true" />
          Rejoindre avec un code
        </CardTitle>
        <CardDescription>Demandez le code à la personne qui a créé la partie.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-2">
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-3">
              <Label htmlFor="lobby-code">Code de la partie</Label>
              <Input id="lobby-code" placeholder="ABC12345" className="uppercase" {...register('code')} />
            </div>
            <Button type="submit" variant="secondary" size="icon" aria-label="Rejoindre">
              <ArrowRight className="size-4" />
            </Button>
          </div>
          {errors.code && <p className="text-xs text-danger">{errors.code.message}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
