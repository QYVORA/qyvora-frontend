import React, { useEffect, useState } from 'react';
import { Apple, Check, Download, FileArchive, ShieldCheck, Terminal, TriangleAlert } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import PageHeader from '@/shared/components/ui/PageHeader';
import Button from '@/shared/components/ui/Button';
import Badge from '@/shared/components/ui/Badge';
import ReadinessBadge from '@/shared/components/ui/ReadinessBadge';
import { Card } from '@/shared/components/ui/Card';
import CodeBlock from '@/shared/components/CodeBlock';
import { Dialog, DialogContent } from '@/shared/components/ui/Dialog';
import { PUBLIC_ROUTES } from '@/shared/config/routes';
import {
  QYVORA_AI_BETA_CHECKSUMS,
  QYVORA_AI_BETA_COPY,
  QYVORA_AI_BETA_LABEL,
  QYVORA_AI_BETA_RELATED_PRODUCTS,
  QYVORA_AI_BETA_SEO,
  QYVORA_AI_BETA_VERSION,
  resolveQyvoraAiBetaDownloadUrls,
} from '@/features/marketing/content/qyvoraAiBetaData';

const configuredBinaryUrl = String(
  import.meta.env.VITE_QYVORA_AI_BETA_DOWNLOAD_URL || '',
).trim();

const { binaryUrl, archiveUrl, checksumUrl, installScriptUrl } =
  resolveQyvoraAiBetaDownloadUrls(configuredBinaryUrl);

const buildChecksum = QYVORA_AI_BETA_CHECKSUMS.binary;
const archiveChecksum = QYVORA_AI_BETA_CHECKSUMS.archive;
const embeddedFrameworkProducts = QYVORA_AI_BETA_RELATED_PRODUCTS;

type PlatformKey = 'linux' | 'darwin' | 'windows';

const platforms: Array<{
  key: PlatformKey;
  label: string;
  enabled: boolean;
  icon: React.ReactNode;
}> = [
  { key: 'linux', label: 'Linux', enabled: true, icon: <Terminal className="h-3.5 w-3.5" /> },
  { key: 'darwin', label: 'macOS', enabled: false, icon: <Apple className="h-3.5 w-3.5" /> },
  { key: 'windows', label: 'Windows', enabled: false, icon: <Terminal className="h-3.5 w-3.5" /> },
];

