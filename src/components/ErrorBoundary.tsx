import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let displayMessage = 'Something went wrong while loading Shubh Lagan.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error) {
        displayMessage = parsed.error.includes('Missing or insufficient permissions')
          ? 'You do not have permission for this action. Please sign in with a verified Google account.'
          : parsed.error;
      }
    } catch {
      if (error.message) {
        displayMessage = error.message;
      }
    }
    return { hasError: true, message: displayMessage };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBFBFD] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-black/5 p-8 shadow-sm text-center">
            <h2 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">
              Unable to complete request
            </h2>
            <p className="mt-3 text-sm text-[#6E6E73] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="mt-6 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#C81E4A] text-white text-sm font-medium hover:bg-[#AE1940] transition-colors cursor-pointer"
            >
              Reload Shubh Lagan
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
