import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Copy, Download, Facebook, Linkedin } from 'lucide-react';
import { BrandXIcon } from '@/shared/components/icons';
import request from '@/core/services/request';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { useTranslation } from '@/shared/components/dashboard/useTranslation';
import { buildShareText, buildShareUrls, fallbackReferralLink } from './shareLinks';

interface ShareSectionProps {
  roomTitle: string;
  cpEarned: number;
  logoSrc?: string;
}

interface ReferralStats {
  link?: string;
}

const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 630;
const ACCENT = '#06B66F';

const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
};

const drawAchievement = (
  canvas: HTMLCanvasElement,
  roomTitle: string,
  cpEarned: number,
  logo?: HTMLImageElement,
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 0, 16, CANVAS_HEIGHT);

  const logoBox = { x: 72, y: 64, size: 128 };
  if (logo && logo.complete && logo.naturalWidth > 0) {
    const scale = Math.min(logoBox.size / logo.naturalWidth, logoBox.size / logo.naturalHeight);
    const w = logo.naturalWidth * scale;
    const h = logo.naturalHeight * scale;
    ctx.drawImage(logo, logoBox.x + (logoBox.size - w) / 2, logoBox.y + (logoBox.size - h) / 2, w, h);
  } else {
    ctx.fillStyle = ACCENT;
    ctx.fillRect(logoBox.x, logoBox.y, logoBox.size, logoBox.size);
    ctx.fillStyle = '#000000';
    ctx.font = '700 72px Ubuntu, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('Q', logoBox.x + 44, logoBox.y + logoBox.size / 2 + 4);
  }

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ACCENT;
  ctx.font = '700 40px Ubuntu, sans-serif';
  ctx.fillText('QYVORA', logoBox.x + logoBox.size + 28, logoBox.y + 78);

  let titleSize = 72;
  let titleLines: string[] = [];
  do {
    ctx.font = `700 ${titleSize}px Ubuntu, sans-serif`;
    titleLines = wrapText(ctx, roomTitle, CANVAS_WIDTH - 144);
    if (titleLines.length > 3) titleSize -= 8;
  } while (titleLines.length > 3 && titleSize > 40);

  ctx.fillStyle = '#FFFFFF';
  let titleY = 320;
  for (const line of titleLines) {
    ctx.fillText(line, 72, titleY);
    titleY += titleSize + 12;
  }

  ctx.fillStyle = ACCENT;
  ctx.font = '700 52px Ubuntu, sans-serif';
  ctx.fillText(`+${cpEarned} CP`, 72, titleY + 36);

  ctx.fillStyle = '#9CA3AF';
  ctx.font = '400 30px Ubuntu, sans-serif';
  ctx.fillText('qyvora.org', 72, CANVAS_HEIGHT - 48);
};

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'achievement';

const fontsSettled = (): Promise<unknown> => {
  const withFonts = document as unknown as { fonts?: { ready?: Promise<unknown> } };
  return withFonts.fonts?.ready ?? Promise.resolve();
};

const ShareSection: React.FC<ShareSectionProps> = ({ roomTitle, cpEarned, logoSrc }) => {
  const { t } = useTranslation();
  const { copied, copy } = useCopyToClipboard();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [link, setLink] = useState<string>(() => fallbackReferralLink());

  useEffect(() => {
    let cancelled = false;
    request
      .get<ReferralStats>('/student/referral')
      .then((res) => {
        const referralLink = String(res.data.link || '');
        if (!cancelled && referralLink) setLink(referralLink);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    const render = (logo?: HTMLImageElement) => {
      if (!cancelled) drawAchievement(canvas, roomTitle, cpEarned, logo);
    };

    render();

    const logoReady = logoSrc
      ? new Promise<HTMLImageElement | undefined>((resolve) => {
          const logo = new Image();
          logo.onload = () => resolve(logo);
          logo.onerror = () => resolve(undefined);
          logo.src = logoSrc;
        })
      : Promise.resolve(undefined);

    Promise.all([fontsSettled(), logoReady])
      .then(([, logo]) => render(logo))
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [roomTitle, cpEarned, logoSrc]);

  const shareText = buildShareText(roomTitle, cpEarned);
  const urls = buildShareUrls(shareText, link);

  const openShare = useCallback(
    (url: string) => window.open(url, '_blank', 'noopener,noreferrer'),
    [],
  );

  const downloadImage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = `qyvora-${slugify(roomTitle)}.png`;
      anchor.click();
      URL.revokeObjectURL(objectUrl);
    }, 'image/png');
  }, [roomTitle]);

  const platforms = [
    { id: 'x', label: t('share.twitter'), icon: <BrandXIcon className="h-5 w-5" />, url: urls.twitter, hover: 'hover:bg-accent hover:text-on-accent hover:border-accent' },
    { id: 'linkedin', label: t('share.linkedin'), icon: <Linkedin className="h-5 w-5" />, url: urls.linkedin, hover: 'hover:bg-accent hover:text-on-accent hover:border-accent' },
    { id: 'facebook', label: t('share.facebook'), icon: <Facebook className="h-5 w-5" />, url: urls.facebook, hover: 'hover:bg-accent hover:text-on-accent hover:border-accent' },
  ];

  return (
    <div className="mt-6 space-y-4 text-left">
      <div>
        <p className="text-sm font-bold text-text-primary">{t('share.title')}</p>
        <p className="mt-1 text-xs text-text-secondary">{t('share.description')}</p>
      </div>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={t('share.imageAlt', { room: roomTitle })}
        className="w-full rounded-md border border-border-subtle"
      />

      <div className="grid grid-cols-3 gap-2">
        {platforms.map((platform) => (
          <button
            key={platform.id}
            type="button"
            onClick={() => openShare(platform.url)}
            aria-label={platform.label}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-md border border-border-subtle px-2 py-2 text-[11px] font-medium text-text-primary transition-colors ${platform.hover}`}
          >
            {platform.icon}
            <span className="leading-tight">{platform.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => void copy(link)}
          aria-label={copied ? t('share.copied') : t('share.copyLink')}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-border-subtle px-3 text-xs font-bold text-text-primary transition-colors hover:bg-bg-elevated"
        >
          {copied ? <CheckCircle2 className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
          <span role="status" aria-live="polite">{copied ? t('share.copied') : t('share.copyLink')}</span>
        </button>
        <button
          type="button"
          onClick={downloadImage}
          aria-label={t('share.download')}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-border-subtle px-3 text-xs font-bold text-text-primary transition-colors hover:bg-bg-elevated"
        >
          <Download className="h-4 w-4" />
          <span>{t('share.download')}</span>
        </button>
      </div>
    </div>
  );
};

export default ShareSection;
