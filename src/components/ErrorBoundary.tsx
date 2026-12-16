import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('1BANK ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while loading this section.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = parsed.error.includes('permission')
            ? 'Access restricted by security policy. Please sign in with an authorized account.'
            : parsed.error;
        }
      } catch {
        friendly = this.state.message || friendly;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFF7FA] dark:bg-[#160711] px-6">
          <div className="max-w-md w-full card-3d bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/60 rounded-2xl p-8 text-center">
            <h2 className="font-display text-xl font-bold text-[#2A0D1E] dark:text-white mb-2">
              Unable to Complete Request
            </h2>
            <p className="text-sm text-[#643B52] dark:text-pink-100/80 mb-6">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold"
            >
              Return to Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
