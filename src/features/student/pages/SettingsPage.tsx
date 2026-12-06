import React, { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { Key, Eye, EyeOff, Loader2, Save, Copy, CheckCircle2, AlertTriangle, RefreshCw, Trash2, ChevronDown } from 'lucide-react';
import request from '../../../core/services/request';
import { useToast } from '../../../core/contexts/ToastContext';
import { getDataSaverEnabled, setDataSaverEnabled } from '../utils/studentExperience';
import SEO from '../../../shared/components/SEO';
import Button from '../../../shared/components/ui/Button';
import Switch from '../../../shared/components/ui/Switch';
import FadeIn from '../../../shared/components/ui/FadeIn';
import PageHeader from '../../../shared/components/ui/PageHeader';
import PageBody from '@/shared/components/layout/PageBody';
import TwoColumn from '@/shared/components/layout/TwoColumn';
import SectionHeader from '../../../shared/components/ui/SectionHeader';
import { usePageDataReady } from '@/shared/components/PageLoader';
import { usePreferences } from '../../../shared/hooks/usePreferences';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { useTranslation } from '@/shared/components/dashboard/useTranslation';
import { usePushNotifications } from '@/core/hooks/usePWA';
import { useThemeContext, LIGHT_THEME_ENABLED } from '../../../core/contexts/ThemeContext';
import { SETTINGS_SECTIONS, type SettingsSectionId } from '../constants/settingsSections';

interface UserSession {
  id: string;
  userAgent?: string;
  isCurrent?: boolean;
  ipAddress?: string;
  createdAt: string;
}

interface RequestError {
  response?: { data?: { error?: string } };
}

const asRequestError = (error: unknown): RequestError =>
  error !== null && typeof error === 'object' ? error as RequestError : {};

const INPUT_CLS = 'w-full rounded-md border border-border bg-canvas px-4 py-3 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-accent';

const LABEL_CLS = 'mb-1.5 block text-[13px] font-medium text-text-muted';

const PasswordField: React.FC<{ name: string; placeholder?: string; label: string; shake?: boolean; onAnimationEnd?: () => void; id: string }> = ({ name, placeholder = '••••••••', label, shake = false, onAnimationEnd, id }) => {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className={LABEL_CLS}>{label}</label>
      <div className={`relative${shake ? ' animate-shake-x' : ''}`} onAnimationEnd={onAnimationEnd}>
        <input id={id} type={show ? 'text' : 'password'} name={name} required placeholder={placeholder} className={`${INPUT_CLS} pr-11${shake ? ' input-error' : ''}`} />
        <button type="button" onClick={() => setShow((s) => !s)}
          aria-label={"Toggle password visibility"} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent transition-colors" tabIndex={-1}>
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

const SettingsRow: React.FC<{ label: string; description?: string; children: React.ReactNode }> = ({ label, description, children }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-6 py-4">
    <div className="min-w-0 sm:flex-1">
      <p className="text-sm font-medium text-text-primary">{label}</p>
      {description && <p className="mt-0.5 text-[13px] leading-relaxed text-text-muted">{description}</p>}
    </div>
    <div className="shrink-0 w-full sm:w-auto sm:flex sm:justify-end">{children}</div>
  </div>
);

const SelectField: React.FC<{ id: string; ariaLabel: string; value: string; onChange: (v: string) => void; children: React.ReactNode }> = ({ id, ariaLabel, value, onChange, children }) => (
  <div className="relative">
    <select id={id} aria-label={ariaLabel} value={value} onChange={(e) => onChange(e.target.value)}
      className="appearance-none w-full sm:w-auto min-w-[9rem] bg-canvas border border-border rounded-md py-2.5 pl-3.5 pr-9 text-sm font-medium text-text-primary focus:border-accent outline-none transition-colors cursor-pointer">
      {children}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
  </div>
);

const Settings: React.FC = () => {
  const { addToast } = useToast();
  const { t } = useTranslation();
  const { preferences, loading: prefsLoading, saving: prefsSaving, updatePreferences, updateNotification, updateLearning, updateDisplay } = usePreferences();
  const { enabled: pushEnabled, busy: pushBusy, enable: enablePush, disable: disablePush } = usePushNotifications();
  const { mode, setMode } = useThemeContext();
  const { section: sectionParam } = useParams<{ section?: string }>();

  const activeSection: SettingsSectionId = SETTINGS_SECTIONS.some((s) => s.id === sectionParam)
    ? (sectionParam as SettingsSectionId)
    : 'appearance';

  const sectionHeader: Record<SettingsSectionId, { title: string; description: string }> = {
    appearance: { title: "Appearance", description: "Customize the visual appearance of your dashboard." },
    notifications: { title: "Notification Preferences", description: "Control how and when you receive notifications." },
    learning: { title: "Learning Preferences", description: "Customize your learning experience and goals." },
    security: { title: "Security", description: "Manage your account security and authentication." },
    account: { title: "Danger Zone", description: "Permanent account actions." },
  };

  const [changingPwd, setChangingPwd] = useState(false);
  const [shakeCurrentPwd, setShakeCurrentPwd] = useState(false);
  const [liveToken, setLiveToken] = useState('');
  const [tokenAvailable, setTokenAvailable] = useState(false);
  const [recoveryAcked, setRecoveryAcked] = useState(false);
  const [recoveryCreatedAt, setRecoveryCreatedAt] = useState<string | null>(null);
  const [loadingRecovery, setLoadingRecovery] = useState(true);

  const { copied, copy } = useCopyToClipboard();
  const [acking, setAcking] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [dataSaver, setDataSaver] = useState(getDataSaverEnabled());
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-saver', dataSaver ? 'true' : 'false');
  }, [dataSaver]);

  useEffect(() => {
    if (prefsLoading) return;
    const root = document.documentElement;
    root.setAttribute('data-font-size', preferences.display.fontSize);
    root.setAttribute('data-animations', preferences.display.showAnimations ? 'on' : 'off');
  }, [prefsLoading, preferences.display.fontSize, preferences.display.showAnimations]);

  useEffect(() => {
    let mounted = true;
    request.get<{ available?: boolean; acknowledgedAt?: unknown; createdAt?: string | null }>('/profile/recovery-token')
      .then((res) => {
        if (!mounted) return;
        setTokenAvailable(Boolean(res.data.available));
        setRecoveryAcked(Boolean(res.data.acknowledgedAt));
        setRecoveryCreatedAt(res.data.createdAt || null);
      })
      .catch((err) => { console.warn('[Settings] recovery token failed:', err?.response?.status || err?.message); })
      .finally(() => { if (mounted) setLoadingRecovery(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    request.get<{ sessions?: unknown[] }>('/profile/sessions')
      .then((res) => { if (mounted) setSessions((res.data.sessions as UserSession[] | undefined) || []); })
      .catch((err) => { console.warn('[Settings] sessions failed:', err?.response?.status || err?.message); })
      .finally(() => { if (mounted) setLoadingSessions(false); });
    return () => { mounted = false; };
  }, []);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const fd = new FormData(form);
    const currentPassword = String(fd.get('current_password') || '');
    const newPassword = String(fd.get('new_password') || '');
    const confirmPassword = String(fd.get('confirm_password') || '');
    if (newPassword !== confirmPassword) { addToast("Passwords do not match.", 'error'); return; }
    if (newPassword.length < 8) { addToast("Password must be at least 8 characters.", 'error'); return; }
    setChangingPwd(true);
    try {
      await request.put('/profile/password', { currentPassword, newPassword });
      addToast("Password updated successfully.", 'success');
      form.reset();
    } catch (err) {
      setShakeCurrentPwd(true);
      addToast(asRequestError(err).response?.data?.error || "Password change failed.", 'error');
    } finally { setChangingPwd(false); }
  };

  const copyToken = async () => {
    if (!liveToken) return;
    const didCopy = await copy(liveToken);
    if (!didCopy) addToast('Failed to copy to clipboard.', 'error');
  };

  const acknowledgeToken = async () => {
    setAcking(true);
    try {
      await request.post('/profile/recovery-token/ack', {});
      setRecoveryAcked(true);
      setLiveToken('');
      addToast("Recovery token acknowledged.", 'success');
    } catch { addToast("Could not acknowledge token.", 'error'); }
    finally { setAcking(false); }
  };

  const regenerateToken = async () => {
    setRegenerating(true);
    setConfirmRegenerate(false);
    try {
      const res = await request.post<{ token?: string; createdAt?: string }>('/profile/recovery-token/regenerate', {});
      setLiveToken(res.data.token || '');
      setTokenAvailable(true);
      setRecoveryAcked(false);
      setRecoveryCreatedAt(res.data.createdAt || new Date().toISOString());
      addToast("New recovery token generated.", 'success');
    } catch (err) {
      addToast(asRequestError(err).response?.data?.error || "Failed to generate token.", 'error');
    } finally { setRegenerating(false); }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await request.post(`/profile/sessions/${sessionId}/revoke`);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      addToast("Session revoked.", 'success');
    } catch { addToast("Failed to revoke session.", 'error'); }
  };

  const handleRevokeAll = async () => {
    try {
      await request.post('/profile/sessions/revoke-all');
      const currentUA = navigator.userAgent;
      setSessions((prev) => prev.filter((s) => s.userAgent === currentUA));
      addToast("All other sessions revoked.", 'success');
    } catch { addToast("Failed to revoke sessions.", 'error'); }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await request.delete('/profile/account');
      addToast("Account deleted successfully.", 'success');
      window.location.href = '/';
    } catch (err) {
      addToast(asRequestError(err).response?.data?.error || "Failed to delete account.", 'error');
    } finally { setDeleting(false); setConfirmDelete(false); }
  };

  const handleThemeChange = async (newMode: 'dark' | 'light' | 'system') => {
    setMode(newMode);
    if (newMode !== 'system') {
      await updateDisplay('theme', newMode);
    }
  };

  const handleDataSaverToggle = (enabled: boolean) => {
    setDataSaver(enabled);
    setDataSaverEnabled(enabled);
  };

  const handlePushToggle = async (enabled: boolean) => {
    if (pushBusy) return;

    if (!enabled) {
      const unsubscribed = await disablePush();
      if (!unsubscribed) {
        addToast(t('settings.push.disableFailed'), 'error');
        return;
      }
      const saved = await updateNotification('push', false);
      if (!saved) {
        addToast(t('settings.push.saveFailed'), 'error');
        return;
      }
      addToast(t('settings.push.disabled'), 'success');
      return;
    }

    const result = await enablePush();
    if (result !== 'enabled') {
      const message = result === 'denied'
        ? t('settings.push.permissionDenied')
        : result === 'unsupported'
          ? t('settings.push.unsupported')
          : t('settings.push.failed');
      addToast(message, 'error');
      if (preferences.notifications.push) await updateNotification('push', false);
      return;
    }

    const saved = await updateNotification('push', true);
    if (!saved) {
      addToast(t('settings.push.saveFailed'), 'error');
      return;
    }
    addToast(t('settings.push.enabled'), 'success');
  };

  usePageDataReady(!prefsLoading && !loadingRecovery);
  if (prefsLoading || loadingRecovery) return null;

  return (
    <FadeIn>
    <>
      <SEO title={"Settings"} description={"Account and learning preferences."} noindex />

      <PageBody>

        {/* Page header */}
        <PageHeader
          hideText
          kicker={"Configure"}
          title={sectionHeader[activeSection].title}
          description={sectionHeader[activeSection].description}
        />

        <TwoColumn split="rail" className="mt-6">
          <nav
            aria-label="Settings sections"
            className="flex min-w-0 flex-col gap-1 lg:sticky lg:top-[calc(var(--app-topbar-offset,var(--app-topbar-h,80px))+24px)] lg:transition-[top] lg:duration-200"
          >
            {SETTINGS_SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <NavLink
                  key={section.id}
                  to={section.path}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center gap-3 rounded-md px-3 text-sm transition-colors ${
                      isActive
                        ? 'bg-accent/10 font-medium text-accent'
                        : 'text-text-secondary hover:bg-surface-raised hover:text-text-primary'
                    }`
                  }
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {section.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="w-full space-y-6 md:space-y-8">

          {/* Appearance Section */}
          {activeSection === 'appearance' && (
            <div className="bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 md:p-6">
              <div>
                {/* Light theme is an unbuilt experiment — the picker is hidden
                    while LIGHT_THEME_ENABLED is false, not deleted. Dark is the
                    only shipped theme, so there is nothing to choose between. */}
                {LIGHT_THEME_ENABLED && (
                  <SettingsRow label={"Theme"} description={"Follow your device or choose dark and light mode"}>
                    <div className="flex gap-1 rounded-md border border-border-subtle bg-canvas p-1">
                      <button onClick={() => handleThemeChange('dark')} aria-pressed={mode === 'dark'}
                        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${mode === 'dark' ? 'bg-accent/10 text-accent' : 'text-text-muted hover:text-text-primary'}`}>
                        {"Dark"}
                      </button>
                      <button onClick={() => handleThemeChange('light')} aria-pressed={mode === 'light'}
                        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${mode === 'light' ? 'bg-accent/10 text-accent' : 'text-text-muted hover:text-text-primary'}`}>
                        {"Light"}
                      </button>
                      <button onClick={() => handleThemeChange('system')} aria-pressed={mode === 'system'}
                        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${mode === 'system' ? 'bg-accent/10 text-accent' : 'text-text-muted hover:text-text-primary'}`}>
                        {"System"}
                      </button>
                    </div>
                  </SettingsRow>
                )}
                <SettingsRow label={"Compact Mode"} description={"Reduce spacing and padding throughout the interface"}>
                  <Switch label={"Compact Mode"} checked={preferences.display.compactMode} onCheckedChange={(v) => updateDisplay('compactMode', v)} disabled={prefsSaving} />
                </SettingsRow>
                <SettingsRow label={"Animations"} description={"Enable motion and transition effects"}>
                  <Switch label={"Animations"} checked={preferences.display.showAnimations} onCheckedChange={(v) => updateDisplay('showAnimations', v)} disabled={prefsSaving} />
                </SettingsRow>
                <SettingsRow label={"Font Size"}>
                  <SelectField id="settings-font-size" ariaLabel={"Font Size"} value={preferences.display.fontSize} onChange={(v) => updateDisplay('fontSize', v)}>
                    <option value="small">{"Small"}</option>
                    <option value="medium">{"Medium"}</option>
                    <option value="large">{"Large"}</option>
                  </SelectField>
                </SettingsRow>
                <SettingsRow label={"Data Saver"} description={"Limit API responses to reduce bandwidth usage"}>
                  <Switch label={"Data Saver"} checked={dataSaver} onCheckedChange={handleDataSaverToggle} />
                </SettingsRow>
              </div>
            </div>
          )}

          {/* Notifications Section */}
          {activeSection === 'notifications' && (
            <div className="bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 md:p-6">
              <div>
                <SettingsRow label={"Email notifications"} description={"Receive email notifications"}>
                  <Switch label={"Email notifications"} checked={preferences.notifications.email} onCheckedChange={(v) => updateNotification('email', v)} disabled={prefsSaving} />
                </SettingsRow>
                <SettingsRow label={t('settings.push.label')} description={t('settings.push.description')}>
                  <Switch label={t('settings.push.label')} checked={pushEnabled} onCheckedChange={(v) => void handlePushToggle(v)} disabled={prefsSaving || pushBusy} />
                </SettingsRow>
                <SettingsRow label={"Mission updates"} description={"Lab and mission updates"}>
                  <Switch label={"Mission updates"} checked={preferences.notifications.courseUpdates} onCheckedChange={(v) => updateNotification('courseUpdates', v)} disabled={prefsSaving} />
                </SettingsRow>
                <SettingsRow label={"CP alerts"} description={"CyberPoints alerts"}>
                  <Switch label={"CP alerts"} checked={preferences.notifications.competitiveEvents} onCheckedChange={(v) => updateNotification('competitiveEvents', v)} disabled={prefsSaving} />
                </SettingsRow>
                <SettingsRow label={"Marketing emails"} description={"Product and service updates"}>
                  <Switch label={"Marketing emails"} checked={preferences.notifications.newBlogs} onCheckedChange={(v) => updateNotification('newBlogs', v)} disabled={prefsSaving} />
                </SettingsRow>
                <SettingsRow label={"System updates"} description={"Platform and system notifications"}>
                  <Switch label={"System updates"} checked={preferences.notifications.systemUpdates} onCheckedChange={(v) => updateNotification('systemUpdates', v)} disabled={prefsSaving} />
                </SettingsRow>
              </div>
            </div>
          )}

          {/* Learning Section */}
          {activeSection === 'learning' && (
            <div className="bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 md:p-6">
              <div>
                <SettingsRow label={"Preferred Difficulty"}>
                  <SelectField id="settings-preferred-difficulty" ariaLabel={"Preferred Difficulty"} value={preferences.learning.preferredDifficulty} onChange={(v) => updateLearning('preferredDifficulty', v)}>
                    <option value="beginner">{"Beginner"}</option>
                    <option value="intermediate">{"Intermediate"}</option>
                    <option value="advanced">{"Advanced"}</option>
                  </SelectField>
                </SettingsRow>
                <SettingsRow label={"Weekly Study Goal (hours)"}>
                  <input id="settings-weekly-goal" type="number" min={0} max={80} value={preferences.learning.weeklyGoalHours}
                    onChange={(e) => updateLearning('weeklyGoalHours', Number(e.target.value))}
                    aria-label={"Weekly Study Goal (hours)"}
                    className="w-24 rounded-md border border-border bg-canvas px-3 py-2.5 text-center text-sm font-medium tabular-nums text-text-primary outline-none focus:border-accent" />
                </SettingsRow>
                <SettingsRow label={"Show Hints"} description={"Display hints and suggestions during learning"}>
                  <Switch label={"Show Hints"} checked={preferences.learning.showHints} onCheckedChange={(v) => updateLearning('showHints', v)} disabled={prefsSaving} />
                </SettingsRow>
                <SettingsRow label={"Auto-play Videos"} description={"Automatically play video content"}>
                  <Switch label={"Auto-play Videos"} checked={preferences.learning.autoPlayVideos} onCheckedChange={(v) => updateLearning('autoPlayVideos', v)} disabled={prefsSaving} />
                </SettingsRow>
                <SettingsRow label={"Show Code Examples"} description={"Display code examples alongside explanations"}>
                  <Switch label={"Show Code Examples"} checked={preferences.learning.showCodeExamples} onCheckedChange={(v) => updateLearning('showCodeExamples', v)} disabled={prefsSaving} />
                </SettingsRow>
              </div>
            </div>
          )}

          {/* Security Section */}
          {activeSection === 'security' && (
            <div className="space-y-6 md:space-y-8">
              {/* Password */}
              <div className="bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 md:p-6">
                <SectionHeader 
                  title={"Change Password"}
                />
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <PasswordField name="current_password" id="settings-current-password" label={"Current Password"} placeholder={"Enter current password"} shake={shakeCurrentPwd} onAnimationEnd={() => setShakeCurrentPwd(false)} />
                  <PasswordField name="new_password" id="settings-new-password" label={"New Password"} placeholder={"Enter new password"} />
                  <PasswordField name="confirm_password" id="settings-confirm-password" label={"Confirm Password"} placeholder={"Confirm new password"} />
                  <Button
                    type="submit"
                    loading={changingPwd}
                    icon={changingPwd ? undefined : <Save className="w-4 h-4" />}
                    className="w-full sm:w-auto !py-2.5 text-sm px-6"
                  >
                    {changingPwd ? "Updating..." : "Update Password"}
                  </Button>
                </form>
              </div>

              {/* Recovery Token */}
              <div className="bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 md:p-6">
                <SectionHeader 
                  title={"Recovery Token"}
                />
                <div className="space-y-5">
                  <div className="flex items-start gap-3 rounded-lg border border-warning/20 bg-warning/5 p-4">
                    <AlertTriangle className="w-4 h-4 text-warning flex-none mt-0.5" />
                    <p className="text-[13px] leading-relaxed text-text-secondary">{"Your recovery token is used to restore access to your account."}</p>
                  </div>
                  {liveToken ? (
                    <div className="space-y-4">
                      <div className="rounded-lg border border-accent/20 bg-accent/10 p-4">
                        <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-accent">{"Copy this now. It won't be shown again"}</p>
                        <div className="relative">
                          <input id="settings-recovery-token" type="text" readOnly value={liveToken} aria-label={"Copy this now. It won't be shown again"} className={`${INPUT_CLS} pr-12 select-all cursor-text bg-bg`} onFocus={(e) => e.target.select()} />
                          <button
                            type="button"
                            onClick={() => void copyToken()}
                            aria-label={copied ? 'Copied' : 'Copy token'}
                            className="absolute right-3 top-1/2 flex min-h-[48px] min-w-[48px] -translate-y-1/2 items-center justify-center gap-1 text-text-muted transition-colors hover:text-accent active:scale-95"
                          >
                            {copied ? <CheckCircle2 className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4" />}
                            <span role="status" aria-live="polite" className="sr-only">{copied ? 'Copied' : ''}</span>
                          </button>
                        </div>
                      </div>
                      <Button
                        onClick={acknowledgeToken}
                        loading={acking}
                        icon={acking ? undefined : <CheckCircle2 className="w-4 h-4" />}
                        className="w-full sm:w-auto !py-2.5 text-sm px-6"
                      >
                        {acking ? "Acknowledging..." : "I've saved my token"}
                      </Button>
                    </div>
                  ) : tokenAvailable ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 rounded-lg border border-border-subtle p-4">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center"><Key className="w-4 h-4 text-accent" /></div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-text-primary">{recoveryAcked ? "Token saved" : "Token exists"}</div>
                          {recoveryAcked && <div className="flex items-center gap-1 mt-0.5 text-[12px] font-medium text-accent"><CheckCircle2 className="w-3 h-3" /> {"Acknowledged"}</div>}
                        </div>
                      </div>
                      {!confirmRegenerate ? (
                        <button onClick={() => setConfirmRegenerate(true)} className="w-full sm:w-auto btn-secondary flex items-center justify-center gap-2 text-sm">
                          <RefreshCw className="w-4 h-4" /> {"Generate New Token"}
                        </button>
                      ) : (
                        <div className="p-4 border border-warning/30 rounded-lg bg-warning/5 space-y-3">
                          <p className="text-[13px] font-medium text-warning">{"This will invalidate your current token. Are you sure?"}</p>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <button onClick={() => setConfirmRegenerate(false)} className="flex-1 btn-secondary !text-xs">{"Cancel"}</button>
                            <button onClick={() => void regenerateToken()} disabled={regenerating} className="flex-1 btn-danger !text-xs disabled:opacity-50 flex items-center justify-center gap-1.5">
                              {regenerating ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> {"Generating..."}</> : <><RefreshCw className="w-3.5 h-3.5" /> {"Regenerate"}</>}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-sm text-text-muted">{"No recovery token yet. Generate one to protect your account."}</p>
                      <Button
                        onClick={() => void regenerateToken()}
                        loading={regenerating}
                        icon={regenerating ? undefined : <Key className="w-4 h-4" />}
                        className="w-full sm:w-auto !py-2.5 text-sm px-6"
                      >
                        {regenerating ? "Generating..." : "Generate New Token"}
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Sessions */}
              <div className="bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                  <div>
                    <h2 className="mb-2 text-xl font-medium text-text-primary">{"Active Sessions"}</h2>
                    <p className="type-meta mt-1.5">{"Devices currently logged into your account."}</p>
                  </div>
                  {sessions.length > 1 && (
                    <button onClick={handleRevokeAll} className="shrink-0 text-[13px] font-medium text-danger hover:text-danger active:opacity-70 transition-colors">
                      {"Revoke All Others"}
                    </button>
                  )}
                </div>
                {loadingSessions ? (
                  <div className="flex items-center justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-accent" /></div>
                ) : sessions.length === 0 ? (
                  <p className="text-sm text-text-muted text-center py-4">{"No active sessions found."}</p>
                ) : (
                  <div className="space-y-3">
                    {sessions.map((session) => (
                      <div key={session.id} className="flex items-center justify-between gap-3 p-3 bg-surface-raised border border-border-subtle rounded-lg">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-text-primary truncate">{session.userAgent || "Unknown device"}</p>
                            {session.isCurrent && <span className="text-[13px] font-medium text-accent bg-accent/10 px-2 py-0.5 rounded-lg">{"Current"}</span>}
                          </div>
                          <p className="mt-0.5 font-mono text-[12px] text-text-muted">{session.ipAddress} · {new Date(session.createdAt).toLocaleDateString()}</p>
                        </div>
                        {!session.isCurrent && (
                          <button onClick={() => handleRevokeSession(session.id)} className="text-[13px] font-medium text-text-muted hover:text-danger active:opacity-70 transition-colors shrink-0">
                            {"Revoke"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Account / Danger Zone */}
          {activeSection === 'account' && (
            <div className="bg-surface border border-danger/20 rounded-2xl p-4 sm:p-5 md:p-6">
              <div className="space-y-4 rounded-lg border border-danger/20 bg-danger/5 p-[var(--app-card-pad)] space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-danger flex-none mt-0.5" />
                  <div>
                    <h3 className="mb-2 text-lg font-medium text-danger">{"Delete Account"}</h3>
                    <p className="text-sm text-text-muted mb-4">{"This action is irreversible. All your data will be permanently deleted."}</p>
                    {!confirmDelete ? (
                      <button onClick={() => setConfirmDelete(true)} className="btn-danger text-sm flex items-center justify-center gap-2">
                        <Trash2 className="w-4 h-4" /> {"Delete Account"}
                      </button>
                    ) : (
                      <div className="rounded-lg border border-danger/30 bg-danger/5 p-4 space-y-3">
                        <p className="text-[13px] font-medium text-danger">{"This will permanently delete your account and all associated data. This action cannot be undone."}</p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <button onClick={() => setConfirmDelete(false)} className="flex-1 btn-secondary !text-xs">{"Cancel"}</button>
                          <button onClick={handleDeleteAccount} disabled={deleting} className="flex-1 px-3 py-2 btn-danger !text-xs disabled:opacity-50 flex items-center justify-center gap-1.5">
                            {deleting ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> {"Deleting..."}</> : <><Trash2 className="w-3.5 h-3.5" /> {"I understand, delete my account"}</>}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          </div>
        </TwoColumn>
      </PageBody>
    </>
    </FadeIn>
  );
};

export default Settings;
