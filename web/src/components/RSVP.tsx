import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { getRsvpToken, saveRsvpToken } from '../lib/reservations';
import { Reveal } from './Reveal';
import { Divider, Sprig } from './Decor';
import type { EventConfig } from '../lib/types';

export function RSVP({ event }: { event: EventConfig }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState<boolean | null>(null);
  const [companions, setCompanions] = useState(0);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | boolean>(null); // attending result
  const [editing, setEditing] = useState(false);
  const existingToken = getRsvpToken();

  // Carrega resposta anterior (deste dispositivo) para permitir edição
  useEffect(() => {
    if (!existingToken) return;
    (async () => {
      try {
        const { guest } = await api.get<{ guest: any }>(`/api/rsvp/${existingToken}`);
        setName(guest.name ?? '');
        setPhone(guest.phone ?? '');
        setAttending(guest.attending === 1);
        setCompanions(guest.companions ?? 0);
        setMessage(guest.message ?? '');
        setEditing(true);
      } catch {
        /* token inválido/apagado no servidor — ignora */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || attending === null) return;
    setBusy(true);
    const payload = {
      name: name.trim(),
      phone: phone.trim() || undefined,
      attending,
      companions: attending ? companions : 0,
      message: message.trim() || undefined,
    };
    try {
      if (editing && existingToken) {
        await api.put(`/api/rsvp/${existingToken}`, payload);
        toast('Sua confirmação foi atualizada! 💛', 'success');
      } else {
        const res = await api.post<{ ok: true; token: string }>('/api/rsvp', payload);
        saveRsvpToken(res.token);
      }
      setDone(attending);
    } catch {
      toast('Não foi possível enviar agora. Tente novamente.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="confirmar" className="bg-forest py-20 text-cream sm:py-28">
      <div className="section max-w-2xl">
        <Reveal className="text-center">
          <p className="font-sans text-xs font-medium uppercase tracking-widest2 text-sage">
            Confirmação de presença
          </p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">Você vem celebrar?</h2>
          <Sprig className="mx-auto mt-6 h-7 w-24 text-sage" />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-10 rounded-3xl bg-cream p-6 text-forest shadow-soft sm:p-10">
            <AnimatePresence mode="wait">
              {done === null ? (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-5"
                >
                  {editing && (
                    <p className="rounded-xl bg-sage/10 px-4 py-2.5 text-center text-sm text-forest/70">
                      Encontramos sua resposta anterior. Você pode atualizá-la abaixo.
                    </p>
                  )}
                  <div>
                    <label className="label" htmlFor="rsvp-name">
                      Nome completo *
                    </label>
                    <input
                      id="rsvp-name"
                      className="input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      maxLength={120}
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="rsvp-phone">
                      Telefone / WhatsApp (opcional)
                    </label>
                    <input
                      id="rsvp-phone"
                      className="input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(51) 99999-9999"
                      inputMode="tel"
                      maxLength={30}
                    />
                  </div>

                  <div>
                    <span className="label">Você vai comparecer? *</span>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { v: true, label: 'Vou comparecer 🎉' },
                        { v: false, label: 'Não poderei 💌' },
                      ].map((opt) => (
                        <button
                          type="button"
                          key={String(opt.v)}
                          onClick={() => setAttending(opt.v)}
                          className={[
                            'rounded-xl border px-4 py-3 text-sm font-medium transition',
                            attending === opt.v
                              ? 'border-forest bg-forest text-cream'
                              : 'border-sage/30 bg-white text-forest/80 hover:border-sage',
                          ].join(' ')}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {attending === true && !!event.allow_companions && event.max_companions > 0 && (
                    <div>
                      <label className="label" htmlFor="rsvp-comp">
                        Acompanhantes (além de você)
                      </label>
                      <select
                        id="rsvp-comp"
                        className="input"
                        value={companions}
                        onChange={(e) => setCompanions(Number(e.target.value))}
                      >
                        {Array.from({ length: event.max_companions + 1 }, (_, i) => (
                          <option key={i} value={i}>
                            {i}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="label" htmlFor="rsvp-msg">
                      Mensagem para o casal (opcional)
                    </label>
                    <textarea
                      id="rsvp-msg"
                      className="input min-h-[90px] resize-none"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={500}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-primary w-full"
                    disabled={busy || !name.trim() || attending === null}
                  >
                    {busy ? 'Enviando…' : editing ? 'Atualizar resposta' : 'Confirmar presença'}
                  </button>
                </motion.form>
              ) : (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-6 text-center"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 10 }}
                    className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-forest text-4xl"
                  >
                    {done ? '🎉' : '💌'}
                  </motion.div>
                  <h3 className="mt-5 font-display text-3xl text-forest">
                    {done ? 'Que alegria!' : 'Vamos sentir sua falta'}
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-forest/70">
                    {done
                      ? 'Que alegria saber que você estará com a gente! Estamos ansiosos para celebrar esse momento juntos. ❤️'
                      : 'Obrigado por avisar com carinho. Você estará em nossos pensamentos nesse dia tão especial. 💛'}
                  </p>
                  <Divider className="mt-7" />
                  <button
                    className="btn-ghost mt-6"
                    onClick={() => {
                      setDone(null);
                      setEditing(true);
                    }}
                  >
                    Editar minha resposta
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
