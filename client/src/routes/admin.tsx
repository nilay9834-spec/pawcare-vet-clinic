import { useState } from 'react';
import { createFileRoute, Outlet, useRouter } from '@tanstack/react-router';
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Lock, Loader2, PawPrint } from 'lucide-react';
import { Input } from '@/ui/input';
import { Label } from '@/ui/label';
import { Button } from '@/ui/button';
import { adminLogin, getMyStaffAccess } from '@/lib/api';
import { AdminShell } from '../components/admin/Shell';

const accessQuery = queryOptions({ queryKey: ['staff', 'me'], queryFn: () => getMyStaffAccess() });

export const Route = createFileRoute('/admin')({
  loader: ({ context }) => context.queryClient.ensureQueryData(accessQuery),
  head: () => ({ meta: [{ title: 'PawCare Admin' }, { name: 'robots', content: 'noindex' }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { data: staff } = useSuspenseQuery(accessQuery);
  if (!staff) return <LoginScreen />;
  return <AdminShell staff={staff}><Outlet /></AdminShell>;
}

function LoginScreen() {
  const qc = useQueryClient();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useMutation({
    mutationFn: () => adminLogin({ data: { email, password } }),
    onSuccess: async () => { qc.removeQueries({ predicate: q => q.queryKey[0] !== 'staff' }); await qc.invalidateQueries({ queryKey: ['staff'] }); await router.invalidate(); },
  });
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6">
      <form
        onSubmit={e => { e.preventDefault(); login.mutate(); }}
        className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 shadow-xl"
      >
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground"><PawPrint size={26} /></div>
        <h1 className="font-display mt-5 text-center text-3xl">PawCare Admin</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">Sign in with the admin email and password</p>
        <div className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Admin email</Label>
            <Input id="email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {login.isError && <p className="text-sm text-destructive">{login.error.message}</p>}
          <Button type="submit" className="w-full rounded-full" disabled={login.isPending}>
            {login.isPending ? <Loader2 className="animate-spin" size={16} /> : <Lock size={16} />} Sign in
          </Button>
        </div>
      </form>
    </div>
  );
}
