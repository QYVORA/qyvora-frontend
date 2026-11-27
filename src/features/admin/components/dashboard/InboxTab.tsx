import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { IconSearch, IconShield } from '@/shared/components/icons';
import request from '@/core/services/request';
import { useToast } from '@/core/contexts/ToastContext';
import type { ContactMessage, ServiceRequestItem } from '../../types/admin.types';
import { asArray, asRecord } from '@/shared/utils/safeData';
import { Badge, Button, EmptyState, ErrorState, Input } from '@/shared/components/ui';
import { Dialog, DialogContent, ConfirmDialog, ModalFooter } from '@/shared/components/ui/Dialog';
import { useTranslation } from './useTranslation';

type InboxItem = {
  type: 'contact' | 'service';
  data: ContactMessage | ServiceRequestItem;
};

const InboxTab = () => {
  const { addToast } = useToast();
  const { t } = useTranslation();
  const [items, setItems] = useState<InboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<'all' | 'contact' | 'service'>('all');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<InboxItem | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState<InboxItem | null>(null);
  const limit = 25;

  const fetchAll = async (p = 1) => {
    setLoading(true);
    setError(false);
    try {
      const [contactsRes, servicesRes] = await Promise.all([
        request.get<{ items?: unknown }>(`/admin/contact-messages?limit=${limit}&page=${p}`),
        request.get<{ items?: unknown }>(`/admin/service-requests?limit=${limit}&page=${p}`),
      ]);

      const contacts = asArray<ContactMessage>(contactsRes.data.items).map((d) => ({
        type: 'contact' as const,
        data: d,
      }));
      const services = asArray<ServiceRequestItem>(servicesRes.data.items).map((d) => ({
        type: 'service' as const,
        data: d,
      }));

      let merged = [...contacts, ...services].sort(
        (a, b) => new Date(b.data.createdAt || 0).getTime() - new Date(a.data.createdAt || 0).getTime()
      );

      if (filter !== 'all') merged = merged.filter((i) => i.type === filter);
      if (statusFilter) merged = merged.filter((i) => i.data.status === statusFilter);
      if (search.trim()) {
        const q = search.toLowerCase();
        merged = merged.filter(
          (i) =>
            i.data.name.toLowerCase().includes(q) ||
            i.data.email.toLowerCase().includes(q)
        );
      }

      setItems(merged);
      setTotal(merged.length);
    } catch {
      setError(true);
      addToast(t('admin.inbox.loadFailed'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(page); }, [page, filter]);

  const updateContactStatus = async (id: string, status: string) => {
    try {
      await request.patch(`/admin/contact-messages/${id}`, { status });
      addToast(t('admin.inbox.updated'), 'success');
      fetchAll(page);
    } catch { addToast(t('admin.inbox.updateFailed'), 'error'); }
  };

  const updateServiceStatus = async (id: string, status: string) => {
    try {
      await request.patch(`/admin/service-requests/${id}`, { status });
      addToast(t('admin.inbox.updated'), 'success');
      fetchAll(page);
    } catch { addToast(t('admin.inbox.updateFailed'), 'error'); }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    const id = confirmDelete.data.id;
    const endpoint = confirmDelete.type === 'contact' ? 'contact-messages' : 'service-requests';
    try {
      await request.delete(`/admin/${endpoint}/${id}`);
      addToast(t('admin.inbox.deleted'), 'success');
      fetchAll(page);
    } catch { addToast(t('admin.inbox.deleteFailed'), 'error'); }
    finally { setConfirmDelete(null); }
  };

  const requestDelete = (item: InboxItem) => setConfirmDelete(item);

  const statusOptions = {
    contact: ['new', 'in_progress', 'resolved', 'archived'],
    service: ['new', 'contacted', 'qualified', 'closed', 'archived'],
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          {(['all', 'contact', 'service'] as const).map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? 'primary' : 'secondary'}
              onClick={() => { setFilter(f); setPage(1); }}
            >
              {f === 'all'
                ? t('admin.inbox.all')
                : f === 'contact'
                  ? t('admin.inbox.contact')
                  : t('admin.inbox.service')}
            </Button>
          ))}
        </div>
        <div className="flex-1 max-w-xs">
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t('admin.inbox.search')}
            placeholder={t('admin.inbox.search')}
            icon={<IconSearch size={14} />}
          />
        </div>
        <span className="type-meta text-text-muted">{t('admin.inbox.items', { count: total })}</span>
      </div>

      {error ? (
        <ErrorState message={t('admin.inbox.loadFailed')} title={t('admin.inbox.loadFailedTitle')} />
      ) : (items).length === 0 ? (
        <EmptyState icon={<Mail className="w-10 h-10 text-text-muted" />} title={t('admin.inbox.empty')} />
      ) : (
        <div className="space-y-2">
          {(items).map((item) => {
            const isContact = item.type === 'contact';
            const d = item.data;
            return (
              <button
                type="button"
                key={`${item.type}-${d.id}`}
                className="flex min-h-[48px] w-full items-center gap-3 rounded-2xl border border-border-subtle bg-surface px-4 py-3 text-left transition-[border-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] hover:border-accent/40"
                aria-label={`${d.name}, ${isContact ? t('admin.inbox.contact') : t('admin.inbox.service')}`}
                onClick={() => setSelectedItem(item)}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${isContact ? 'bg-accent/10' : 'bg-surface-raised'}`}>
                  {isContact ? <Mail className="h-4 w-4 text-accent" /> : <IconShield size={16} className="text-accent" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="flex-1 truncate text-sm font-bold text-text-primary">{d.name}</span>
                    <Badge size="sm" variant={isContact ? 'default' : 'accent'}>
                      {isContact ? t('admin.inbox.contact') : t('admin.inbox.service')}
                    </Badge>
                    <Badge
                      size="sm"
                      variant={d.status === 'new' ? 'accent' : d.status === 'archived' ? 'default' : 'warning'}
                    >
                      {d.status}
                    </Badge>
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-xs text-text-muted">{d.email}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-text-muted">
                  {new Date(d.createdAt || '').toLocaleDateString()}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail dialog */}
      <Dialog open={selectedItem !== null} onOpenChange={(o) => { if (!o) setSelectedItem(null); }}>
        <DialogContent
          title={selectedItem?.data.name || ''}
          description={t('admin.inbox.detailDescription')}
          maxWidth="max-w-2xl"
        >
          {selectedItem && (() => {
            const isContact = selectedItem.type === 'contact';
            const d = selectedItem.data;
            return (
              <div className="space-y-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge size="sm" variant={isContact ? 'default' : 'accent'}>
                    {isContact ? t('admin.inbox.contactMessage') : t('admin.inbox.serviceInquiry')}
                  </Badge>
                  <Badge
                    size="sm"
                    variant={d.status === 'new' ? 'accent' : d.status === 'archived' ? 'default' : 'warning'}
                  >
                    {d.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-1">{t('admin.inbox.name')}</span>
                    <span className="font-bold text-text-primary">{d.name}</span>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-1">{t('admin.inbox.email')}</span>
                    <span className="font-mono text-text-primary">{d.email}</span>
                  </div>
                  {!isContact && (
                    <>
                      <div>
                        <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-1">{t('admin.inbox.business')}</span>
                        <span className="text-text-primary">{String(asRecord(d).businessName || '-') || '-'}</span>
                      </div>
                      <div>
                        <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-1">{t('admin.inbox.phone')}</span>
                        <span className="text-text-primary">{String(asRecord(d).phone || '-') || '-'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-1">{t('admin.inbox.website')}</span>
                        <span className="text-text-primary font-mono text-xs">{String(asRecord(d).websiteUrl || '-') || '-'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-1">{t('admin.inbox.serviceType')}</span>
                        <span className="text-text-primary">{String(asRecord(d).packageTier || asRecord(d).serviceType || '-') || '-'}</span>
                      </div>
                    </>
                  )}
                  {isContact && (
                    <div className="col-span-2">
                      <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-1">{t('admin.inbox.subject')}</span>
                      <span className="text-text-primary">{String(asRecord(d).subject || '-') || '-'}</span>
                    </div>
                  )}
                </div>

                <div>
                  <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-2">{t('admin.inbox.message')}</span>
                  <div className="rounded-2xl border border-border-subtle bg-surface p-4 text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
                    {d.message || t('admin.inbox.noMessage')}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap pt-2">
                  <span className="text-xs font-bold text-text-muted uppercase tracking-wider">{t('admin.inbox.updateStatus')}:</span>
                  {(isContact ? statusOptions.contact : statusOptions.service).map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={d.status === s ? 'primary' : 'secondary'}
                      onClick={() => {
                        if (isContact) updateContactStatus(d.id, s);
                        else updateServiceStatus(d.id, s);
                        setSelectedItem(null);
                      }}
                    >
                      {s}
                    </Button>
                  ))}
                </div>

                <ModalFooter>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      requestDelete(selectedItem);
                      setSelectedItem(null);
                    }}
                  >
                    {t('admin.inbox.delete')}
                  </Button>
                </ModalFooter>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDelete !== null}
        onOpenChange={(o) => { if (!o) setConfirmDelete(null); }}
        title={t('admin.inbox.deleteTitle')}
        description={t('admin.inbox.deleteDescription')}
        confirmLabel={t('admin.inbox.delete')}
        cancelLabel={t('admin.confirm.cancel')}
        destructive
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default InboxTab;
