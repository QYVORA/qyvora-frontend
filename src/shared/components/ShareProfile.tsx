import { useState, useCallback } from 'react';
import { Share2, X, Linkedin, MessageCircle, Mail } from 'lucide-react';
import { BrandXIcon, IconCheck } from '@/shared/components/icons';
import { Dialog, DialogContent } from '@/shared/components/ui/Dialog';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { publicProfilePath } from '@/shared/config/publicProfile';

const ShareProfile = ({ handle }: { handle: string }) => {
  const [open, setOpen] = useState(false);
  const { copied, copy } = useCopyToClipboard();

  const profileUrl = `${window.location.origin}${publicProfilePath(handle)}`;
  const shareText = `Check out ${handle}'s cybersecurity operator profile on QYVORA`;

  const platforms = [
    {
      id: 'x',
      name: "X",
      icon: <BrandXIcon className="w-5 h-5" />,
      color: 'hover:bg-black hover:text-white border-black/20',
      getUrl: (url: string, text: string) =>
        `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    },
    {
      id: 'linkedin',
      name: "LinkedIn",
      icon: <Linkedin className="w-5 h-5" />,
      color: 'hover:bg-[#0A66C2] hover:text-white border-[#0A66C2]/20',
      getUrl: (url: string, text: string) =>
        `https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
    {
      id: 'whatsapp',
      name: "WhatsApp",
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'hover:bg-[#25D366] hover:text-black border-[#25D366]/20',
      getUrl: (url: string, text: string) =>
        `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
    },
    {
      id: 'email',
      name: "Email",
      icon: <Mail className="w-5 h-5" />,
      color: 'hover:bg-accent hover:text-on-accent border-accent/20',
      getUrl: (url: string, text: string) =>
        `mailto:?subject=${encodeURIComponent("QYVORA Profile")}&body=${encodeURIComponent(text + '\n' + url)}`,
    },
    {
      id: 'copy',
      name: "Copy Link",
      icon: <Share2 className="w-5 h-5" />,
      color: 'hover:bg-accent hover:text-on-accent border-accent/20',
      getUrl: () => '',
    },
  ];

  const handleShare = async (id: string) => {
    if (id === 'copy') {
      await copy(profileUrl);
      return;
    }

    const platform = platforms.find((p) => p.id === id);
    if (!platform) return;

    const url = platform.getUrl(profileUrl, shareText);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
    }
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        aria-label="Share profile"
      >
        <Share2 className="w-3.5 h-3.5" />
        {"Share profile"}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={"Share Profile"} maxWidth="max-w-md">
          <div className="space-y-5" onKeyDown={handleKeyDown}>
            <div className="p-4 rounded-xl bg-accent/5 border border-accent/10">
              <p className="text-xs text-text-secondary leading-relaxed">
                {shareText}
              </p>
              <p className="text-xs text-text-muted font-mono mt-2 truncate">
                {profileUrl}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-widest text-text-muted">
                {"Choose Platform"}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {platforms.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      handleShare(p.id);
                      if (p.id !== 'copy') setOpen(false);
                    }}
                    aria-label={p.id === 'copy' && copied ? 'Copied' : p.name}
                    className={`flex min-h-[48px] items-center gap-3 rounded-md border border-border px-4 py-3 text-xs font-bold text-text-primary transition-[background-color,color,border-color] ${p.color}`}
                  >
                    {p.id === 'copy' && copied ? <IconCheck size={20} className="text-accent" /> : p.icon}
                    {p.id === 'copy' ? (
                      <span role="status" aria-live="polite">{copied ? 'Copied!' : p.name}</span>
                    ) : p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ShareProfile;
