import { useState, useEffect } from 'react';
import { Dialog, DialogContent, ModalFooter } from '@/shared/components/ui/Dialog';
import { AlertCircle } from 'lucide-react';
import { IconCheck } from '@/shared/components/icons';
import request from '@/core/services/request';
import { useAuth } from '@/core/contexts/AuthContext';
import HandleSuggestions from '@/shared/components/HandleSuggestions';
import Button from '@/shared/components/ui/Button';
import Input from '@/shared/components/ui/Input';

const HANDLE_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}[a-zA-Z0-9]$/;

const getApiErrorMessage = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null || !('response' in error)) return undefined;
  const response = error.response;
  if (typeof response !== 'object' || response === null || !('data' in response)) return undefined;
  const data = response.data;
  if (typeof data !== 'object' || data === null || !('error' in data)) return undefined;
  return typeof data.error === 'string' ? data.error : undefined;
};

const UsernameChangeModal = () => {
  const { user, refreshMe } = useAuth();
  const [open, setOpen] = useState(false);
  const [handle, setHandle] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.handleNeedsUpdate) {
      setOpen(true);
    }
  }, [user?.handleNeedsUpdate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = handle.trim().toLowerCase();
    if (!clean) { setError("Handle is required."); return; }
    if (!HANDLE_PATTERN.test(clean) || clean.includes('--')) {
      setError("Use only letters, numbers, and hyphens. No spaces or consecutive hyphens.");
      return;
    }
    setSaving(true);
    setError('');
    try {
      await request.post('/auth/update-handle', { handle: clean });
      await refreshMe();
      setOpen(false);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err) || "Failed to update handle. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent title={"Choose your hacker handle"} description={"This is how other operators will see you. Pick something unique."}>
        <div className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="username-change" className="text-xs font-bold text-text-muted uppercase tracking-widest">
                {"Username"}
              </label>
              <Input
                id="username-change"
                type="text"
                value={handle}
                onChange={(e) => { setHandle(e.target.value); setError(''); }}
                placeholder={"Enter your hacker handle…"}
                maxLength={40}
                autoFocus
                className="text-base"
              />
              <HandleSuggestions
                name={user?.username || user?.email.split('@')[0] || ''}
                email={user?.email || ''}
                onSelect={(h) => { setHandle(h); setError(''); }}
                selectedHandle={handle}
              />
              <p className="text-xs text-text-muted/60">
                {"Letters, numbers, and hyphens only. No spaces. Must be unique."}
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-danger/5 border border-danger/20">
                <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                <span className="text-xs text-danger">{error}</span>
              </div>
            )}

            <ModalFooter className="sm:[&>*]:w-full">
              <Button
                type="submit"
                className="w-full"
                loading={saving}
                icon={saving ? undefined : <IconCheck size={16} />}
              >
                {saving ? "Signing you in..." : "Save"}
              </Button>
            </ModalFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UsernameChangeModal;
