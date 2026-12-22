import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Apna Kisan Store ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendlyText = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed.error) {
          friendlyText = `${parsed.operationType ? `${parsed.operationType}: ` : ''}${parsed.error}`;
        }
      } catch {
        // Non-JSON error
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAF8] p-6">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E0E8E2] p-8 text-center">
            <h1 className="text-xl font-semibold text-[#12261C]">
              कुछ तकनीकी समस्या आई / Something went wrong
            </h1>
            <p className="mt-3 text-sm text-[#546A5E] break-words">
              {friendlyText}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B6B3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#14532D] transition-colors min-h-[44px]"
            >
              <RefreshCw className="h-4 w-4" />
              पेज फिर से लोड करें / Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
