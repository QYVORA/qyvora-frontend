import React from 'react';
import { Dialog, DialogContent } from '@/shared/components/ui/Dialog';
import { CONNECTION_MEDIA } from './devices';

interface ConnectionMediumModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (mediumId: string, mediumLabel: string) => void;
  compatibleMedia?: string[];
}

const ConnectionMediumModal: React.FC<ConnectionMediumModalProps> = ({
  open,
  onOpenChange,
  onSelect,
  compatibleMedia,
}) => {
  const filteredGroups = compatibleMedia
    ? CONNECTION_MEDIA.map(group => ({
        ...group,
        items: (group.items).filter(item => compatibleMedia.includes(item.id)),
      })).filter(group => (group.items).length > 0)
    : CONNECTION_MEDIA;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Connection Medium"
        description={compatibleMedia ? 'Compatible options only' : 'Choose the link type'}
        maxWidth="max-w-md"
        className="z-nested-dialog-content"
        aria-label="Select connection medium"
        headerClassName="py-3"
        titleClassName="text-xs font-bold uppercase tracking-normal text-accent"
        bodyClassName="space-y-4 p-4 sm:p-5 pt-2 sm:p-8 sm:pt-2"
      >
        {filteredGroups.length === 0 ? (
          <div className="text-center py-6">
            <div className="text-xs text-text-muted">No compatible media for these interfaces</div>
          </div>
        ) : (
          filteredGroups.map((group) => (
            <div key={group.category}>
              <div className="text-xs font-bold uppercase tracking-normal text-text-muted mb-2">
                {group.category}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(group.items).map((medium) => (
                  <button
                    key={medium.id}
                    onClick={() => {
                      onSelect(medium.id, medium.label);
                      onOpenChange(false);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-md border border-border-subtle text-left transition-[background-color,border-color,transform] duration-[var(--dur-base)] ease-[var(--ease-smooth)] hover:bg-accent-dim/50 hover:border-accent/20 active:scale-[0.98] group"
                  >
                    <medium.icon size={14} className="text-text-muted group-hover:text-accent transition-colors" />
                    <span className="text-xs font-bold text-text-muted group-hover:text-text-primary transition-colors">
                      {medium.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ConnectionMediumModal;
