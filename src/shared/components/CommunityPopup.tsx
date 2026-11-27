import React, { useState, useEffect } from 'react';
import Button from '@/shared/components/ui/Button';
import InlineCard from '@/shared/components/ui/InlineCard';
import { QyvoraMark } from '@/shared/components/brand/QyvoraMark';
import BrandWhatsAppIcon from './icons/BrandWhatsAppIcon';
import { SITE_CONFIG } from '../../features/marketing/content/siteConfig';
import { useAuth } from '../../core/contexts/AuthContext';

const COMMUNITY_CLOSE_KEY = 'qyvora_community_dismissed';
const COMMUNITY_CLOSE_LEGACY = 'qyvora_community_popup_closed';
const COMMUNITY_JOINED_KEY = 'qyvora_community_joined';

const APPEAR_AFTER_MS = 45_000;
const APPEAR_AFTER_SCROLL_RATIO = 0.6;

const CommunityPopup: React.FC = () => {
  const { user } = useAuth();
  const [engaged, setEngaged] = useState(false);
  const [closed, setClosed] = useState(() => {
    try {
      return (
        localStorage.getItem(COMMUNITY_CLOSE_KEY) === '1' ||
        localStorage.getItem(COMMUNITY_CLOSE_LEGACY) === '1'
      );
    } catch {
      return false;
    }
  });
  const [joined, setJoined] = useState(() => {
    try {
      return Boolean(localStorage.getItem(COMMUNITY_JOINED_KEY));
    } catch {
      return false;
    }
  });

  const authed = Boolean(user);

  useEffect(() => {
    if (authed || closed || joined) return;

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= APPEAR_AFTER_SCROLL_RATIO) {
        setEngaged(true);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const timer = setTimeout(() => setEngaged(true), APPEAR_AFTER_MS);

    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timer);
    };
  }, [authed, closed, joined]);

  const handleClose = () => {
    setClosed(true);
    try {
      localStorage.setItem(COMMUNITY_CLOSE_KEY, '1');
    } catch {}
  };

  const handleJoin = () => {
    setJoined(true);
    try {
      localStorage.setItem(COMMUNITY_JOINED_KEY, '1');
    } catch {}
  };

  if (authed || closed || joined || !engaged) return null;

  const whatsappHref =
    SITE_CONFIG.social.find((s) => s.key === 'whatsapp')?.href ||
    'https://whatsapp.com/channel/0029Vb8Aw6L5EjxzLY6L2m1V';

  return (
    <div
      role="status"
      aria-live="polite"
      className="px-[var(--app-gutter,12px)] py-3"
      data-community-inline="true"
    >
      <InlineCard
        type="beta"
        label={
          <span className="inline-flex items-center gap-2">
            <QyvoraMark aria-label="Community" purpose="community" />
            <span>{"Live operations"}</span>
          </span>
        }
        title="Hacker community"
        description="Join the offensive security circle — missions, labs and operators, in real time."
        action={
          <>
            <Button
              href={whatsappHref}
              external
              icon={<BrandWhatsAppIcon className="h-4 w-4" />}
              onClick={handleJoin}
            >
              {"Join now"}
            </Button>
            <Button variant="secondary" onClick={handleClose}>
              {"Dismiss"}
            </Button>
          </>
        }
      />
    </div>
  );
};

export default CommunityPopup;
