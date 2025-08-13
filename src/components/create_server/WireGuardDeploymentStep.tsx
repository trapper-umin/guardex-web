import React from 'react';
import StepContainer from './StepContainer';
import type { WireGuardDeploymentResult, WireGuardDeploymentStep as WireGuardStep } from '../../utils/types';

interface WireGuardDeploymentStepProps {
  deploymentResult: WireGuardDeploymentResult | null;
  isProcessing: boolean;
  serverIp: string;
  onDeploy: () => void;
}

const WireGuardDeploymentStep: React.FC<WireGuardDeploymentStepProps> = ({
  deploymentResult,
  isProcessing,
  serverIp,
  onDeploy
}) => {
  return (
    <StepContainer
      icon="⚙️"
      title="Развертывание WireGuard"
      description={`Готовы ли вы развернуть WireGuard на сервере с IP ${serverIp}?`}
      gradient="bg-gradient-to-r from-green-500 to-emerald-600"
    >
      {!deploymentResult && (
        <div className="max-w-md mx-auto">
          <button
            onClick={onDeploy}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Развертывание...
              </div>
            ) : (
              'Развернуть WireGuard'
            )}
          </button>
        </div>
      )}

      {deploymentResult && (
        <div className="max-w-4xl mx-auto">
          <div className="space-y-6">
            {deploymentResult.steps.map((step: WireGuardStep) => (
              <div key={step.id} className={`rounded-2xl border-2 transition-all duration-300 ${
                step.status === 'completed' ? 'border-green-200 bg-green-50' :
                step.status === 'running' ? 'border-blue-200 bg-blue-50' :
                step.status === 'error' ? 'border-red-200 bg-red-50' :
                'border-gray-200 bg-gray-50'
              }`}>
                {/* Заголовок шага */}
                <div className="flex items-center p-4 pb-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 font-bold transition-all duration-300 ${
                    step.status === 'completed' ? 'bg-green-500 text-white scale-105' :
                    step.status === 'running' ? 'bg-blue-500 text-white animate-pulse' :
                    step.status === 'error' ? 'bg-red-500 text-white' :
                    'bg-gray-300 text-gray-600'
                  }`}>
                    {step.status === 'completed' ? '✓' :
                     step.status === 'running' ? '⟳' :
                     step.status === 'error' ? '✗' : '○'}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg text-gray-900">{step.name}</h4>
                    {step.details && (
                      <p className={`text-sm mt-1 ${
                        step.status === 'completed' ? 'text-green-700' :
                        step.status === 'running' ? 'text-blue-700' :
                        step.status === 'error' ? 'text-red-700' :
                        'text-gray-600'
                      }`}>
                        {step.details}
                      </p>
                    )}
                  </div>
                  {step.status === 'running' && (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  )}
                </div>

                {/* Логи выполнения */}
                {(step.logs && step.logs.length > 0) && (
                  <div className="px-4 pb-4">
                    <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
                      <div className="flex items-center mb-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                        <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                        <span className="text-gray-400 text-xs ml-2">Лог выполнения</span>
                      </div>
                      <div className="text-green-400 space-y-1 max-h-32 overflow-y-auto scrollbar-hide">
                        {step.logs.map((log, logIndex) => (
                          <div key={logIndex} className="flex items-start">
                            <span className="text-gray-500 mr-2 flex-shrink-0">
                              [{String(logIndex + 1).padStart(2, '0')}]
                            </span>
                            <span className={logIndex === step.logs!.length - 1 ? 'animate-pulse' : ''}>
                              {log}
                            </span>
                          </div>
                        ))}
                        {step.status === 'running' && (
                          <div className="flex items-center text-yellow-400 mt-2">
                            <div className="animate-spin rounded-full h-3 w-3 border border-yellow-400 border-t-transparent mr-2"></div>
                            <span className="animate-pulse">Выполнение...</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Ошибка */}
                {step.error && (
                  <div className="px-4 pb-4">
                    <div className="bg-red-100 border border-red-200 rounded-lg p-3">
                      <div className="flex items-center">
                        <span className="text-red-500 text-lg mr-2">⚠️</span>
                        <p className="text-sm text-red-700">{step.error}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {deploymentResult.success && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4 text-center">
              <span className="text-green-500 text-2xl block mb-2">🎉</span>
              <h4 className="text-green-900 font-medium">WireGuard успешно установлен!</h4>
            </div>
          )}

          {deploymentResult.error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 text-center">
              <span className="text-red-500 text-2xl block mb-2">❌</span>
              <h4 className="text-red-900 font-medium mb-2">Ошибка развертывания</h4>
              <p className="text-red-700 text-sm mb-4">{deploymentResult.error}</p>
              <button
                onClick={onDeploy}
                disabled={isProcessing}
                className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Повторная попытка...
                  </div>
                ) : (
                  'Повторить попытку'
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </StepContainer>
  );
};

export default WireGuardDeploymentStep;
