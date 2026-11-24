import React, { useEffect, useState } from 'react';
import { Apple, Check, Download, FileArchive, ShieldCheck, Terminal, TriangleAlert } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import PageHeader from '@/shared/components/ui/PageHeader';
import Button from '@/shared/components/ui/Button';
import Badge from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import CodeBlock from '@/shared/components/CodeBlock';
import { Dialog, DialogContent } from '@/shared/components/ui/Dialog';

const configuredBinaryUrl = String(
  import.meta.env.VITE_QYVORA_AI_BETA_DOWNLOAD_URL || '',
).trim();

const downloadBase = configuredBinaryUrl
  ? configuredBinaryUrl.replace(/\/$/, '').replace(/\/[^/]+$/, '')
  : 'https://github.com/QYVORA/qyvora-ai-releases/releases/download/v0.3.0-beta.1';
const binaryUrl = `${downloadBase}/qyvora-ai-linux-amd64`;
const archiveUrl = `${downloadBase}/qyvora-ai_0.3.0_linux_amd64.tar.gz`;
const checksumUrl = `${downloadBase}/qyvora-ai_0.3.0_checksums.txt`;
const installScriptUrl = `${downloadBase}/install-qyvora-ai.sh`;

const buildChecksum = 'e0fc08cd7ea9822194538f9ebb767f0fc9a0eece210328775a47b3fe19637f54';
const archiveChecksum = 'c0276010ea9cc6880cff9c1b835945d4fcb73871f39be57c0bb4cc9356e71c02';

