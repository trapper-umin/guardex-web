import React from 'react';
import StepContainer from './StepContainer';
import type { ServerConnectionData, ServerConnectionResult } from '../../utils/types';

interface ConnectionStepProps {
  connectionForm: ServerConnectionData;
  connectionResult: ServerConnectionResult | null;
  isProcessing: boolean;
  onFormChange: (field: keyof ServerConnectionData, value: string) => void;
  onSubmit: () => void;
}

const ConnectionStep: React.FC<ConnectionStepProps> = ({
  connectionForm,
  connectionResult,
  isProcessing,
  onFormChange,
  onSubmit
}) => {
  return (
    <StepContainer
      icon="🔗"
      title="Подключение к серверу"
      description="Введите данные для подключения к вашему серверу"
      gradient="bg-gradient-to-r from-blue-500 to-indigo-600"
    >
      <div className="max-w-md mx-auto space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            IP-адрес сервера
          </label>
          <input
            type="text"
            value={connectionForm.ip}
            onChange={(e) => onFormChange('ip', e.target.value)}
            placeholder="192.168.1.100"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isProcessing}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Root-пароль
          </label>
          <input
            type="password"
            value={connectionForm.rootPassword}
            onChange={(e) => onFormChange('rootPassword', e.target.value)}
            placeholder="Введите пароль"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isProcessing}
          />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start">
            <span className="text-blue-500 text-lg mr-3 mt-0.5">🔒</span>
            <div>
              <h4 className="text-sm font-medium text-blue-900 mb-1">Безопасность</h4>
              <p className="text-xs text-blue-700">
                Пароль нигде не сохраняется в открытом виде и используется только для настройки соединения.
              </p>
            </div>
          </div>
        </div>

        {connectionResult && !connectionResult.success && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center">
              <span className="text-red-500 text-lg mr-3">❌</span>
              <p className="text-sm text-red-700">{connectionResult.error}</p>
            </div>
          </div>
        )}

        {connectionResult?.success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-center mb-3">
              <span className="text-green-500 text-lg mr-3">✅</span>
              <h4 className="text-sm font-medium text-green-900">Подключение установлено</h4>
            </div>
            <div className="text-xs text-green-700 space-y-1">
              <p><strong>IP:</strong> {connectionResult.serverInfo?.ip}</p>
              <p><strong>ОС:</strong> {connectionResult.serverInfo?.os}</p>
              <p><strong>Регион:</strong> {connectionResult.serverInfo?.region}</p>
              <p><strong>Провайдер:</strong> {connectionResult.serverInfo?.provider}</p>
            </div>
          </div>
        )}

        <button
          onClick={onSubmit}
          disabled={isProcessing || !connectionForm.ip || !connectionForm.rootPassword}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
              Проверка соединения...
            </div>
          ) : (
            'Проверить соединение'
          )}
        </button>
      </div>
    </StepContainer>
  );
};

export default ConnectionStep;
