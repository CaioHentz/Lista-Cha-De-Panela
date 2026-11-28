import { useState } from 'react';
import { api, ApiError } from '../lib/api';
import { useToast } from '../lib/toast';
import { Sprig } from '../components/Decor';

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/api/admin/login', { password });
      toast('Bem-vindo(a)! 🍃', 'success');
      onSuccess();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        toast('Senha incorreta.', 'error');
      } else {
        toast('Não foi possível conectar ao servidor. Tente novamente.', 'error');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-6">
      <form onSubmit={submit} className="card w-full max-w-sm p-8 text-center">
        <Sprig className="mx-auto h-8 w-24 text-sage" />
        <h1 className="mt-4 font-display text-3xl text-forest">Painel do Casal</h1>
        <p className="mt-1 text-sm text-forest/60">Caio &amp; Bruna · Chá de Panela</p>
        <div className="mt-6 text-left">
          <label className="label" htmlFor="pw">
            Senha de acesso
          </label>
          <input
            id="pw"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
          />
        </div>
        <button className="btn-primary mt-5 w-full" disabled={busy || !password}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