const frameworks = [
  'aksum',
  'amanirenas',
  'amina',
  'anansi',
  'imhotep',
  'jabari',
  'kush',
  'mansa',
  'nzinga',
  'sekhmet',
  'shaka',
  'sundiata',
  'timbuktu',
  'toha3ee',
];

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
  const verifyCommand = `curl -fsSL ${binaryUrl} -o qyvora-ai-linux-amd64\ncurl -fsSL ${checksumUrl} -o qyvora-ai_0.3.0_checksums.txt\ngrep "  qyvora-ai-linux-amd64$" qyvora-ai_0.3.0_checksums.txt | sha256sum -c -`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Install QYVORA AI beta" maxWidth="max-w-lg">
        <div className="space-y-5">
          <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/5 px-4 py-3">
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-text-secondary">
              Internal beta only. The guided installer verifies SHA-256 before placing the binary
              in <span className="font-mono text-text-primary">~/.local/bin</span>.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-widest text-text-muted">
              Operating system
            </p>
            <div className="grid grid-cols-3 gap-2">
              {platforms.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  disabled={!item.enabled}
                  onClick={() => setPlatform(item.key)}
                  title={item.enabled ? undefined : 'Not available in this beta'}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-black uppercase tracking-widest transition-colors ${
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
              <div className="flex items-center justify-between rounded-xl border border-border bg-accent/5 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  <p className="text-xs text-text-secondary">Linux amd64 beta build available</p>
                </div>
                <span className="ml-3 shrink-0 font-mono text-xs font-bold text-accent">0.3.0</span>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-black uppercase tracking-widest text-text-muted">
                  Binary assets
                </p>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-bg px-4 py-3">
                  <span className="min-w-0 truncate font-mono text-xs text-text-secondary">
                    qyvora-ai-linux-amd64
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerDownload(binaryUrl, 'qyvora-ai-linux-amd64')}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-accent/40 px-3 py-2 text-xs font-black uppercase tracking-widest text-accent transition-colors hover:bg-accent/10"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Binary
                  </button>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-bg px-4 py-3">
                  <span className="min-w-0 truncate font-mono text-xs text-text-secondary">
                    qyvora-ai_0.3.0_linux_amd64.tar.gz
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerDownload(archiveUrl, 'qyvora-ai_0.3.0_linux_amd64.tar.gz')}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-accent/40 px-3 py-2 text-xs font-black uppercase tracking-widest text-accent transition-colors hover:bg-accent/10"
                  >
                    <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                    Archive
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-black uppercase tracking-widest text-text-muted">
                  Or install from the terminal
                </p>
                <CodeBlock code={installCommand} lang="sh" copyable />
              </div>

              <div className="space-y-3">
                <p className="text-xs font-black uppercase tracking-widest text-text-muted">
                  Verify manually
                </p>
                <CodeBlock code={verifyCommand} lang="sh" copyable />
              </div>
            </>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-border/50 bg-bg-alt px-4 py-3">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-text-secondary">
                This operating system is not part of the internal beta yet. Select Linux to download
                the available amd64 build.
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
      <SEO
        noindex
        title="QYVORA AI Internal Beta | QYVORA"
        description="Internal test build of the single-binary QYVORA AI assistant with embedded QYVORA frameworks. Not a public release."
      />
      <PublicContainer className="pb-20 pt-24 md:pb-24 md:pt-28 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr] lg:items-center">
          <PageHeader
            kicker="QYVORA · Internal beta"
            title="QYVORA AI test build"
            description="A single Linux binary with the QYVORA frameworks embedded for internal validation of planning, triage, suggestions, and the terminal chat experience."
            metadata={
              <>
                <Badge variant="warning" pill>
                  Not a public release
                </Badge>
                <Badge variant="accent" pill>
                  Linux amd64
                </Badge>
                <span className="type-meta text-text-muted">Build 0.3.0</span>
              </>
            }
            actions={
              <>
                <Button
                  onClick={() => setInstallOpen(true)}
                  icon={<Download className="h-4 w-4" aria-hidden="true" />}
                  size="lg"
                >
                  Choose install method
                </Button>
                <Button
                  href={binaryUrl}
                  download="qyvora-ai-linux-amd64"
                  variant="secondary"
                  size="lg"
                >
                  Direct binary
                </Button>
              </>
            }
          />

          <Card className="dot-grid relative flex min-h-[280px] items-center justify-center overflow-hidden p-8">
            <span className="absolute left-4 top-4">
              <Badge variant="accent" pill>
                QYVORA AI
              </Badge>
            </span>
            <picture>
              <source srcSet="/images/qyvora-ai-main-logo.webp" type="image/webp" />
              <img
                src="/images/qyvora-ai-main-logo.png"
                alt="QYVORA AI logo"
                width={260}
                height={260}
                className="h-auto w-full max-w-[260px] object-contain drop-shadow-[0_0_28px_rgba(6,182,111,0.18)]"
              />
            </picture>
          </Card>
        </div>

        <Card className="mt-8 flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-warning/30 bg-warning/10 text-warning">
              <TriangleAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="type-label uppercase tracking-[0.12em] text-accent">
                Internal testing only
              </p>
              <p className="type-body-sm mt-1 max-w-2xl text-text-secondary">
                Use this build only on systems and targets you are authorised to assess. This page
                is not linked from public navigation and no public release has been published.
              </p>
            </div>
          </div>
          <span className="type-meta shrink-0 text-text-muted">Direct-link beta</span>
        </Card>

        <section aria-labelledby="beta-download-title" className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card className="flex h-full flex-col justify-between gap-8 p-6 md:p-8">
            <div>
              <h2
                id="beta-download-title"
                className="type-h3 font-black uppercase tracking-tight text-text-primary"
              >
                Multiple download methods
              </h2>
              <p className="type-body-sm mt-2 max-w-xl text-text-secondary">
                Choose the same guided install experience used for the 14 QYVORA frameworks, or grab
                the raw binary and archive directly. Every method points at the same signed-off beta
                build.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setInstallOpen(true)}
                className="rounded-xl border border-accent/40 bg-accent/10 p-4 text-left transition-colors hover:bg-accent/15"
              >
                <Download className="h-5 w-5 text-accent" aria-hidden="true" />
                <p className="mt-3 text-sm font-black uppercase tracking-tight text-text-primary">
                  Guided installer
                </p>
                <p className="type-meta mt-1 text-text-muted">OS-aware, checksum verified</p>
              </button>
              <Button
                href={binaryUrl}
                download="qyvora-ai-linux-amd64"
                variant="secondary"
                className="h-full items-start justify-start p-4 text-left"
              >
                <span>
                  <Terminal className="h-5 w-5 text-accent" aria-hidden="true" />
                  <span className="mt-3 block text-sm font-black uppercase tracking-tight text-text-primary">
                    Raw binary
                  </span>
                  <span className="type-meta mt-1 block text-text-muted">Linux amd64 static</span>
                </span>
              </Button>
              <Button
                href={archiveUrl}
                download="qyvora-ai_0.3.0_linux_amd64.tar.gz"
                variant="secondary"
                className="h-full items-start justify-start p-4 text-left"
              >
                <span>
                  <FileArchive className="h-5 w-5 text-accent" aria-hidden="true" />
                  <span className="mt-3 block text-sm font-black uppercase tracking-tight text-text-primary">
                    Archive
                  </span>
                  <span className="type-meta mt-1 block text-text-muted">Binary plus checksum</span>
                </span>
              </Button>
            </div>
          </Card>

          <Card className="flex h-full flex-col gap-4 p-6 md:p-8">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="type-h3 font-black uppercase tracking-tight text-text-primary">
                Build details
              </h2>
            </div>
            <dl className="grid gap-3 type-body-sm">
              <div>
                <dt className="text-text-muted">Version</dt>
                <dd className="font-mono text-text-primary">0.3.0</dd>
              </div>
              <div>
                <dt className="text-text-muted">Execution mode</dt>
                <dd className="text-text-primary">Recon-only until explicitly approved</dd>
              </div>
              <div>
                <dt className="text-text-muted">Embedded frameworks</dt>
                <dd className="font-mono text-text-primary">{frameworks.length}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Binary SHA-256</dt>
                <dd className="break-all font-mono text-xs text-text-primary">{buildChecksum}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Archive SHA-256</dt>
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
              className="type-h3 font-black uppercase tracking-tight text-text-primary"
            >
              Quick start
            </h2>
          </div>
          <Card className="overflow-hidden">
            <pre className="overflow-x-auto bg-code-bg p-5 font-mono text-sm leading-7 text-text-primary md:p-6">
              <code>{`qyvora-ai version
qyvora-ai tui --session beta-check
qyvora-ai assess --target example.com --plan-only`}</code>
            </pre>
          </Card>
        </section>

        <section aria-labelledby="beta-bundle-title" className="mt-12">
          <div className="mb-4">
            <h2
              id="beta-bundle-title"
              className="type-h3 font-black uppercase tracking-tight text-text-primary"
            >
              Embedded framework bundle
            </h2>
            <p className="type-body-sm mt-1 text-text-muted">
              Bundled framework binaries are verified and unpacked into the user cache on first run.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {frameworks.map((framework) => (
              <Badge key={framework} variant="default" className="font-mono">
                {framework}
              </Badge>
            ))}
          </div>
        </section>

        <section aria-labelledby="beta-feedback-title" className="mt-12">
          <Card className="flex flex-col gap-3 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <h2
                id="beta-feedback-title"
                className="type-h3 font-black uppercase tracking-tight text-text-primary"
              >
                Test focus
              </h2>
              <p className="type-body-sm mt-1 max-w-2xl text-text-secondary">
                Validate theme consistency, first-run extraction, canonical command planning,
                approval gates, triage, and session recovery. Report findings through the internal
                test channel.
              </p>
            </div>
            <ShieldCheck className="h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
          </Card>
        </section>
      </PublicContainer>
      <InstallDialog open={installOpen} onOpenChange={setInstallOpen} />
    </div>
  );
};

export default QyvoraAiBetaPage;
