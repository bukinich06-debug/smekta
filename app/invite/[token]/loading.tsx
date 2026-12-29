const LoadingPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
    <div className="max-w-md w-full animate-pulse bg-white shadow rounded-lg p-6 space-y-4">
      <div className="h-7 w-48 bg-gray-200 rounded mx-auto" />
      <div className="h-4 w-full bg-gray-200 rounded" />
      <div className="h-4 w-3/4 bg-gray-200 rounded mx-auto" />
      <div className="space-y-2 pt-2">
        <div className="h-4 w-32 bg-gray-200 rounded" />
        <div className="h-5 w-full bg-gray-200 rounded" />
        <div className="h-4 w-28 bg-gray-200 rounded" />
        <div className="h-5 w-full bg-gray-200 rounded" />
      </div>
      <div className="h-10 w-full bg-gray-200 rounded-md" />
    </div>
  </div>
);

export default LoadingPage;
