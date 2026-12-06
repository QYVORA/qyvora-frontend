import { useState } from 'react';
import { Send, Megaphone, Users } from 'lucide-react';
import { IconWarning } from '@/shared/components/icons';
import request from '@/core/services/request';
import { useToast } from '@/core/contexts/ToastContext';
import { asRecord } from '@/shared/utils/safeData';
import { Button, Field, Input, Select, Textarea } from '@/shared/components/ui';
import { ConfirmDialog } from '@/shared/components/ui/Dialog';
import { useTranslation } from './useTranslation';

const BroadcastTab = () => {
  const { addToast } = useToast();
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetFilter, setTargetFilter] = useState<'all' | 'bootcamp_enrolled' | 'by_role'>('all');
  const [role, setRole] = useState('');
  const [sending, setSending] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) return;
    setSending(true);
    try {
      const payload: Record<string, unknown> = { title: title.trim(), message: message.trim(), targetFilter };
      if (targetFilter === 'by_role') payload.role = role;
      await request.post('/admin/announcements', payload);
      addToast(t('admin.broadcast.sent'), 'success');
      setTitle('');
      setMessage('');
      setTargetFilter('all');
      setRole('');
    } catch (error) {
      const errorRecord = asRecord(error);
      const responseRecord = asRecord(errorRecord.response);
      const dataRecord = asRecord(responseRecord.data);
      const apiMessage = dataRecord.error;
      addToast(
        typeof apiMessage === 'string' && apiMessage ? apiMessage : t('admin.broadcast.sendFailed'),
        'error',
      );
      throw error;
    } finally {
      setSending(false);
    }
  };

  const confirmDescription =
    targetFilter === 'all'
      ? t('admin.broadcast.confirmAll')
      : targetFilter === 'bootcamp_enrolled'
        ? t('admin.broadcast.confirmBootcamp')
        : t('admin.broadcast.confirmRole', { role: role || t('admin.broadcast.selectRole') });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border-subtle bg-surface p-[var(--app-card-pad)] md:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center">
            <Megaphone className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-text-primary">{t('admin.broadcast.title')}</h3>
            <p className="type-meta mt-1">{t('admin.broadcast.description')}</p>
          </div>
        </div>

        <Field label={t('admin.broadcast.formTitle')}>
          <Input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('admin.broadcast.formTitlePlaceholder')}
            maxLength={200}
          />
        </Field>

        <Field label={t('admin.broadcast.message')}>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('admin.broadcast.messagePlaceholder')}
            maxLength={5000}
            rows={6}
          />
        </Field>

        <Field label={t('admin.broadcast.audience')}>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {([
                { value: 'all', label: t('admin.broadcast.allUsers'), icon: Users },
                { value: 'bootcamp_enrolled', label: t('admin.broadcast.bootcampEnrolled'), icon: Users },
                { value: 'by_role', label: t('admin.broadcast.byRole'), icon: IconWarning },
              ] as const).map((opt) => {
                const Icon = opt.icon;
                return (
                  <Button
                    key={opt.value}
                    type="button"
                    size="sm"
                    variant={targetFilter === opt.value ? 'primary' : 'secondary'}
                    aria-pressed={targetFilter === opt.value}
                    onClick={() => setTargetFilter(opt.value)}
                    icon={<Icon size={14} />}
                  >
                    {opt.label}
                  </Button>
                );
              })}
            </div>
            {targetFilter === 'by_role' && (
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                aria-label={t('admin.broadcast.selectRole')}
                options={[
                  { value: '', label: t('admin.broadcast.selectRole') },
                  { value: 'student', label: t('admin.broadcast.student') },
                  { value: 'admin', label: t('admin.broadcast.admin') },
                ]}
              />
            )}
          </div>
        </Field>

        {title.trim() && (
          <div className="rounded-2xl border border-border-subtle bg-surface-raised p-4 space-y-2">
            <div className="type-label text-text-muted">{t('admin.broadcast.preview')}</div>
            <div className="rounded-md border border-accent/20 bg-accent-dim/5 p-3 space-y-1">
              <div className="text-sm font-bold text-text-primary">{title}</div>
              {message.trim() && <div className="text-xs text-text-secondary leading-relaxed">{message}</div>}
            </div>
          </div>
        )}

        <Button
          type="button"
          variant="primary"
          loading={sending}
          icon={<Send className="h-4 w-4" />}
          disabled={!title.trim() || !message.trim() || sending}
          className="w-full"
          onClick={() => setShowConfirm(true)}
        >
          {t('admin.broadcast.send')}
        </Button>
      </div>

      <ConfirmDialog
        open={showConfirm}
        onOpenChange={setShowConfirm}
        title={t('admin.broadcast.confirmTitle')}
        description={confirmDescription}
        confirmLabel={sending ? t('admin.broadcast.sending') : t('admin.broadcast.send')}
        cancelLabel={t('admin.confirm.cancel')}
        onConfirm={handleSend}
      />
    </div>
  );
};

export default BroadcastTab;
