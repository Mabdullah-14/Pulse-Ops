import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export const WidgetErrorFallback = ({
    error,
    resetErrorBoundary,
    title = 'Section failed to load',
}) => {
    return (
        <div
            role="alert"
            className="flex w-full min-w-0 flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/70 p-5 text-center"
        >
            <div className="mb-2 grid h-9 w-9 place-items-center rounded-full bg-red-100 text-red-600">
                <AlertTriangle size={18} />
            </div>

            <p className="text-sm font-semibold text-gray-900">{title}</p>

            <p className="mt-1 max-w-md text-xs text-gray-600 break-words">
                {error?.message || 'Unexpected rendering error occurred.'}
            </p>

            <button
                type="button"
                onClick={resetErrorBoundary}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
                <RotateCcw size={13} />
                Try Again
            </button>
        </div>
    );
};