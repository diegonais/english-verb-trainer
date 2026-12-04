import { useEffect, useRef, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { SecondaryButton } from '../../components/ui/Button'

export function PwaStatus({ visible }: { visible: boolean }) {
  const registration = useRef<ServiceWorkerRegistration | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registered) {
      registration.current = registered
    },
    onRegisterError() {
      setFailed(true)
    },
  })

  useEffect(() => {
    const check = () => {
      if (navigator.onLine)
        void registration.current?.update().catch(() => {
          /* Keep the cached version when the update server is unreachable. */
        })
    }
    const interval = window.setInterval(check, 60 * 60 * 1000)
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  if (!visible || (!failed && !offlineReady && !needRefresh)) return null
  return (
    <aside
      aria-label="Estado de la aplicación"
      className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-md border border-rule bg-sheet px-5 py-4"
    >
      <p role="status" className="text-sm text-ink-soft">
        {needRefresh
          ? 'Hay una versión nueva. Actualiza antes de empezar otra sesión.'
          : failed
            ? 'No se pudo preparar el uso sin conexión. Vuelve a abrir la aplicación con internet para intentarlo de nuevo.'
            : 'La aplicación está lista para practicar sin conexión.'}
      </p>
      <div className="flex flex-wrap gap-2">
        {needRefresh && (
          <SecondaryButton
            icon="refresh"
            className="border-ink"
            onClick={() => {
              void updateServiceWorker(true).catch(() => setFailed(true))
            }}
          >
            Actualizar ahora
          </SecondaryButton>
        )}
        <SecondaryButton
          icon={needRefresh ? undefined : 'check'}
          onClick={() => {
            setNeedRefresh(false)
            setOfflineReady(false)
            setFailed(false)
          }}
        >
          {needRefresh ? 'Más tarde' : 'Entendido'}
        </SecondaryButton>
      </div>
    </aside>
  )
}
