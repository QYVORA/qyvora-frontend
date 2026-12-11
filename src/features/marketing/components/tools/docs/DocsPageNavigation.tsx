import React from 'react';
import { BookOpen, Library } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '@/shared/components/ui/Button';
import Select from '@/shared/components/ui/Select';
import {
  TOOLS,
  TOOL_DOMAIN_LABELS,
  TOOL_DOMAIN_ORDER,
  type ToolEntry,
} from '@/features/marketing/data/tools/registry';
import { PUBLIC_ROUTES } from '@/shared/config/routes';

interface DocsPageNavigationProps {
  tool: ToolEntry;
}

/** Contextual navigation shared by each tool reference page. */
const DocsPageNavigation: React.FC<DocsPageNavigationProps> = ({ tool }) => {
  const navigate = useNavigate();

  return (
    <nav aria-label="Documentation library" className="mb-8 border-b border-border-subtle pb-5">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="w-full sm:max-w-md">
          <label htmlFor="docs-tool-select" className="mb-2 block text-sm font-medium text-text-secondary">
            Choose a tool guide
          </label>
          <Select
            id="docs-tool-select"
            aria-label="Choose a tool guide"
            value={tool.path}
            onChange={(event) => navigate(event.target.value)}
            options={[]}
            leading={<Library className="h-4 w-4" aria-hidden="true" />}
            className="min-h-[48px] rounded-md"
          >
            {TOOL_DOMAIN_ORDER.map((domain) => (
              <optgroup key={domain} label={TOOL_DOMAIN_LABELS[domain]}>
                {TOOLS.filter((entry) => entry.domain === domain).map((entry) => (
                  <option key={entry.slug} value={entry.path}>
                    {entry.displayName}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </div>

        <Button
          to={PUBLIC_ROUTES.docs}
          variant="secondary"
          icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
          className="min-h-[48px] w-full sm:w-auto"
        >
          All documentation
        </Button>
      </div>

    </nav>
  );
};

export default DocsPageNavigation;
