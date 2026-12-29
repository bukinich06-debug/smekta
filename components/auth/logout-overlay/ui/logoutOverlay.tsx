export const LogoutOverlay = () => (
  <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col items-center justify-center gap-3">
    <div
      className="h-10 w-10 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin"
      aria-hidden
    />
    <p className="text-base font-medium text-gray-700">Выходим...</p>
  </div>
);
