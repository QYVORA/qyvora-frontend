import React from 'react';
import { Coins } from 'lucide-react';
import Field from '@/shared/components/ui/Field';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';

interface PointsControlProps {
  users: Array<{ id: string; hackerHandle?: string; name?: string; email?: string }>;
  cpUserId: string;
  setCpUserId: (id: string) => void;
  cpAction: 'grant' | 'debit' | 'set';
  setCpAction: (action: 'grant' | 'debit' | 'set') => void;
  cpValue: number;
  setCpValue: (val: number) => void;
  cpReason: string;
  setCpReason: (reason: string) => void;
  runCpAction: () => Promise<void>;
  saving: boolean;
}

const PointsControl: React.FC<PointsControlProps> = ({
  users,
  cpUserId,
  setCpUserId,
  cpAction,
  setCpAction,
  cpValue,
  setCpValue,
  cpReason,
  setCpReason,
  runCpAction,
  saving,
}) => {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 md:p-6">
      <div className="mb-4 flex items-center gap-2">
        <Coins className="w-4 h-4 text-accent" />
        <h3 className="text-lg font-bold text-text-primary">{"Points Control"}</h3>
      </div>
      <div className="space-y-3">
        <Field label={"User"}>
          <Select
            value={cpUserId}
            onChange={(e) => setCpUserId(e.target.value)}
            options={users.map((u) => ({
              value: u.id,
              label: u.hackerHandle || u.name || u.email || u.id,
            }))}
          />
        </Field>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label={"Points action"}>
          {(['grant','debit','set'] as const).map(a => (
            <button
              type="button"
              key={a}
              onClick={() => setCpAction(a)}
              aria-pressed={cpAction === a}
              className={`min-h-[44px] rounded-md py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                cpAction === a
                  ? a === 'debit' ? 'border border-danger/40 text-danger bg-danger/10'
                    : 'btn-primary'
                  : 'btn-secondary'
              }`}
            >
              {({ grant: 'Grant', debit: 'Debit', set: 'Set' } as Record<string, string>)[a]}
            </button>
          ))}
        </div>
        <Field label={cpAction === 'set' ? "Target value" : "Points amount"}>
          <Input
            type="number"
            value={cpValue || ''}
            onChange={(e) => setCpValue(Number(e.target.value || 0))}
            placeholder={cpAction === 'set' ? "Target value" : "Points amount"}
          />
        </Field>
        <Field label={"Reason"} required>
          <Input
            value={cpReason}
            onChange={(e) => setCpReason(e.target.value)}
            placeholder={"Reason (required)"}
          />
        </Field>
        <button
          type="button"
          onClick={() => void runCpAction()}
          disabled={saving}
          className="btn-secondary flex min-h-[44px] w-full items-center justify-center gap-2 py-3 transition-colors disabled:opacity-50"
        >
          {saving ? <><div className="w-4 h-4 rounded-full border-2 border-accent/30 border-t-accent animate-spin" /> {"Processing…"}</> : "Execute"}
        </button>
      </div>
    </div>
  );
};

export default PointsControl;
