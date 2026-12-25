interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#0F1B2D]/95 border border-[#E8C56E]/50 text-[#F1F5F9] text-sm font-semibold shadow-2xl transition-all duration-200 pointer-events-none no-print ${
        message ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      {message ?? ''}
    </div>
  );
}
