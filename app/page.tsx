'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bebas_Neue, Permanent_Marker } from 'next/font/google'

type FormData = {
  alias_mc1: string
  ig_mc1: string
  alias_mc2: string
  ig_mc2: string
  whatsapp: string
}

type StatusData = {
  ok: boolean
  inscritos: number
  cuposRestantes: number
  maxDuplas: number
  inscripcionesAbiertas: boolean
  estado: 'disponible' | 'cerrado' | 'lleno'
}

const initialForm: FormData = {
  alias_mc1: '',
  ig_mc1: '',
  alias_mc2: '',
  ig_mc2: '',
  whatsapp: '',
}

const bebas = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
})

const marker = Permanent_Marker({
  subsets: ['latin'],
  weight: '400',
})

export default function Home() {
  const [form, setForm] = useState<FormData>(initialForm)
  const [status, setStatus] = useState<StatusData | null>(null)
  const [loadingStatus, setLoadingStatus] = useState(true)
  const [sending, setSending] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [registeredTeam, setRegisteredTeam] = useState<{
    mc1: string
    mc2: string
  } | null>(null)
  const [error, setError] = useState('')

  const apiUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL

  const closeForm = useCallback(() => {
    if (!sending) setFormOpen(false)
  }, [sending])

  useEffect(() => {
    async function loadStatus() {
      try {
        if (!apiUrl) throw new Error('Falta configurar NEXT_PUBLIC_APPS_SCRIPT_URL')

        const res = await fetch(`${apiUrl}?t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
        })

        const data = await res.json()

        if (!data.ok) {
          throw new Error(data.error || 'Respuesta inválida del servidor.')
        }

        setStatus(data)
      } catch {
        setError('No pudimos consultar los cupos disponibles.')
      } finally {
        setLoadingStatus(false)
      }
    }

    loadStatus()
  }, [apiUrl])

  useEffect(() => {
    if (formOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [formOpen])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeForm()
      }
    }

    if (formOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [formOpen, closeForm])

  const closed =
    status?.estado === 'cerrado' ||
    status?.estado === 'lleno' ||
    status?.inscripcionesAbiertas === false

  const inscritos = status?.inscritos ?? 0
  const maxDuplas = status?.maxDuplas ?? 16
  const cuposRestantes = status?.cuposRestantes ?? maxDuplas
  const progress = Math.min((inscritos / maxDuplas) * 100, 100)

  const validation = useMemo(() => validateForm(form), [form])
  const canSubmit = validation.valid && !sending && !closed

  function openForm() {
    setFormOpen(true)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError('')
    setRegisteredTeam(null)

    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const currentValidation = validateForm(form)

    if (!currentValidation.valid) {
      setError(currentValidation.message)
      return
    }

    setSending(true)
    setError('')

    const currentMc1 = form.alias_mc1.trim()
    const currentMc2 = form.alias_mc2.trim()

    try {
      if (!apiUrl) throw new Error('Falta configurar la URL del formulario.')

      const res = await fetch(apiUrl, {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          ig_mc1: normalizeInstagram(form.ig_mc1),
          ig_mc2: normalizeInstagram(form.ig_mc2),
          whatsapp: cleanWhatsapp(form.whatsapp),
        }),
      })

      const data = await res.json()

      if (!data.ok) {
        throw new Error(data.error || 'No se pudo registrar la dupla.')
      }

      setRegisteredTeam({
        mc1: currentMc1,
        mc2: currentMc2,
      })

      setForm(initialForm)

      setStatus({
        ok: true,
        inscritos: data.inscritos,
        cuposRestantes: data.cuposRestantes,
        maxDuplas: data.maxDuplas,
        inscripcionesAbiertas: data.inscripcionesAbiertas,
        estado: !data.inscripcionesAbiertas
          ? 'cerrado'
          : data.cuposRestantes <= 0
            ? 'lleno'
            : 'disponible',
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado.')
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#02060b] text-white">
      <div
        className="fixed inset-0 bg-cover bg-top bg-no-repeat opacity-80"
        style={{ backgroundImage: "url('/combate-bg.png')" }}
      />
      <div className="fixed inset-0 bg-[linear-gradient(to_bottom,rgba(2,6,11,0.15),rgba(2,6,11,0.72)_48%,#02060b_100%)]" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_5%,rgba(56,189,248,0.25),transparent_34%),radial-gradient(circle_at_15%_90%,rgba(220,38,38,0.22),transparent_28%),radial-gradient(circle_at_90%_85%,rgba(14,165,233,0.20),transparent_28%)]" />
      <FloatingParticles />
      <motion.div
        aria-hidden
        animate={{ x: ['-8%', '8%', '-8%'] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -bottom-28 left-[-10%] h-64 w-[120%] rounded-[50%] bg-cyan-300/10 blur-3xl"
      />

      <motion.div
        aria-hidden
        animate={{ x: ['8%', '-8%', '8%'] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -bottom-36 left-[-10%] h-72 w-[120%] rounded-[50%] bg-red-700/12 blur-3xl"
      />

      <motion.div
        aria-hidden
        animate={{ opacity: [0.12, 0.28, 0.12], y: [0, -18, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed bottom-0 left-0 h-52 w-full bg-gradient-to-t from-white/10 to-transparent blur-2xl"
      />
      <section className="relative z-10 px-5 pb-28 pt-6 sm:px-8 sm:pb-16 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <header className="flex items-center justify-between gap-4">
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3"
            >
              <motion.div
                animate={{
                  boxShadow: [
                    '0 0 18px rgba(56,189,248,0.20)',
                    '0 0 42px rgba(56,189,248,0.42)',
                    '0 0 18px rgba(56,189,248,0.20)',
                  ],
                }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative h-14 w-14 overflow-hidden rounded-full border border-cyan-300/30 sm:h-16 sm:w-16"
              >
                <Image
                  src="/combate-logo.png"
                  alt="Combate Mortal"
                  fill
                  className="object-cover"
                  priority
                />
              </motion.div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-cyan-200">
                  Combate Mortal
                </p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.25em] text-zinc-400">
                  Freestyle 2vs2
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-full border border-cyan-300/20 bg-black/45 px-3 py-2 text-right shadow-[0_0_24px_rgba(56,189,248,0.10)] backdrop-blur sm:rounded-2xl sm:px-4 sm:py-3"
            >
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-400">
                Cupos
              </p>
              <p className="text-lg font-black text-white">
                <span className="text-cyan-300">{inscritos}</span> / {maxDuplas}
              </p>
            </motion.div>
          </header>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_auto_0.95fr] lg:items-center">
            <motion.section
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="relative overflow-hidden rounded-[2rem] border border-cyan-300/10 bg-black/30 p-5 shadow-[0_0_55px_rgba(56,189,248,0.08)] backdrop-blur-sm sm:p-8"
            >
              <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
              <div className="absolute -bottom-28 -right-24 h-72 w-72 rounded-full bg-red-600/15 blur-3xl" />

              <div className="relative">
                <div className="mb-6 inline-flex rounded-xl border border-cyan-300/30 bg-cyan-950/20 px-4 py-2 text-xs font-black uppercase tracking-[0.25em] text-cyan-200 shadow-[0_0_22px_rgba(56,189,248,0.15)]">
                  2vs2 · Duplas
                </div>

                <h1
                  className={`${bebas.className} text-6xl leading-[0.78] tracking-[0.08em] sm:text-8xl lg:text-[8rem]`}
                  style={{
                    textShadow:
                      '0 2px 0 rgba(0,0,0,0.75), 0 4px 10px rgba(0,0,0,0.25)',
                  }}
                >
                  <motion.span
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.55, delay: 0.15, ease: 'easeOut' }}
                    className="block bg-gradient-to-b from-white via-zinc-200 to-zinc-700 bg-clip-text text-transparent"
                    style={{
                      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.45))',
                    }}
                  >
                    Combate
                  </motion.span>

                  <motion.span
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.55, delay: 0.3, ease: 'easeOut' }}
                    className="block bg-gradient-to-b from-white via-zinc-300 to-zinc-700 bg-clip-text text-transparent"
                    style={{
                      filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.45))',
                    }}
                  >
                    Mortal
                  </motion.span>

                  <motion.span
                    initial={{ opacity: 0, y: 16, rotate: -6 }}
                    animate={{ opacity: 1, y: 0, rotate: -3 }}
                    transition={{ duration: 0.55, delay: 0.48, ease: 'easeOut' }}
                    className={`${marker.className} relative -mt-5 ml-8 block w-fit text-4xl text-cyan-300 sm:-mt-8 sm:ml-14 sm:text-6xl lg:-mt-10 lg:ml-20 lg:text-7xl`}
                    style={{
                      textShadow: '0 2px 0 rgba(0,0,0,0.85)',
                    }}
                  >
                    Freestyle
                  </motion.span>
                </h1>

                <div className="mt-6 flex">
                  <div className="inline-flex max-w-full rounded-xl border border-red-500/30 bg-black/55 px-3 py-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.22em] text-red-400 sm:text-xs sm:tracking-[0.35em]">
                      Sangre, sudor y barras
                    </p>
                  </div>
                </div>

                <p className="mt-6 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                  Nuevo formato competitivo 2vs2. Forma tu dupla, registra tus
                  datos oficiales y prepárate para entrar al combate.
                </p>

                <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                  <SweepButton onClick={openForm}>
                    Inscribir mi dupla
                  </SweepButton>

                  <div className="inline-flex w-fit items-center rounded-full border border-cyan-300/20 bg-cyan-950/20 px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-cyan-100">
                    16 duplas máx.
                  </div>
                </div>

                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    show: {
                      opacity: 1, y: 0,
                      transition: {
                        staggerChildren: 0.12,
                      },
                    },
                  }}
                  className="mt-8 grid gap-3 sm:grid-cols-3"
                >
                  <InfoCard label="Formato" value="2vs2" />
                  <InfoCard label="Inscritos" value={`${inscritos}/${maxDuplas}`} />
                  <InfoCard
                    label="Estado"
                    value={loadingStatus ? 'Cargando' : closed ? 'Cerrado' : 'Abierto'}
                    highlight={!closed}
                  />
                </motion.div>

                <div className="mt-6 overflow-hidden rounded-3xl border border-cyan-300/15 bg-black/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <div className="border-b border-cyan-300/10 px-5 py-4">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500">
                          Duplas registradas
                        </p>

                        <p className="mt-1 text-4xl font-black text-white">
                          {inscritos}
                          <span className="ml-2 text-lg text-zinc-500">
                            / {maxDuplas}
                          </span>
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500">
                          Disponibles
                        </p>

                        <p className="text-2xl font-black text-cyan-300">
                          {cuposRestantes}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="h-3 overflow-hidden rounded-full border border-white/10 bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-cyan-300 shadow-[0_0_20px_rgba(56,189,248,0.65)]"
                      >
                        <motion.span
                          animate={{ x: ['-120%', '220%'] }}
                          transition={{
                            duration: 1.8,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                          className="absolute inset-y-0 left-0 w-1/3 skew-x-[-20deg] bg-white/35"
                        />
                      </motion.div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                        Ocupación
                      </span>

                      <span className="text-sm font-black text-cyan-300">
                        {Math.round(progress)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

            <div className="hidden h-[620px] w-px bg-gradient-to-b from-transparent via-cyan-300/35 to-transparent lg:block" />

            <motion.aside
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
              className="space-y-5"
            >
              <div className="rounded-[2rem] border border-cyan-300/15 bg-black/45 p-6 shadow-[0_0_65px_rgba(56,189,248,0.08)] backdrop-blur-md">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.28em] text-cyan-300">
                      Reglamento
                    </p>
                    <h2 className="mt-1 text-xl font-black uppercase tracking-[0.12em] text-white">
                      Inscripción
                    </h2>
                  </div>

                  <div className="rounded-full border border-cyan-300/20 bg-cyan-950/20 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-200">
                    Oficial
                  </div>
                </div>

                <div className="space-y-3">
                  <RuleItem text="Máximo 16 duplas." />
                  <RuleItem text="Un solo registro por WhatsApp." />
                  <RuleItem text="Cada MC solo puede pertenecer a una dupla." />
                  <RuleItem text="El WhatsApp será usado para contacto oficial." />
                </div>
              </div>

              <div className="rounded-[2rem] border border-cyan-300/15 bg-cyan-950/10 p-6 shadow-[0_0_65px_rgba(56,189,248,0.08)] backdrop-blur-md">
                <div className="mb-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.28em] text-cyan-300">
                    Proceso
                  </p>
                  <h2 className="mt-1 text-xl font-black uppercase tracking-[0.12em] text-white">
                    Cómo funciona
                  </h2>
                </div>

                <div className="space-y-3">
                  {[
                    'Inscribe tu dupla',
                    'La organización valida los datos',
                    'Reciben confirmación oficial por WhatsApp',
                    'Compiten en el formato 2vs2',
                  ].map((step, index) => (
                    <StepCard key={step} number={index + 1} text={step} />
                  ))}
                </div>
              </div>

              <SweepButton
                onClick={openForm}
                disabled={closed}
                className="hidden w-full py-5 text-sm lg:block"
              >
                Abrir formulario
              </SweepButton>
            </motion.aside>
          </div>
        </div>
      </section>

      {!closed && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-4 left-4 right-4 z-50 md:hidden"
        >
          <SweepButton onClick={openForm} className="w-full text-sm">
            Inscribir dupla
          </SweepButton>
        </motion.div>
      )}

      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeForm}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-black/80 px-4 pb-4 backdrop-blur-md sm:items-center sm:pb-0"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 30 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-cyan-300/20 bg-[#05090f] p-6 shadow-[0_0_90px_rgba(56,189,248,0.18)] sm:p-8"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-sky-600 to-cyan-400" />
              <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />
              <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-red-600/12 blur-3xl" />

              <button
                onClick={closeForm}
                disabled={sending}
                className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xl text-zinc-300 transition hover:bg-white/10 disabled:opacity-40"
              >
                ×
              </button>

              <div className="relative mb-6 flex items-center gap-4 pr-12">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-cyan-300/25 shadow-[0_0_24px_rgba(56,189,248,0.18)]">
                  <Image
                    src="/combate-logo.png"
                    alt="Combate Mortal"
                    fill
                    className="object-cover"
                  />
                </div>

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-300">
                    Formulario oficial
                  </p>
                  <h2 className="mt-1 text-2xl font-black uppercase tracking-tight text-zinc-100 sm:text-3xl">
                    Registrar dupla
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                    Cupo reservado por orden de llegada.
                  </p>
                </div>
              </div>

              <div className="relative">
                {closed ? (
                  <Alert type="error">
                    Las inscripciones no están disponibles en este momento.
                  </Alert>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Alias MC1"
                        name="alias_mc1"
                        value={form.alias_mc1}
                        onChange={handleChange}
                      />

                      <Input
                        label="Instagram MC1"
                        name="ig_mc1"
                        value={form.ig_mc1}
                        onChange={handleChange}
                        placeholder="@usuario"
                      />

                      <Input
                        label="Alias MC2"
                        name="alias_mc2"
                        value={form.alias_mc2}
                        onChange={handleChange}
                      />

                      <Input
                        label="Instagram MC2"
                        name="ig_mc2"
                        value={form.ig_mc2}
                        onChange={handleChange}
                        placeholder="@usuario"
                      />

                      <div className="sm:col-span-2">
                        <Input
                          label="WhatsApp de contacto"
                          name="whatsapp"
                          value={form.whatsapp}
                          onChange={handleChange}
                          placeholder="8090000000"
                          inputMode="tel"
                        />
                      </div>
                    </div>

                    {!validation.valid && validation.message && (
                      <p className="text-xs text-yellow-300">
                        {validation.message}
                      </p>
                    )}

                    {registeredTeam && (
                      <ConfirmationTicket
                        mc1={registeredTeam.mc1}
                        mc2={registeredTeam.mc2}
                      />
                    )}

                    {error && <Alert type="error">{error}</Alert>}

                    <SweepButton
                      type="submit"
                      disabled={!canSubmit}
                      className="w-full text-sm"
                    >
                      {sending ? 'Registrando...' : 'Inscribir dupla'}
                    </SweepButton>

                    <p className="text-center text-[11px] leading-relaxed text-zinc-500">
                      Al enviar este formulario confirmas que los datos son correctos
                      y que la dupla acepta ser contactada por la organización.
                    </p>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

function SweepButton({
  children,
  onClick,
  disabled,
  type = 'button',
  className = '',
}: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit'
  className?: string
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.96 }}
      className={`group relative overflow-hidden rounded-2xl border border-cyan-300/40 bg-gradient-to-r from-cyan-950 via-sky-700 to-cyan-400 px-6 py-4 text-xs font-black uppercase tracking-[0.25em] text-white shadow-[0_0_36px_rgba(56,189,248,0.32)] transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 ${className}`}
    >
      <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 skew-x-[-20deg] bg-white/25 opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
      <span className="relative z-10">{children}</span>
    </motion.button>
  )
}

function FloatingParticles() {
  const particles = [
    { left: '8%', delay: 0, duration: 9 },
    { left: '18%', delay: 1.4, duration: 11 },
    { left: '31%', delay: 0.8, duration: 10 },
    { left: '44%', delay: 2.1, duration: 12 },
    { left: '57%', delay: 1.1, duration: 9.5 },
    { left: '69%', delay: 2.8, duration: 11.5 },
    { left: '82%', delay: 0.5, duration: 10.5 },
    { left: '93%', delay: 1.9, duration: 12.5 },
  ]

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {particles.map((particle, index) => (
        <motion.span
          key={index}
          initial={{ y: '110vh', opacity: 0 }}
          animate={{
            y: '-10vh',
            opacity: [0, 0.25, 0.12, 0],
            x: [0, index % 2 === 0 ? 24 : -24, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-cyan-200/70 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
          style={{ left: particle.left }}
        />
      ))}
    </div>
  )
}

function ConfirmationTicket({ mc1, mc2 }: { mc1: string; mc2: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="overflow-hidden rounded-3xl border border-green-500/30 bg-green-500/10 shadow-[0_0_40px_rgba(34,197,94,0.12)]"
    >
      <div className="bg-gradient-to-r from-green-800 to-green-500 px-5 py-3">
        <p className="text-xs font-black uppercase tracking-[0.25em] text-white">
          Inscripción exitosa
        </p>
      </div>

      <div className="p-5">
        <p className="text-lg font-black text-white">
          {mc1} × {mc2}
        </p>

        <p className="mt-2 text-sm text-green-300">
          Tu dupla ha sido registrada correctamente.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-black/30 p-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Estado
            </p>
            <p className="font-black text-yellow-300">Pendiente</p>
          </div>

          <div className="rounded-2xl bg-black/30 p-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Cupo
            </p>
            <p className="font-black text-green-300">Reservado</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function InfoCard({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="rounded-3xl border border-cyan-300/15 bg-black/45 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-500">
        {label}
      </p>
      <p className={`mt-2 text-xl font-black ${highlight ? 'text-cyan-300' : 'text-white'}`}>
        {value}
      </p>
    </motion.div>
  )
}

function RuleItem({ text }: { text: string }) {
  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-cyan-300/10 bg-white/[0.03] p-3 transition hover:border-cyan-300/25 hover:bg-cyan-950/15">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-950/30 text-xs font-black text-cyan-200">
        ✓
      </span>
      <span className="text-sm text-zinc-300 group-hover:text-white">
        {text}
      </span>
    </div>
  )
}

function StepCard({ number, text }: { number: number; text: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-cyan-300/10 bg-black/35 p-4">
      <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-cyan-300 to-transparent" />

      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/35 bg-cyan-950/30 text-sm font-black text-cyan-200">
          {String(number).padStart(2, '0')}
        </div>

        <p className="text-sm text-zinc-300">
          {text}
        </p>
      </div>
    </div>
  )
}

function Input({
  label,
  name,
  value,
  onChange,
  placeholder,
  inputMode,
}: {
  label: string
  name: keyof FormData
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-zinc-400">
        {label}
      </span>
      <input
        required
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        inputMode={inputMode}
        className="w-full rounded-2xl border border-cyan-300/15 bg-black/45 px-4 py-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-cyan-300"
      />
    </label>
  )
}

function Alert({
  type,
  children,
}: {
  type: 'success' | 'error'
  children: React.ReactNode
}) {
  const styles =
    type === 'success'
      ? 'border-green-500/30 bg-green-500/10 text-green-300'
      : 'border-red-500/30 bg-red-500/10 text-red-300'

  return (
    <p className={`rounded-2xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </p>
  )
}

function validateForm(form: FormData) {
  const aliasMc1 = form.alias_mc1.trim().toLowerCase()
  const aliasMc2 = form.alias_mc2.trim().toLowerCase()
  const igMc1 = normalizeInstagram(form.ig_mc1)
  const igMc2 = normalizeInstagram(form.ig_mc2)
  const whatsapp = cleanWhatsapp(form.whatsapp)

  if (
    !form.alias_mc1.trim() ||
    !form.alias_mc2.trim() ||
    !form.ig_mc1.trim() ||
    !form.ig_mc2.trim() ||
    !form.whatsapp.trim()
  ) {
    return {
      valid: false,
      message: 'Completa todos los campos para continuar.',
    }
  }

  if (aliasMc1 === aliasMc2) {
    return {
      valid: false,
      message: 'Los dos MCs no pueden tener el mismo alias.',
    }
  }

  if (!isValidInstagram(igMc1) || !isValidInstagram(igMc2)) {
    return {
      valid: false,
      message: 'Verifica los Instagram. Usa un formato como @usuario.',
    }
  }

  if (!/^\d{10,15}$/.test(whatsapp)) {
    return {
      valid: false,
      message: 'El WhatsApp debe tener entre 10 y 15 dígitos.',
    }
  }

  return {
    valid: true,
    message: '',
  }
}

function normalizeInstagram(value: string) {
  let ig = value.trim().toLowerCase().replace(/\s+/g, '')

  ig = ig.replace(/^https?:\/\/(www\.)?instagram\.com\//, '')
  ig = ig.replace(/^instagram\.com\//, '')
  ig = ig.replace(/\?.*$/, '')
  ig = ig.replace(/\/$/, '')

  if (ig && !ig.startsWith('@')) {
    ig = `@${ig}`
  }

  return ig
}

function isValidInstagram(value: string) {
  return /^@[a-z0-9._]{1,30}$/.test(value)
}

function cleanWhatsapp(value: string) {
  return value.replace(/\D/g, '').trim()
}