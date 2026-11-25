/**
 * UTILS BARREL EXPORT
 */

export { blockRegistry, assertBlockRegistered } from './blockRegistry';
export type { BlockRendererProps, BlockRenderContext } from './blockRegistry';

export {
  adaptLabStep,
  parseMarkdownToBlocks,
  validateLearningUnit,
} from './contentAdapter';
export type { LegacyWalkthroughStep } from './contentAdapter';

export {
  chunkMarkdown,
  markdownToBlocks,
  splitProse,
  plainMarkdown,
  MAX_PROSE_PER_CARD,
} from './markdownChunker';
export type { MarkdownToBlocksOptions } from './markdownChunker';

export { adaptApiBlock, adaptApiBlocks } from './apiBlockAdapter';
export type { ApiLearningBlock } from './apiBlockAdapter';

export { shortDescription } from './shortDescription';
