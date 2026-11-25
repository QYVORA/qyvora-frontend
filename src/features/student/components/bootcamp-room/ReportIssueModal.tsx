import { useState } from 'react';
import { Flag } from 'lucide-react';
import request from '@/core/services/request';
import { useToast } from '@/core/contexts/ToastContext';
import { asRecord } from '@/shared/utils/safeData';
import { Dialog, DialogContent } from '@/shared/components/ui/Dialog';
import { Button, Field, Textarea } from '@/shared/components/ui';

interface Props {
  phaseId: string;
  roomId: string;
  stepIdx: number;
  onClose: () => void;
}

const ReportIssueModal: React.FC<Props> = ({ phaseId, roomId, stepIdx, onClose }) => {
  const [issueText, setIssueText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const submit = async () => {
    if (!issueText.trim()) {
      addToast("Please describe the issue", 'error');
      return;
    }
    setSubmitting(true);
    try {
      await request.post('/student/report-issue', {
        type: 'bootcamp_room',
        phaseId,
        roomId,
        stepIdx,
        description: issueText,
        url: window.location.href,
      });
      addToast("Issue reported, thank you!", 'success');
      onClose();
    } catch (error) {
      const errorRecord = asRecord(error);
      const responseRecord = asRecord(errorRecord.response);
      const dataRecord = asRecord(responseRecord.data);
      const apiMessage = dataRecord.error;
      addToast(
        typeof apiMessage === 'string' && apiMessage ? apiMessage : "Could not submit report",
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        title={"Report issue"}
        description={"Send feedback about this room to the QYVORA team."}
        maxWidth="max-w-xl"
        className="shadow-none"
      >
        <div className="flex items-center gap-2 mb-4">
          <Flag className="h-4 w-4 text-accent" />
          <span className="text-sm font-bold text-text-primary">{"Room feedback"}</span>
        </div>
        <p className="text-sm text-text-muted mb-4">
          {"Found a typo, broken image, or unclear instruction? Let us know and we'll fix it."}
        </p>
        <Field label={"Room feedback"}>
          <Textarea
            value={issueText}
            onChange={(e) => setIssueText(e.target.value)}
            placeholder={"Describe the issue…"}
            rows={5}
            autoFocus
          />
        </Field>
        <div className="flex gap-3 mt-4">
          <Button
            type="button"
            variant="primary"
            loading={submitting}
            disabled={submitting || !issueText.trim()}
            className="flex-1"
            onClick={() => { void submit(); }}
          >
            {"Submit report"}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            {"Cancel"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReportIssueModal;
