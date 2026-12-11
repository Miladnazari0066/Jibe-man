import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f4f8f7] dark:bg-[#0b1513] p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#13221f] border border-[#e3ecea] dark:border-[#233a36] p-6 text-center shadow-sm">
            <h1 className="text-lg font-bold text-[#12332f] dark:text-[#e6f2ef]">
              خطایی رخ داد · Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#6b8480] dark:text-[#8fa9a4] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#0b6b63] text-white text-sm font-semibold hover:bg-[#095952] transition-colors"
            >
              بارگذاری مجدد · Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
