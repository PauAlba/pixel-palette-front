import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

// El servidor gratuito se duerme tras un rato sin visitas y tarda ~30-60 s en despertar.
// Si /health no responde rápido, avisamos para que nadie piense que el sitio está roto.
export function ServerWakeNotice() {
  const [state, setState] = useState<"ok" | "waking" | "error">("ok");

  useEffect(() => {
    let done = false;
    const controller = new AbortController();
    const slowTimer = setTimeout(() => { if (!done) setState("waking"); }, 2500);
    const giveUp = setTimeout(() => controller.abort(), 120_000);

    fetch(`${API_BASE_URL}/health`, { signal: controller.signal })
      .then(() => { done = true; setState("ok"); })
      .catch(() => { done = true; setState("error"); })
      .finally(() => { clearTimeout(slowTimer); clearTimeout(giveUp); });

    return () => { done = true; clearTimeout(slowTimer); clearTimeout(giveUp); controller.abort(); };
  }, []);

  if (state === "ok") return null;

  return (
    <div role="status" data-testid="server-wake-notice" className="bg-[#fff59d] text-[#2a0a3a] border-b-2 border-foreground text-xs text-center px-3 py-2">
      {state === "waking" ? (
        <>
          ♡ <b>el servidor se está encendiendo</b> ♡ si no carga nada, espera ~30–60 segundos y se arregla solito.
          <span className="opacity-70"> (server waking up — free hosting, it can take a minute)</span>
        </>
      ) : (
        <>
          no pude conectar con el servidor ☹ recarga la página en un momento.
          <span className="opacity-70"> (couldn't reach the server — try again shortly)</span>
        </>
      )}
    </div>
  );
}
