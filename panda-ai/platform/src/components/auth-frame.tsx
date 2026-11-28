import Image from 'next/image';
import type { ReactNode } from 'react';
import mascote from '../../public/brand/panda-mascote.webp';
import { BrandLogo } from './shell/brand-logo';

/** Moldura das telas públicas: painel de marca escuro (cor original da logomarca) + conteúdo. */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-brand-ink lg:block">
        <div className="relative flex h-full flex-col justify-between p-12">
          <BrandLogo className="w-[260px]" priority />
          <Image src={mascote} alt="Mascote Panda Social" className="mx-auto h-auto w-[78%] max-w-[520px] [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_88%,transparent),linear-gradient(to_bottom,transparent,#000_6%,#000_90%,transparent)]" sizes="(min-width:1024px) 40vw, 0px" priority />
          <p className="max-w-sm text-sm text-white/55">Plataforma privada da agência. Clientes, produção, calendário e inteligência criativa em um só lugar.</p>
        </div>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[380px]">
          <div className="mb-8 lg:hidden"><BrandLogo className="w-[200px] rounded-xl" /></div>
          {children}
        </div>
      </section>
    </div>
  );
}
