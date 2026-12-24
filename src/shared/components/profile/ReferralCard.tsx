import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Copy, Loader2, Trophy, UserPlus } from 'lucide-react';
import request from '@/core/services/request';
import Avatar from '@/shared/components/ui/Avatar';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { useTranslation } from '@/shared/components/dashboard/useTranslation';

interface ReferralStats {
  code?: string;
  link?: string;
  invited?: number;
  cpEarned?: number;
  rewardPerFriend?: number;
}

interface LeaderboardEntry {
  handle?: string;
  name?: string;
  avatarUrl?: string;
  invited?: number;
}

const TOP_REFERRERS = 5;

const ReferralCard: React.FC = () => {
  const { t } = useTranslation();
  const { copied, copy } = useCopyToClipboard();

  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [topReferrers, setTopReferrers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [statsRes, boardRes] = await Promise.all([
        request.get<ReferralStats>('/student/referral'),
        request.get<{ items?: LeaderboardEntry[] }>(`/public/referral-leaderboard?limit=${TOP_REFERRERS}`),
      ]);
      setStats(statsRes.data);
      setTopReferrers(boardRes.data.items ?? []);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const link = String(stats?.link || '');
  const rewardPerFriend = Number(stats?.rewardPerFriend || 0);

  if (loading) {
    return (
      <Card className="p-4 sm:p-5 md:p-6">
        <div className="flex items-center justify-center py-8" role="status">
          <Loader2 className="w-5 h-5 animate-spin text-accent" aria-hidden="true" />
          <span className="sr-only">{t('profile.referral.loading')}</span>
        </div>
      </Card>
    );
  }

  if (!stats || !link) {
    return (
      <Card className="p-4 sm:p-5 md:p-6">
        <SectionHeader title={t('profile.referral.title')} />
        <p className="type-body-sm text-text-secondary" role="alert">
          {t('profile.referral.failed')}
        </p>
        <div className="mt-4">
          <Button variant="secondary" onClick={() => void load()} className="w-full sm:w-auto">
            {t('dashboard.sync.retry')}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 sm:p-5 md:p-6">
      <SectionHeader title={t('profile.referral.title')} />
      <p className="type-body-sm mb-4 text-text-secondary">
        {t('profile.referral.description', { cp: rewardPerFriend })}
      </p>

      <div className="flex items-center gap-2 rounded-md border border-border-subtle bg-canvas p-2 pl-3">
        <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-text-secondary" title={link}>
          {link}
        </span>
        <button
          type="button"
          onClick={() => void copy(link)}
          aria-label={copied ? t('profile.referral.copied') : t('profile.referral.copyLink')}
          className="flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-accent transition-colors hover:bg-accent/10 active:scale-95"
        >
          {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span className="hidden sm:inline">{copied ? t('profile.referral.copied') : t('profile.referral.copyLink')}</span>
          <span role="status" aria-live="polite" className="sr-only">{copied ? t('profile.referral.copied') : ''}</span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-md border border-border-subtle p-3">
          <div className="flex items-center gap-1.5 text-text-muted">
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-[12px] font-medium">{t('profile.referral.invited')}</span>
          </div>
          <div className="mt-1 text-xl font-bold tabular-nums text-text-primary">{Number(stats.invited || 0)}</div>
        </div>
        <div className="rounded-md border border-border-subtle p-3">
          <div className="flex items-center gap-1.5 text-text-muted">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-[12px] font-medium">{t('profile.referral.earned')}</span>
          </div>
          <div className="mt-1 text-xl font-bold tabular-nums text-accent">{Number(stats.cpEarned || 0)}</div>
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-[13px] font-medium text-text-muted">{t('profile.referral.topTitle')}</p>
        {topReferrers.length === 0 ? (
          <p className="text-[13px] text-text-muted">{t('profile.referral.emptyLeaderboard')}</p>
        ) : (
          <ol className="space-y-2">
            {topReferrers.map((entry, index) => (
              <li
                key={entry.handle || index}
                className="flex items-center gap-3 rounded-md border border-border-subtle px-3 py-2"
              >
                <span className="w-4 shrink-0 text-center text-[12px] font-bold tabular-nums text-text-muted">
                  {index + 1}
                </span>
                <Avatar name={entry.name || entry.handle || '?'} src={entry.avatarUrl || null} size={32} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-text-primary">
                  {entry.handle ? `@${entry.handle}` : entry.name}
                </span>
                <span className="shrink-0 text-[13px] tabular-nums text-text-secondary">
                  {t('profile.referral.invitedCount', { count: Number(entry.invited || 0) })}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Card>
  );
};

export default ReferralCard;
