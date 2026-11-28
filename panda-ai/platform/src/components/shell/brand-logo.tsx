import Image from 'next/image';
import logo from '../../../public/brand/panda-social-logo.png';

/**
 * Logomarca oficial Panda Social, sem alteração de arquivo, proporção ou cor.
 * O PNG (867×355) é opaco com fundo #05070D e margem ampla; aqui ele é apenas enquadrado
 * (recorte de visualização da margem vazia, centrado na marca) sobre a mesma cor de fundo.
 */
export function BrandLogo({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <div className={className} style={{ position: 'relative', overflow: 'hidden', aspectRatio: '520 / 172', background: '#05070d' }}>
      <Image
        src={logo}
        alt="Panda Social"
        priority={priority}
        sizes="420px"
        style={{ position: 'absolute', width: '166.73%', maxWidth: 'none', height: 'auto', left: '-20.38%', top: '-52.33%' }}
      />
    </div>
  );
}
