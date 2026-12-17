import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught portfolio render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-black px-6 text-center text-[#ffffff]">
        <div className="max-w-md rounded-[16px] border border-[#4d4d4d] bg-[#141416] p-8 space-y-4">
          <p className="font-label text-xs uppercase tracking-[0.2em] text-[#c6c6c6]">
            Display Interrupted
          </p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-[-0.02em]">
            Something went wrong
          </h1>
          <p className="font-sans text-sm leading-relaxed text-[#c6c6c6]">
            A visual component failed to initialize. Reload to restore the portfolio.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[48px] items-center justify-center rounded-[500px] border border-white/25 bg-white/10 px-6 py-2.5 font-label text-xs font-semibold uppercase tracking-[0.16em] text-[#ffffff] transition-colors hover:border-white/50 hover:bg-white/15"
          >
            Reload Portfolio
          </button>
        </div>
      </div>
    );
  }
}
