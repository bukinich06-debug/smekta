import { AdminPageWrapper } from '@/components/admin-page-wrapper';

const LoadingPage = () => (
  <AdminPageWrapper userName="">
    <div className="animate-pulse space-y-6 min-w-0 overflow-x-hidden">
      <div className="h-8 w-40 bg-gray-200 rounded" />
      <div className="bg-white shadow rounded-lg p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="h-10 w-full lg:flex-1 bg-gray-200 rounded-md" />
          <div className="h-10 w-full lg:w-48 bg-gray-200 rounded-md" />
          <div className="h-10 w-28 bg-gray-200 rounded-md" />
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white shadow rounded-lg p-4 space-y-3">
            <div className="h-4 w-24 bg-gray-200 rounded" />
            <div className="h-8 w-28 bg-gray-200 rounded" />
          </div>
        ))}
      </div>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="h-5 w-64 bg-gray-200 rounded mb-4" />
        <div className="h-72 w-full bg-gray-200 rounded" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {[1, 2].map((i) => (
          <div key={i} className="bg-white shadow rounded-lg p-4 space-y-3">
            <div className="h-5 w-48 bg-gray-200 rounded" />
            <div className="h-40 w-full bg-gray-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  </AdminPageWrapper>
);

export default LoadingPage;
