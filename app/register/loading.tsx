const LoadingPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
    <div className="max-w-md w-full animate-pulse space-y-6">
      <div className="space-y-3 text-center">
        <div className="mx-auto h-8 w-40 bg-gray-200 rounded" />
        <div className="mx-auto h-4 w-52 bg-gray-200 rounded" />
      </div>
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <div className="h-4 w-16 bg-gray-200 rounded" />
        <div className="h-10 w-full bg-gray-200 rounded-lg" />
        <div className="h-4 w-16 bg-gray-200 rounded" />
        <div className="h-10 w-full bg-gray-200 rounded-lg" />
        <div className="h-4 w-16 bg-gray-200 rounded" />
        <div className="h-10 w-full bg-gray-200 rounded-lg" />
        <div className="h-10 w-full bg-gray-200 rounded-md" />
      </div>
    </div>
  </div>
);

export default LoadingPage;
