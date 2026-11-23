import React from 'react';
import { AlertTriangle, Download, LockKeyhole, ShieldCheck, Terminal } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import PageHeader from '@/shared/components/ui/PageHeader';
import Button from '@/shared/components/ui/Button';
import Badge from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';

const downloadUrl =
  import.meta.env.VITE_QYVORA_AI_BETA_DOWNLOAD_URL || '/downloads/qyvora-ai-linux-amd64';

const buildChecksum = 'd6cdd9d567112e388394a5d528566cfbc130e1611c917c48bbb7c34926b8fc7d';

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

const QyvoraAiBetaPage: React.FC = () => (
  <div className="w-full bg-canvas">
    <SEO
      noindex
      title="QYVORA AI Internal Beta | QYVORA"
      description="Internal test build of the single-binary QYVORA AI assistant with embedded QYVORA frameworks. Not a public release."
    />
    <PublicContainer className="pb-20 pt-24 md:pb-24 md:pt-28 lg:pt-32">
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
      />

      <Card className="mt-8 flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-warning/30 bg-warning/10 text-warning">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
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
              Download the test binary
            </h2>
            <p className="type-body-sm mt-2 max-w-xl text-text-secondary">
              The binary bundles 14 QYVORA framework executables and extracts them to a local
              cache on first use. No separate framework install is required for this test build.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button
              href={downloadUrl}
              download="qyvora-ai-linux-amd64"
              icon={<Download className="h-4 w-4" aria-hidden="true" />}
              size="lg"
            >
              Download qyvora-ai
            </Button>
            <span className="type-meta text-text-muted">Linux · amd64 · static</span>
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
              <dt className="text-text-muted">SHA-256</dt>
              <dd className="break-all font-mono text-xs text-text-primary">{buildChecksum}</dd>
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
            <code>{`chmod +x qyvora-ai-linux-amd64
./qyvora-ai-linux-amd64 version
./qyvora-ai-linux-amd64 tui --session beta-check`}</code>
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
          <LockKeyhole className="h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
        </Card>
      </section>
    </PublicContainer>
  </div>
);

export default QyvoraAiBetaPage;
