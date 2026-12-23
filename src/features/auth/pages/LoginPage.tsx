import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useAuth, MustChangePasswordError, TwoFactorRequiredError } from '../../../core/contexts/AuthContext';
import { useToast } from '../../../core/contexts/ToastContext';
import SEO from '@/shared/components/SEO';
import AuthFormLayout from '@/features/auth/layouts/AuthFormLayout';
import { sanitizeError } from '../../../shared/utils/sanitizeError';
import PasswordInput from '../components/PasswordInput';
import TwoFactorPrompt from '../components/TwoFactorPrompt';
import request from '../../../core/services/request';
import ADMIN_PATH from '@/shared/utils/adminPath';
import { sanitizeReturnPath } from '@/core/services/oauth';
import Input from '@/shared/components/ui/Input';
import { Card } from '@/shared/components/ui/Card';
import Button from '@/shared/components/ui/Button';
import AuthForm, { type AuthMode } from '../components/AuthForm';
import { readReferralCode } from '../utils/referralCode';

const LoginPage: React.FC = () => {
  const { login, verifyTwoFactor, user: sessionUser, loading: sessionLoading } = useAuth();
  const { addToast, clearToasts } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdminLoginRoute = location.pathname === ADMIN_PATH;
  const defaultRedirect = isAdminLoginRoute ? `${ADMIN_PATH}/dashboard` : '/dashboard';
  const sanitizedRedirect = sanitizeReturnPath(new URLSearchParams(location.search).get('redirect'), defaultRedirect);
  const redirectIsAuthPage = sanitizedRedirect === '/login' || sanitizedRedirect === '/register';
  const redirectIsAdminPage = sanitizedRedirect === ADMIN_PATH || sanitizedRedirect.startsWith(`${ADMIN_PATH}/`);
  const postLoginRedirect = redirectIsAuthPage || (isAdminLoginRoute ? !redirectIsAdminPage : redirectIsAdminPage)
    ? defaultRedirect
    : sanitizedRedirect;
  
  const [mode, setMode] = useState<AuthMode>(() =>
    (location.state as { authMode?: AuthMode } | null)?.authMode === 'register' ? 'register' : 'login'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [shakePassword, setShakePassword] = useState(false);
  const [twoFactorToken, setTwoFactorToken] = useState<string | null>(null);
  const [twoFactorError, setTwoFactorError] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedHandle, setSelectedHandle] = useState('');
  const handleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sessionLoading || !isAdminLoginRoute) return;
    if (sessionUser?.isAdmin) {
      navigate(`${ADMIN_PATH}/dashboard`, { replace: true });
    }
  }, [sessionLoading, sessionUser, isAdminLoginRoute, navigate]);

  // Surface errors returned by the OAuth callback as a readable message.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const errorCode = params.get('oauth_error');
    if (!errorCode) return;
    const provider = params.get('provider') === 'google' ? 'Google' : 'GitHub';
    const messages: Record<string, string> = {
      access_denied: `${provider} sign-in was cancelled.`,
      invalid_state: 'That sign-in link expired. Please try again.',
      provider_not_configured: `${provider} sign-in is not available right now.`,
      token_exchange_failed: `${provider} could not complete sign-in. Please try again.`,
      provider_error: `Something went wrong during ${provider} sign-in. Please try again.`,
      account_exists: `An account with this email already exists. Sign in, then connect ${provider} from your profile.`,
      email_required: `Your ${provider} account needs a verified email before you can sign in with it.`,
      github_already_linked: 'That GitHub account is already linked to another QYVORA account.',
      github_already_connected: 'This account already has a different GitHub account connected. Disconnect it first.',
      google_already_linked: 'That Google account is already linked to another QYVORA account.',
      google_already_connected: 'This account already has a different Google account connected. Disconnect it first.',
    };
    const message = messages[errorCode] || `${provider} sign-in could not be completed. Please try again.`;
    setFormMessage(message);
    clearToasts();
    addToast(message, 'error');
  }, [location.search, addToast, clearToasts]);

  const handleSuggestionSelect = useCallback((handle: string) => {
    setSelectedHandle(handle);
    if (handleRef.current) {
      handleRef.current.value = handle;
    }
  }, []);

  const handleFullNameChange = useCallback((value: string) => {
    setFullName(value);
    setSelectedHandle('');
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isLoading) return; // Prevent double submission
    
    setIsLoading(true);
    setFormMessage('');
    
    const form = e.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get('email') || '');
    const password = String(formData.get('password') || '');

    try {
      await login({ email, password, isAdminRoute: isAdminLoginRoute });

      // login() already calls /auth/me and sets user state internally.
      // Clear any stale logout notice, then confirm the new session with the
      // same toast treatment used across the app.
      clearToasts();
      addToast('Signed in successfully.', 'success');

      if (isAdminLoginRoute) {
        navigate(postLoginRedirect);
        return;
      }

      setFormMessage('Login successful.');
      navigate(postLoginRedirect);
    } catch (err: unknown) {
      if (err instanceof MustChangePasswordError) {
        setIsLoading(false);
      }
      if (err instanceof TwoFactorRequiredError) {
        setTwoFactorToken(err.twoFactorToken);
        setTwoFactorError('');
        setFormMessage('');
        setIsLoading(false);
        return;
      }
      const msg = sanitizeError(err, 'login');
      setFormMessage(msg);
      setShakePassword(true);
      clearToasts();
      addToast(msg, 'error');
      setIsLoading(false);
    }
  };

  const handleTwoFactorSubmit = async (code: string) => {
    if (isLoading || !twoFactorToken) return;
    setIsLoading(true);
    setTwoFactorError('');
    try {
      await verifyTwoFactor(twoFactorToken, code);

      clearToasts();
      addToast('Signed in successfully.', 'success');
      setFormMessage('Login successful.');
      navigate(postLoginRedirect);
    } catch (err: unknown) {
      const responseCode =
        typeof err === 'object' && err !== null
          ? (err as { response?: { data?: { code?: string } } }).response?.data?.code
          : undefined;
      if (responseCode === 'invalid_code') {
        setTwoFactorError(sanitizeError(err, 'login'));
      } else {
        // The challenge token expired or was rejected: start over at the password step.
        setTwoFactorToken(null);
        setTwoFactorError('');
        const msg = sanitizeError(err, 'login');
        setFormMessage(msg);
        clearToasts();
        addToast(msg, 'error');
      }
      setIsLoading(false);
    }
  };

  const handleTwoFactorBack = () => {
    setTwoFactorToken(null);
    setTwoFactorError('');
    setFormMessage('');
  };

  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const email = String(formData.get('email') || '');
      const password = String(formData.get('password') || '');
      const handle = String(formData.get('handle') || '').trim();
      const fullName = String(formData.get('full_name') || '').trim();
      const country = String(formData.get('country') || '').trim();
      const confirmPassword = String(formData.get('confirm_password') || '');

      if (password !== confirmPassword) {
        addToast('Passwords do not match.', 'error');
        return;
      }

      const referralCode = readReferralCode(location.search);

      const res = await request.post('/auth/register', {
        role: 'student',
        inviteCode: '',
        profile: { fullName, organization: '', handle, country },
        credentials: { email, password },
        ...(referralCode ? { referralCode } : {}),
      });

      await login({ email, password });
      clearToasts();
      addToast('Account created successfully.', 'success');
      setFormMessage('Account created successfully.');
      navigate(postLoginRedirect);
    } catch (err: unknown) {
      const msg = sanitizeError(err, 'register');
      setFormMessage(msg);
      clearToasts();
      addToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Admin login keeps its dedicated form and redirect rules inside the shared auth layout.
  if (isAdminLoginRoute) {
    return (
      <AuthFormLayout>
        <SEO title="Admin Login" description="Sign in to QYVORA admin workspace." noindex />
        <p className="sr-only" aria-live="polite">{formMessage}</p>
        {twoFactorToken ? (
          <TwoFactorPrompt
            onSubmit={handleTwoFactorSubmit}
            onBack={handleTwoFactorBack}
            error={twoFactorError}
            busy={isLoading}
          />
        ) : (
        <Card className="p-4 sm:p-8">
          <div className="mb-8">
            <h1 className="type-h1 mb-1 font-bold text-text-primary">Admin sign in</h1>
            <p className="type-body-sm">{"Enter your credentials to continue."}</p>
          </div>

          <form className="space-y-5" onSubmit={handleLoginSubmit} noValidate>
            <div className="space-y-2">
              <label htmlFor="login-email" className="type-label mb-2 block uppercase tracking-[0.12em] text-text-tertiary">{"Email"}</label>
              <Input
                id="login-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder={"operator@qyvora.africa"}
                icon={<Mail className="h-4 w-4 lg:h-5 lg:w-5" />}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="login-password" className="type-label mb-2 block uppercase tracking-[0.12em] text-text-tertiary">{"Password"}</label>
              <PasswordInput
                id="login-password"
                name="password"
                autoComplete="current-password"
                shake={shakePassword}
                onAnimationEnd={() => setShakePassword(false)}
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isLoading} loading={isLoading}>
              {"Sign In"}
            </Button>
          </form>
        </Card>
        )}
      </AuthFormLayout>
    );
  }

  // Student auth - shared form (AuthForm lives at module level so React
  // never remounts it on parent re-renders, which would wipe typed input).
  const authFormProps = {
    mode,
    onModeChange: setMode,
    isLoading,
    shakePassword,
    onShakeEnd: () => setShakePassword(false),
    formMessage,
    fullName,
    selectedHandle,
    onFullNameChange: handleFullNameChange,
    onSuggestionSelect: handleSuggestionSelect,
    handleRef,
    onLoginSubmit: handleLoginSubmit,
    onRegisterSubmit: handleRegisterSubmit,
    redirectTo: postLoginRedirect,
  };

  return (
    <AuthFormLayout>
      <SEO 
        title={mode === 'login' ? 'Login' : 'Register'} 
        description={mode === 'login' 
          ? 'Sign in to your QYVORA account to continue your offensive security training.' 
          : 'Create your QYVORA account to start your offensive security training journey.'
        } 
        noindex 
      />
      {twoFactorToken ? (
        <TwoFactorPrompt
          onSubmit={handleTwoFactorSubmit}
          onBack={handleTwoFactorBack}
          error={twoFactorError}
          busy={isLoading}
        />
      ) : (
        <AuthForm {...authFormProps} />
      )}
    </AuthFormLayout>
  );
};

export default LoginPage;
