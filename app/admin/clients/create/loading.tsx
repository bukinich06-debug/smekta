import { AdminPageWrapper } from '@/components/admin-page-wrapper';

const LoadingPage = () => (
  <AdminPageWrapper userName="">
    <div className="animate-pulse max-w-2xl space-y-6 min-w-0">
      <div className="h-8 w-48 bg-gray-200 rounded" />
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-28 bg-gray-200 rounded" />
            <div className="h-10 w-full bg-gray-200 rounded-md" />
          </div>
        ))}
        <div className="h-10 w-36 bg-gray-200 rounded-md" />
      </div>
    </div>
  </AdminPageWrapper>
);

export default LoadingPage;
