import { ClientCabinetShell } from '@/components/client-cabinet';

const LoadingPage = () => (
  <ClientCabinetShell userName="">
    <div className="animate-pulse space-y-6 min-w-0">
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <div className="h-6 w-56 bg-gray-200 rounded" />
        <div className="h-4 w-72 bg-gray-200 rounded" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-20 bg-gray-200 rounded" />
              <div className="h-6 w-28 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="border-b border-gray-200 flex gap-2 px-4 py-3 overflow-x-auto">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-8 w-20 bg-gray-200 rounded shrink-0" />
          ))}
        </div>
        <div className="p-6 space-y-3">
          <div className="h-5 w-40 bg-gray-200 rounded" />
          <div className="h-32 w-full bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  </ClientCabinetShell>
);

export default LoadingPage;