function triggerDownload(url: string, filename: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

interface InstallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const InstallDialog: React.FC<InstallDialogProps> = ({ open, onOpenChange }) => {
  const [platform, setPlatform] = useState<PlatformKey>('linux');

  useEffect(() => {
    if (open) setPlatform('linux');
  }, [open]);

  const installCommand = `curl -fsSL ${installScriptUrl} | bash`;
  const verifyCommand = `curl -fsSL ${binaryUrl} -o qyvora-ai-linux-amd64\ncurl -fsSL ${checksumUrl} -o qyvora-ai_${QYVORA_AI_BETA_VERSION}_checksums.txt\ngrep "  qyvora-ai-linux-amd64$" qyvora-ai_${QYVORA_AI_BETA_VERSION}_checksums.txt | sha256sum -c -`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={QYVORA_AI_BETA_COPY.dialog.title} maxWidth="max-w-lg">
        <div className="space-y-5">
          <div className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/5 px-4 py-3">
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-text-secondary">
              {QYVORA_AI_BETA_COPY.dialog.notice[0]}
              <span className="font-mono text-text-primary">
                {QYVORA_AI_BETA_COPY.dialog.notice[1]}
              </span>
              {QYVORA_AI_BETA_COPY.dialog.notice[2]}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-normal text-text-muted">
              Operating system
            </p>
            <div className="grid grid-cols-3 gap-2">
              {platforms.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  disabled={!item.enabled}
                  onClick={() => setPlatform(item.key)}
                  title={item.enabled ? undefined : QYVORA_AI_BETA_COPY.dialog.unavailable}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-2.5 text-xs font-bold uppercase tracking-normal transition-colors ${
                    platform === item.key
                      ? 'border-accent/50 bg-accent/10 text-accent'
                      : item.enabled
                        ? 'border-border/50 text-text-muted hover:border-accent/40 hover:text-accent'
                        : 'cursor-not-allowed border-border/15 text-text-muted/40'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {platform === 'linux' ? (
            <>
              <div className="flex items-center justify-between rounded-md border border-border bg-accent/5 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  <p className="text-xs text-text-secondary">
                    {QYVORA_AI_BETA_COPY.dialog.binaryAvailable}
                  </p>
                </div>
                <span className="ml-3 shrink-0 font-mono text-xs font-bold text-accent">
                  {QYVORA_AI_BETA_VERSION}
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-normal text-text-muted">
                  Binary assets
                </p>
                <div className="flex items-center justify-between gap-3 rounded-md border border-border/50 bg-bg px-4 py-3">
                  <span className="min-w-0 truncate font-mono text-xs text-text-secondary">
                    qyvora-ai-linux-amd64
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerDownload(binaryUrl, 'qyvora-ai-linux-amd64')}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-accent/40 px-3 py-2 text-xs font-bold uppercase tracking-normal text-accent transition-colors hover:bg-accent/10"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Binary
                  </button>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-md border border-border/50 bg-bg px-4 py-3">
                  <span className="min-w-0 truncate font-mono text-xs text-text-secondary">
                    qyvora-ai_{QYVORA_AI_BETA_VERSION}_linux_amd64.tar.gz
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(archiveUrl, `qyvora-ai_${QYVORA_AI_BETA_VERSION}_linux_amd64.tar.gz`)
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-accent/40 px-3 py-2 text-xs font-bold uppercase tracking-normal text-accent transition-colors hover:bg-accent/10"
                  >
                    <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                    Archive
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-normal text-text-muted">
                  Or install from the terminal
                </p>
                <CodeBlock code={installCommand} lang="sh" copyable />
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-normal text-text-muted">
                  Verify manually
                </p>
                <CodeBlock code={verifyCommand} lang="sh" copyable />
              </div>
            </>
          ) : (
            <div className="flex items-start gap-2 rounded-md border border-border/50 bg-bg-alt px-4 py-3">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-text-secondary">
                {QYVORA_AI_BETA_COPY.dialog.unavailable}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const QyvoraAiBetaPage: React.FC = () => {
  const [installOpen, setInstallOpen] = useState(false);

  return (
    <div className="w-full bg-canvas">
      <SEO title={QYVORA_AI_BETA_SEO.title} description={QYVORA_AI_BETA_SEO.description} />
      <PublicContainer className="pb-20 pt-24 md:pb-24 md:pt-28 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr] lg:items-center">
          <PageHeader
            kicker={QYVORA_AI_BETA_COPY.kicker}
            title={QYVORA_AI_BETA_COPY.title}
            description={QYVORA_AI_BETA_COPY.description}
            metadata={
              <>
                <Badge
                  variant="warning"
                  pill
                  className="text-[10px] font-bold uppercase tracking-[0.08em]"
                >
                  {QYVORA_AI_BETA_LABEL}
                </Badge>
                <Badge variant="accent" pill>
                  {QYVORA_AI_BETA_COPY.badges.platform}
                </Badge>
                <span className="type-meta text-text-muted">
                  {QYVORA_AI_BETA_COPY.badges.build}
                </span>
              </>
            }
            actions={
              <>
                <Button
                  onClick={() => setInstallOpen(true)}
                  icon={<Download className="h-4 w-4" aria-hidden="true" />}
                  size="lg"
                >
                  {QYVORA_AI_BETA_COPY.actions.install}
                </Button>
                <Button
                  href={binaryUrl}
                  download="qyvora-ai-linux-amd64"
                  variant="secondary"
                  size="lg"
                >
                  {QYVORA_AI_BETA_COPY.actions.binary}
                </Button>
              </>
            }
          />

          <div className="flex min-h-[240px] items-center justify-center p-6">
            <picture>
              <source srcSet="/images/qyvora-ai-main-logo.webp" type="image/webp" />
              <img
                src="/images/qyvora-ai-main-logo.png"
                alt="QYVORA AI logo"
                width={320}
                height={320}
                className="h-auto w-full max-w-[320px] object-contain"
              />
            </picture>
          </div>
        </div>

        <Card className="mt-8 flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-warning/30 bg-warning/10 text-warning">
              <TriangleAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="type-label uppercase tracking-[0.12em] text-accent">
                {QYVORA_AI_BETA_COPY.notice.kicker}
              </p>
              <p className="type-body-sm mt-1 max-w-2xl text-text-secondary">
                {QYVORA_AI_BETA_COPY.notice.body}
              </p>
            </div>
          </div>
          <span className="type-meta shrink-0 text-text-muted">
            {QYVORA_AI_BETA_COPY.notice.label}
          </span>
        </Card>

        <section aria-labelledby="beta-download-title" className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card className="flex h-full flex-col justify-between gap-8 p-6 md:p-8">
            <div>
              <h2
                id="beta-download-title"
                className="type-h3 font-bold tracking-tight text-text-primary"
              >
                {QYVORA_AI_BETA_COPY.downloads.title}
              </h2>
              <p className="type-body-sm mt-2 max-w-xl text-text-secondary">
                {QYVORA_AI_BETA_COPY.downloads.description}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setInstallOpen(true)}
                className="rounded-md border border-accent/40 bg-accent/10 p-4 text-left transition-colors hover:bg-accent/15"
              >
                <Download className="h-5 w-5 text-accent" aria-hidden="true" />
                <p className="mt-3 text-sm font-bold tracking-tight text-text-primary">
                  {QYVORA_AI_BETA_COPY.downloads.guided.title}
                </p>
                <p className="type-meta mt-1 text-text-muted">
                  {QYVORA_AI_BETA_COPY.downloads.guided.meta}
                </p>
              </button>
              <Button
                href={binaryUrl}
                download="qyvora-ai-linux-amd64"
                variant="secondary"
                className="h-full items-start justify-start p-4 text-left"
              >
                <span>
                  <Terminal className="h-5 w-5 text-accent" aria-hidden="true" />
                  <span className="mt-3 block text-sm font-bold tracking-tight text-text-primary">
                    {QYVORA_AI_BETA_COPY.downloads.binary.title}
                  </span>
                  <span className="type-meta mt-1 block text-text-muted">
                    {QYVORA_AI_BETA_COPY.downloads.binary.meta}
                  </span>
                </span>
              </Button>
              <Button
                href={archiveUrl}
                download={`qyvora-ai_${QYVORA_AI_BETA_VERSION}_linux_amd64.tar.gz`}
                variant="secondary"
                className="h-full items-start justify-start p-4 text-left"
              >
                <span>
                  <FileArchive className="h-5 w-5 text-accent" aria-hidden="true" />
                  <span className="mt-3 block text-sm font-bold tracking-tight text-text-primary">
                    {QYVORA_AI_BETA_COPY.downloads.archive.title}
                  </span>
                  <span className="type-meta mt-1 block text-text-muted">
                    {QYVORA_AI_BETA_COPY.downloads.archive.meta}
                  </span>
                </span>
              </Button>
            </div>
          </Card>

          <Card className="flex h-full flex-col gap-4 p-6 md:p-8">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="type-h3 font-bold tracking-tight text-text-primary">
                {QYVORA_AI_BETA_COPY.details.title}
              </h2>
            </div>
            <dl className="grid gap-3 type-body-sm">
              <div>
                <dt className="text-text-muted">{QYVORA_AI_BETA_COPY.details.version}</dt>
                <dd className="font-mono text-text-primary">{QYVORA_AI_BETA_VERSION}</dd>
              </div>
              <div>
                <dt className="text-text-muted">{QYVORA_AI_BETA_COPY.details.executionMode}</dt>
                <dd className="text-text-primary">{QYVORA_AI_BETA_COPY.details.executionValue}</dd>
              </div>
              <div>
                <dt className="text-text-muted">
                  {QYVORA_AI_BETA_COPY.details.embeddedFrameworks}
                </dt>
                <dd className="font-mono text-text-primary">
                  {QYVORA_AI_BETA_COPY.details.embeddedFrameworksValue}
                </dd>
              </div>
              <div>
                <dt className="text-text-muted">{QYVORA_AI_BETA_COPY.details.source}</dt>
                <dd className="break-all font-mono text-xs text-text-primary">{binaryUrl}</dd>
              </div>
              <div>
                <dt className="text-text-muted">{QYVORA_AI_BETA_COPY.details.binaryChecksum}</dt>
                <dd className="break-all font-mono text-xs text-text-primary">{buildChecksum}</dd>
              </div>
              <div>
                <dt className="text-text-muted">{QYVORA_AI_BETA_COPY.details.archiveChecksum}</dt>
                <dd className="break-all font-mono text-xs text-text-primary">{archiveChecksum}</dd>
              </div>
            </dl>
          </Card>
        </section>

        <section aria-labelledby="beta-quickstart-title" className="mt-12">
          <div className="mb-4 flex items-center gap-3">
            <Terminal className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2
              id="beta-quickstart-title"
              className="type-h3 font-bold tracking-tight text-text-primary"
            >
              {QYVORA_AI_BETA_COPY.quickStart.title}
            </h2>
          </div>
          <Card className="overflow-hidden">
            <pre className="overflow-x-auto bg-code-bg p-5 font-mono text-sm leading-7 text-text-primary md:p-6">
              <code>{QYVORA_AI_BETA_COPY.quickStart.commands}</code>
            </pre>
          </Card>
        </section>

        <section aria-labelledby="beta-bundle-title" className="mt-12">
          <div className="mb-4">
            <h2
              id="beta-bundle-title"
              className="type-h3 font-bold tracking-tight text-text-primary"
            >
              {QYVORA_AI_BETA_COPY.bundle.title}
            </h2>
            <p className="type-body-sm mt-1 text-text-muted">
              {QYVORA_AI_BETA_COPY.bundle.description}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {embeddedFrameworkProducts.map((product) => (
              <Card
                key={product.slug}
                to={product.route}
                interactive
                className="flex items-center justify-between gap-3 p-3"
              >
                <span className="min-w-0 truncate font-mono text-sm text-text-primary">
                  {product.name}
                </span>
                <ReadinessBadge status={product.status} className="shrink-0" />
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="beta-feedback-title" className="mt-12">
          <Card className="flex flex-col gap-3 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <h2
                id="beta-feedback-title"
                className="type-h3 font-bold tracking-tight text-text-primary"
              >
                {QYVORA_AI_BETA_COPY.feedback.title}
              </h2>
              <p className="type-body-sm mt-1 max-w-2xl text-text-secondary">
                {QYVORA_AI_BETA_COPY.feedback.description}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-accent" aria-hidden="true" />
              <Button to={PUBLIC_ROUTES.contact} variant="secondary">
                {QYVORA_AI_BETA_COPY.feedback.action}
              </Button>
            </div>
          </Card>
        </section>
      </PublicContainer>
      <InstallDialog open={installOpen} onOpenChange={setInstallOpen} />
    </div>
  );
};

export default QyvoraAiBetaPage;
