import { useEffect, useState } from 'react';
import { api, ApiError } from '../lib/api';
import { AdminLogin } from './AdminLogin';
import { AdminShell } from './AdminShell';

export function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  const check = async () => {
    try {
      await api.get('/api/admin/me');
      setAuthed(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setAuthed(false);
      else setAuthed(false);
    }
  };

  useEffect(() => {
    check();
  }, []);

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-sage">
        Carregando…
      </div>
    );
  }

  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;
  return <AdminShell onLogout={() => setAuthed(false)} />;
}
