import { describe, expect, it } from 'vitest';
import {
  QYVORA_AI_BETA_COPY,
  QYVORA_AI_BETA_DOWNLOAD_ENV_KEY,
  QYVORA_AI_BETA_EMBEDDED_FRAMEWORKS_COPY,
  QYVORA_AI_BETA_LABEL,
  QYVORA_AI_BETA_PRERENDER,
  QYVORA_AI_BETA_RELATED_PRODUCTS,
  resolveQyvoraAiBetaDownloadUrls,
} from './qyvoraAiBetaData';

const forbiddenCommercialTerms =
  /\b(?:pric(?:e|ing)|plans|buy|subscribe|subscriptions?|checkout|enterprise|paid)\b|\bplan\b(?![-a-z])/i;

const serialise = (value: unknown): string => JSON.stringify(value);

describe('QYVORA AI beta data', () => {
  it('uses one fixed BETA label for status copy', () => {
    expect(QYVORA_AI_BETA_LABEL).toBe('BETA');
    expect(QYVORA_AI_BETA_COPY.badges.status).toBe(QYVORA_AI_BETA_LABEL);
    expect(QYVORA_AI_BETA_COPY.notice.label).toBe(QYVORA_AI_BETA_LABEL);
    expect(serialise(QYVORA_AI_BETA_PRERENDER)).toContain(QYVORA_AI_BETA_LABEL);
  });

  it('keeps the embedded framework count phrase in details and prerender copy', () => {
    expect(QYVORA_AI_BETA_EMBEDDED_FRAMEWORKS_COPY).toBe(
      '14 embedded QYVORA framework binaries',
    );
    expect(QYVORA_AI_BETA_COPY.details.embeddedFrameworksValue).toBe(
      QYVORA_AI_BETA_EMBEDDED_FRAMEWORKS_COPY,
    );
    expect(serialise(QYVORA_AI_BETA_PRERENDER)).toContain(
      QYVORA_AI_BETA_EMBEDDED_FRAMEWORKS_COPY,
    );
  });

  it('never presents commercial offers', () => {
    expect(serialise(QYVORA_AI_BETA_COPY)).not.toMatch(forbiddenCommercialTerms);
    expect(serialise(QYVORA_AI_BETA_PRERENDER)).not.toMatch(forbiddenCommercialTerms);
  });

  it('keeps related framework cards BETA-only', () => {
    expect(QYVORA_AI_BETA_RELATED_PRODUCTS.length).toBeGreaterThan(0);
    expect(
      QYVORA_AI_BETA_RELATED_PRODUCTS.every((product) => product.status === QYVORA_AI_BETA_LABEL),
    ).toBe(true);
    expect(
      QYVORA_AI_BETA_RELATED_PRODUCTS.some((product) => product.slug === 'anansi'),
    ).toBe(false);
  });

  it('derives every download URL from the configured binary URL', () => {
    expect(QYVORA_AI_BETA_DOWNLOAD_ENV_KEY).toBe('VITE_QYVORA_AI_BETA_DOWNLOAD_URL');

    const urls = resolveQyvoraAiBetaDownloadUrls(
      'https://example.test/releases/v0.3.0-beta.2/qyvora-ai-linux-amd64',
    );

    expect(urls.binaryUrl).toBe(
      'https://example.test/releases/v0.3.0-beta.2/qyvora-ai-linux-amd64',
    );
    expect(urls.archiveUrl).toBe(
      'https://example.test/releases/v0.3.0-beta.2/qyvora-ai_0.3.0_linux_amd64.tar.gz',
    );
    expect(urls.checksumUrl).toBe(
      'https://example.test/releases/v0.3.0-beta.2/qyvora-ai_0.3.0_checksums.txt',
    );
    expect(urls.installScriptUrl).toBe(
      'https://example.test/releases/v0.3.0-beta.2/install-qyvora-ai.sh',
    );
  });
});
