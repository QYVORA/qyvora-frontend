/**
 * NODE SHAPE
 * ==========
 *
 * Renders the silhouette for a node type. Shapes are drawn as a filled glyph
 * with a token-colored outline so the same node reads correctly in light and
 * dark themes.
 */

import React, { memo } from 'react';
import { withOpacity } from '../theme/tokens';
import type { NodeShapeKind } from './shapes';

export interface NodeShapeProps {
  kind: NodeShapeKind;
  color: string;
  size?: number;
}

const strokeProps = {
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export const NodeShape = memo<NodeShapeProps>(({ kind, color, size = 30 }) => {
  const fill = withOpacity(color, 0.14);
  const detail = withOpacity(color, 0.7);
  const common = {
    stroke: color,
    fill,
    ...strokeProps,
  };
  const line = {
    stroke: detail,
    fill: 'none',
    ...strokeProps,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      className="diagram-node-shape"
    >
      {kind === 'file' && (
        <>
          <path {...common} d="M14 6h13l9 9v27a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
          <path {...line} d="M27 6v9h9M18 25h16M18 31h16M18 37h11" />
        </>
      )}
      {kind === 'folder' && (
        <>
          <path {...common} d="M6 14a3 3 0 0 1 3-3h9l4 5h20a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V14Z" />
          <path {...line} d="M6 20h40" />
        </>
      )}
      {kind === 'database' && (
        <>
          <ellipse {...common} cx="24" cy="12" rx="16" ry="6" />
          <path {...common} d="M8 12v24c0 3.3 7.2 6 16 6s16-2.7 16-6V12" />
          <path {...line} d="M8 24c0 3.3 7.2 6 16 6s16-2.7 16-6" />
        </>
      )}
      {kind === 'server' && (
        <>
          <rect {...common} x="10" y="6" width="28" height="36" rx="3" />
          <path {...line} d="M10 16h28M10 26h28" />
          <circle cx="16" cy="11" r="1.5" fill={color} />
          <circle cx="16" cy="21" r="1.5" fill={color} />
          <circle cx="16" cy="33" r="1.5" fill={color} />
          <path {...line} d="M23 33h9" />
        </>
      )}
      {kind === 'router' && (
        <>
          <circle {...common} cx="24" cy="24" r="15" />
          <path {...line} d="M13 20h22l-4-4M35 28H13l4 4" />
          <path {...line} d="M24 6V9M24 39v3" />
        </>
      )}
      {kind === 'switch' && (
        <>
          <rect {...common} x="5" y="16" width="38" height="16" rx="3" />
          <circle cx="13" cy="24" r="2" fill={color} />
          <circle cx="21" cy="24" r="2" fill={color} />
          <circle cx="29" cy="24" r="2" fill={color} />
          <circle cx="37" cy="24" r="2" fill={color} />
          <path {...line} d="M12 11h8M28 11h8" />
        </>
      )}
      {kind === 'access-point' && (
        <>
          <path {...common} d="M12 32a12 12 0 0 1 24 0Z" />
          <path {...line} d="M8 36h32M15 24a9 9 0 0 1 18 0M20 18a13 13 0 0 1 8 0" />
          <circle cx="24" cy="29" r="1.5" fill={color} />
        </>
      )}
      {kind === 'firewall' && (
        <>
          <rect {...common} x="6" y="10" width="36" height="28" rx="2" />
          <path {...line} d="M6 19h36M6 28h36M16 10v9M32 10v9M16 28v10M32 28v10" />
        </>
      )}
      {kind === 'cloud' && (
        <>
          <path {...common} d="M14 34a8 8 0 0 1-1-16 10 10 0 0 1 19-4 8 8 0 0 1 6 20H14Z" />
          <path {...line} d="M17 27h14" />
        </>
      )}
      {kind === 'browser' && (
        <>
          <rect {...common} x="6" y="8" width="36" height="32" rx="3" />
          <path {...line} d="M6 16h36" />
          <circle cx="12" cy="12" r="1.5" fill={color} />
          <circle cx="17" cy="12" r="1.5" fill={color} />
          <path {...line} d="M12 23h24M12 29h18M12 35h20" />
        </>
      )}
      {kind === 'terminal' && (
        <>
          <rect {...common} x="6" y="10" width="36" height="28" rx="3" />
          <path {...line} d="M13 20l6 4-6 4M26 28h9" />
        </>
      )}
      {kind === 'process' && (
        <>
          <path {...common} d="M24 6l16 9v18l-16 9-16-9V15l16-9Z" />
          <path {...line} d="M24 15v18M16 20l16 8M32 20l-16 8" />
        </>
      )}
      {kind === 'key' && (
        <>
          <circle {...common} cx="16" cy="24" r="7" />
          <path {...common} d="M23 24h18v6M33 30v5M39 30v4" />
          <circle cx="16" cy="24" r="2" fill={color} />
        </>
      )}
      {kind === 'lock' && (
        <>
          <rect {...common} x="11" y="22" width="26" height="18" rx="3" />
          <path {...line} d="M18 22v-5a6 6 0 0 1 12 0v5" />
          <circle cx="24" cy="30" r="2.5" fill={color} />
          <path {...line} d="M24 33v4" />
        </>
      )}
      {kind === 'unlock' && (
        <>
          <rect {...common} x="11" y="22" width="26" height="18" rx="3" />
          <path {...line} d="M18 22v-5a6 6 0 0 1 11-3" />
          <circle cx="24" cy="30" r="2.5" fill={color} />
          <path {...line} d="M24 33v4" />
        </>
      )}
      {kind === 'certificate' && (
        <>
          <rect {...common} x="8" y="6" width="32" height="30" rx="2" />
          <path {...line} d="M14 14h20M14 20h20M14 26h12" />
          <circle {...common} cx="31" cy="33" r="6" />
          <path {...line} d="M28 38l-2 6 5-2 5 2-2-6" />
        </>
      )}
      {kind === 'user' && (
        <>
          <circle {...common} cx="24" cy="15" r="7" />
          <path {...common} d="M9 41a15 15 0 0 1 30 0H9Z" />
        </>
      )}
      {kind === 'attacker' && (
        <>
          <path {...common} d="M24 7c-8 0-12 6-12 14v6L9 41h30l-3-14v-6c0-8-4-14-12-14Z" />
          <path {...line} d="M18 20h4M26 20h4M20 27c2 1 6 1 8 0" />
        </>
      )}
      {kind === 'target' && (
        <>
          <circle {...common} cx="24" cy="24" r="15" />
          <circle {...line} cx="24" cy="24" r="9" />
          <circle cx="24" cy="24" r="3" fill={color} />
        </>
      )}
      {kind === 'warning' && (
        <>
          <path {...common} d="M24 6 44 41H4L24 6Z" />
          <path {...line} d="M24 18v10" />
          <circle cx="24" cy="34" r="1.75" fill={color} />
        </>
      )}
      {kind === 'shield' && (
        <>
          <path {...common} d="M24 6l16 6v12c0 10-7 16-16 20-9-4-16-10-16-20V12l16-6Z" />
          <path {...line} d="M17 24l5 5 10-10" />
        </>
      )}
      {kind === 'queue' && (
        <>
          <rect {...common} x="8" y="11" width="32" height="6" rx="3" />
          <rect {...common} x="8" y="21" width="32" height="6" rx="3" />
          <rect {...common} x="8" y="31" width="32" height="6" rx="3" />
        </>
      )}
      {kind === 'storage' && (
        <>
          <path {...common} d="M9 12h30l-3 27a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3L9 12Z" />
          <ellipse {...line} cx="24" cy="12" rx="15" ry="5" />
          <path {...line} d="M12 27h24" />
        </>
      )}
      {kind === 'monitor' && (
        <>
          <rect {...common} x="5" y="8" width="38" height="26" rx="2" />
          <path {...line} d="M24 34v6M15 42h18" />
          <path {...line} d="M12 15h24M12 21h17" />
        </>
      )}
      {kind === 'laptop' && (
        <>
          <rect {...common} x="10" y="7" width="28" height="23" rx="2" />
          <path {...common} d="M5 34h38l-4 7H9l-4-7Z" />
          <path {...line} d="M20 37h8" />
        </>
      )}
      {kind === 'mobile' && (
        <>
          <rect {...common} x="14" y="5" width="20" height="38" rx="4" />
          <path {...line} d="M21 9h6M21 38h6" />
          <circle cx="24" cy="34" r="1.5" fill={color} />
        </>
      )}
      {kind === 'component' && (
        <>
          <rect {...common} x="8" y="8" width="32" height="32" rx="6" />
          <rect {...line} x="17" y="17" width="14" height="14" rx="2" />
          <path {...line} d="M8 17H4M8 31H4M40 17h4M40 31h4M17 8V4M31 8V4M17 40v4M31 40v4" />
        </>
      )}
      {kind === 'container' && (
        <>
          <path {...common} d="M24 5 42 15v18L24 43 6 33V15L24 5Z" />
          <path {...line} d="M6 15l18 10 18-10M24 25v18" />
        </>
      )}
      {kind === 'note' && (
        <>
          <path {...common} d="M10 7h21l9 9v25H10V7Z" />
          <path {...line} d="M31 7v9h9M16 22h18M16 28h18M16 34h12" />
        </>
      )}
      {kind === 'fallback' && (
        <>
          <rect {...common} x="8" y="8" width="32" height="32" rx="7" />
          <path {...line} d="M19 19a5 5 0 1 1 7 4.6c-1.3.6-2 1.7-2 3.1V28" />
          <circle cx="24" cy="34" r="1.75" fill={color} />
        </>
      )}
    </svg>
  );
});

NodeShape.displayName = 'NodeShape';

export default NodeShape;
