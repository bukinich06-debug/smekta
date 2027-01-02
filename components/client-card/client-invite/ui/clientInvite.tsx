'use client';

import { useState } from 'react';
import { useClientInvite } from '../hooks/useClientInvite';
import { useDisconnectClient } from '../hooks/useDisconnectClient';
import { DisconnectConfirmModal } from './disconnectConfirmModal';

interface IClientInviteProps {
  clientId: number;
  inviteToken: string | null;
  userId: number | null;
  userEmail: string | null;
}

export const ClientInvite = ({ clientId, inviteToken, userId, userEmail }: IClientInviteProps) => {
  const [disconnectedLocally, setDisconnectedLocally] = useState(false);

  const linkedUserId = disconnectedLocally ? null : userId;
  const linkedUserEmail = disconnectedLocally ? null : userEmail;
  const activeToken = disconnectedLocally ? null : inviteToken;

  const { loading, error, inviteUrl, copied, generate, copyToClipboard } = useClientInvite({
    clientId,
    initialToken: activeToken,
  });

  const {
    confirmOpen,
    loading: disconnectLoading,
    error: disconnectError,
    openConfirm,
    closeConfirm,
    confirmDisconnect,
  } = useDisconnectClient({
    clientId,
    onDisconnected: () => setDisconnectedLocally(true),
  });

  const hasActiveInvite = Boolean(activeToken || inviteUrl);

  const getStatus = () => {
    if (linkedUserId && linkedUserEmail) return `Подключён: ${linkedUserEmail}`;
    if (hasActiveInvite) return 'Ссылка выдана, активна';
    return 'Не подключён';
  };

  const showInviteError = error || disconnectError;

  return (
    <div className="bg-white shadow rounded-lg p-6 mt-6">
      <h2 className="text-xl font-semibold mb-4">Доступ заказчика</h2>

      <div className="mb-4">
        <p className="text-sm text-gray-600">
          Статус: <span className="font-medium text-gray-900">{getStatus()}</span>
        </p>
      </div>

      {showInviteError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {showInviteError}
        </div>
      )}

      {linkedUserId ? (
        <button
          type="button"
          onClick={openConfirm}
          disabled={disconnectLoading}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Отключить клиента
        </button>
      ) : (
        <>
          {inviteUrl && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Пригласительная ссылка
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={inviteUrl}
                  readOnly
                  className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-sm"
                />
                <button
                  type="button"
                  onClick={copyToClipboard}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 shrink-0"
                >
                  {copied ? 'Скопировано' : 'Скопировать'}
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? 'Генерация...'
              : hasActiveInvite
                ? 'Сгенерировать новую ссылку'
                : 'Сгенерировать ссылку'}
          </button>
          {hasActiveInvite && (
            <p className="mt-2 text-xs text-gray-500">
              Новая ссылка деактивирует предыдущую.
            </p>
          )}
        </>
      )}

      <DisconnectConfirmModal
        open={confirmOpen}
        loading={disconnectLoading}
        onCancel={closeConfirm}
        onConfirm={confirmDisconnect}
      />
    </div>
  );
};
