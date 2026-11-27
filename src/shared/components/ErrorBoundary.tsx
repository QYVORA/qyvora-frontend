import { Component, type ErrorInfo, type ReactNode } from 'react';
import SystemStatusPage from '@/shared/components/system/SystemStatusPage';
import { PageReadySignal } from './PageLoader';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  scope?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  resetKey: number;
}

class ErrorBoundaryInner extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null, resetKey: 0 };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    const scope = this.props.scope ? `/${this.props.scope}` : '';
    const route =
      typeof window === 'undefined'
        ? 'unknown'
        : `${window.location.pathname}${window.location.search}`;
    const componentStack = (errorInfo.componentStack ?? '').replace(/\s+/g, ' ').trim();
    console.error(
      `[ErrorBoundary${scope}] route=${route} error=${error.name}: ${error.message} stack=${error.stack ?? 'n/a'} componentStack=${componentStack || 'n/a'}`,
    );
  }

  private reset = () => {
    this.setState((prev) => ({
      hasError: false,
      error: null,
      errorInfo: null,
      resetKey: prev.resetKey + 1,
    }));
  };

  render() {
    const { hasError, resetKey } = this.state;
    const { children, fallback } = this.props;

    if (!hasError) {
      return (
        <span key={resetKey} style={{ display: 'contents' }}>
          {children}
        </span>
      );
    }

    if (fallback) return fallback;

    return (
      <>
        <PageReadySignal />
        <SystemStatusPage state="500" onRetry={this.reset} seo={false} />
      </>
    );
  }
}

export default ErrorBoundaryInner;
