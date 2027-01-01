import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Application error boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08090B] text-[#EAE7E0] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#34343A] bg-[#111216] p-8 text-center space-y-4">
            <h1 className="text-3xl font-serif-accent font-normal">
              Workspace <span className="italic text-[#C7A878]">interrupted</span>
            </h1>
            <p className="text-sm text-[#96969B] leading-relaxed">
              Your saved invoices remain safely stored in your browser. Reload the page to
              resume editing in Ledgerlux.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full bg-[#C7A878] text-[#08090B] text-sm font-medium hover:brightness-110 transition-all cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
