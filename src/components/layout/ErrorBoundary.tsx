import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application error boundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-card border border-line rounded-bento p-8 text-center shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted mb-2">
              KORA
            </p>
            <h1 className="font-display text-2xl font-medium text-ink mb-2">
              Something interrupted this view
            </h1>
            <p className="text-sm text-ink-secondary mb-6">
              Reload the page to restore your bag, saved pieces, and current session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-ink text-white text-sm font-semibold hover:bg-ink/90 transition-colors"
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
