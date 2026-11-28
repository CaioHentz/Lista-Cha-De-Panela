import { useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { useSiteData } from '../lib/siteData';
import { Reveal } from './Reveal';
import { Divider } from './Decor';

const ROTATIONS = ['-2deg', '1.5deg', '-1deg', '2deg', '0.5deg', '-1.5deg'];
const TINTS = ['#ffffff', '#f6f2e9', '#f3f1ea', '#f7f4ed'];

export function MessagesWall() {
  const toast = useToast();
  const { messages, reloadMessages } = useSiteData();
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !body.trim()) return;
    setBusy(true);
    try {
      await api.post('/api/messages', { name: name.trim(), body: body.trim() });
      setSent(true);
      setName('');
      setBody('');
      toast('Mensagem enviada! Ela aparecerá após aprovação. 💛', 'success');
      reloadMessages();
    } catch {
      toast('Não foi possível enviar agora.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="mural" className="bg-sage/5 py-20 sm:py-28">
      <div className="section">
        <Reveal className="text-center">
          <p className="eyebrow">Mural de recados</p>
          <h2 className="mt-3 font-display text-4xl text-forest sm:text-5xl">
            Deixe um carinho para o casal
          </h2>
          <Divider className="mt-6" />
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
              <div>
                <label className="label" htmlFor="m-name">
                  Seu nome
                </label>
                <input
                  id="m-name"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="m-body">
                  Mensagem
                </label>
                <textarea
                  id="m-body"
                  className="input min-h-[120px] resize-none"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={500}
                  required
                />
              </div>
              <button className="btn-primary w-full" disabled={busy || !name.trim() || !body.trim()}>
                {busy ? 'Enviando…' : 'Enviar recado'}
              </button>
              {sent && (
                <p className="text-center text-xs text-forest/60">
                  Seu recado foi enviado e será publicado após aprovação. Obrigado! 💛
                </p>
              )}
            </form>
          </Reveal>

          <div>
            {messages.length === 0 ? (
              <Reveal>
                <div className="flex h-full min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-sage/30 p-8 text-center text-forest/50">
                  Seja o primeiro a deixar um recado para Caio & Bruna. ✨
                </div>
              </Reveal>
            ) : (
              <div className="columns-1 gap-4 sm:columns-2">
                {messages.map((m, i) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: (i % 4) * 0.05 }}
                    className="mb-4 break-inside-avoid rounded-sm p-5 shadow-card ring-1 ring-sage/15"
                    style={{
                      transform: `rotate(${ROTATIONS[i % ROTATIONS.length]})`,
                      backgroundColor: TINTS[i % TINTS.length],
                    }}
                  >
                    <p className="font-serif text-lg italic leading-relaxed text-forest/85">
                      “{m.body}”
                    </p>
                    <p className="mt-3 text-right font-display text-terracotta">— {m.name}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
