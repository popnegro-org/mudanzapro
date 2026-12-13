import { useState } from 'react';
import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';

export default function ServiceUnavailablePage() {
  const [retrying, setRetrying] = useState(false);

  const retryConnection = () => {
    if (retrying) return;
    setRetrying(true);
    window.setTimeout(() => window.location.reload(), 900);
  };

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#FAF9F5] px-5 py-12 text-[#12383A]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-40 h-96 w-96 rounded-full bg-[#07BE8A]/10 blur-[110px]" />
        <div className="absolute -bottom-48 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#06434A]/[0.07] blur-[130px]" />
        <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(6,67,74,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(6,67,74,.035)_1px,transparent_1px)] [background-size:44px_44px]" />
      </div>
      <section className="relative z-10 w-full max-w-2xl text-center">
        <div className="mx-auto mb-8 grid h-16 w-16 place-items-center rounded-2xl border border-[#06434A]/10 bg-white text-[#009966] shadow-[0_12px_35px_rgba(6,67,74,.08)]">
          <WifiOff size={28} strokeWidth={1.7} aria-hidden="true" />
        </div>
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#07BE8A]/25 bg-[#07BE8A]/[0.08] px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[.16em] text-[#06434A]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#009966]" aria-hidden="true" />
          Servicio temporalmente no disponible
        </div>
        <p className="mb-3 font-mono text-sm font-semibold tracking-[0.24em] text-[#06434A]/45">ERROR 503</p>
        <h1 className="mx-auto max-w-xl text-balance text-4xl font-black leading-[1.08] tracking-[-.04em] text-[#06434A] sm:text-5xl">
          Estamos teniendo problemas de conexión.
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-pretty text-base leading-7 text-[#5F6B73] sm:text-lg">
          El servicio no puede responder en este momento. Estamos trabajando para restablecerlo lo antes posible.
        </p>
        <div className="mx-auto mt-9 flex max-w-md items-start gap-3 rounded-2xl border border-[#DFE8E4] bg-white p-5 text-left shadow-[0_12px_35px_rgba(6,67,74,.05)]">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#07BE8A]/10 text-[#009966]">
            <AlertTriangle size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-[#06434A]">No se perdió tu información.</p>
            <p className="mt-1 text-sm leading-6 text-[#5F6B73]">
              Esperá unos instantes e intentá nuevamente. Si estabas completando un formulario, verificá los datos antes de volver a enviarlo.
            </p>
          </div>
        </div>
        <button type="button" onClick={retryConnection} disabled={retrying} className="mt-8 inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-2.5 rounded-xl bg-[#06434A] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#05373D] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#07BE8A] disabled:cursor-wait disabled:opacity-80">
          <RefreshCw size={16} className={retrying ? 'animate-spin' : ''} aria-hidden="true" />
          {retrying ? 'Verificando conexión…' : 'Reintentar conexión'}
        </button>
        <div className="mt-10 flex items-center justify-center gap-2 text-xs font-medium text-[#5F6B73]/75">
          <span className="font-mono">MP-503</span><span aria-hidden="true">·</span><span>MudanzaPro</span>
        </div>
      </section>
    </main>
  );
}
