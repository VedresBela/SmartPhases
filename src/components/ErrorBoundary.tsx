import React, { ReactNode } from 'react';
import { ErrorBoundary as ReactErrorBoundary, FallbackProps } from 'react-error-boundary';

interface Props {
  children: ReactNode;
}

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      <div className="max-w-md w-full bg-card border border-border rounded-lg p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-destructive mb-4">Hiba történt</h1>
        <p className="text-muted-foreground mb-6">
          Sajnáljuk, valami hiba történt az alkalmazás futása közben. Kérjük, próbáld meg frissíteni az oldalt.
        </p>
        <button
          onClick={resetErrorBoundary}
          className="glass-btn-primary"
        >
          Oldal frissítése
        </button>
      </div>
    </div>
  );
}

export function ErrorBoundary({ children }: Props) {
  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => window.location.reload()}
    >
      {children}
    </ReactErrorBoundary>
  );
}
