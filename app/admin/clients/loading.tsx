import { AdminPageWrapper } from '@/components/admin-page-wrapper';

const LoadingPage = () => (
  <AdminPageWrapper userName="">
    <div className="animate-pulse space-y-6 min-w-0">
      <div className="flex items-center justify-between gap-4">
        <div className="h-8 w-40 bg-gray-200 rounded" />
        <div className="h-10 w-40 bg-gray-200 rounded-md" />
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 h-10 bg-gray-200 rounded-md" />
          <div className="w-full sm:w-48 h-10 bg-gray-200 rounded-md" />
          <div className="h-10 w-24 bg-gray-200 rounded-md" />
        </div>
      </div>
      <div className="bg-white shadow rounded-lg overflow-hidden min-w-0">
        <div className="border-b border-gray-200 p-4 flex gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-4 w-20 bg-gray-200 rounded" />
          ))}
        </div>
        <div className="divide-y divide-gray-100">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="p-4 flex gap-4">
              <div className="h-5 flex-1 bg-gray-200 rounded" />
              <div className="h-5 w-24 bg-gray-200 rounded" />
              <div className="h-5 w-20 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </AdminPageWrapper>
);

export default LoadingPage;
