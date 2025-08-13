import React from 'react';
import StepContainer from './StepContainer';
import type { ServerTestingResult, ServerTestResult } from '../../utils/types';

interface TestingStepProps {
  testingResult: ServerTestingResult | null;
  isProcessing: boolean;
  onStartTesting: () => void;
}

const TestingStep: React.FC<TestingStepProps> = ({
  testingResult,
  isProcessing,
  onStartTesting
}) => {
  return (
    <StepContainer
      icon="🧪"
      title="Тестирование сервера"
      description="Автоматическая проверка готовности сервера к работе"
      gradient="bg-gradient-to-r from-purple-500 to-pink-600"
    >
      {testingResult && (
        <div className="max-w-4xl mx-auto">
          <div className="space-y-6">
            {testingResult.tests.map((test: ServerTestResult) => (
              <div key={test.id} className={`rounded-2xl border-2 transition-all duration-300 ${
                test.status === 'passed' ? 'border-green-200 bg-green-50' :
                test.status === 'running' ? 'border-blue-200 bg-blue-50' :
                test.status === 'failed' ? 'border-red-200 bg-red-50' :
                'border-gray-200 bg-gray-50'
              }`}>
                {/* Заголовок теста */}
                <div className="flex items-center p-4 pb-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 font-bold transition-all duration-300 ${
                    test.status === 'passed' ? 'bg-green-500 text-white scale-105' :
                    test.status === 'running' ? 'bg-blue-500 text-white animate-pulse' :
                    test.status === 'failed' ? 'bg-red-500 text-white' :
                    'bg-gray-300 text-gray-600'
                  }`}>
                    {test.status === 'passed' ? '✓' :
                     test.status === 'running' ? '⟳' :
                     test.status === 'failed' ? '✗' : '○'}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg text-gray-900">{test.name}</h4>
                    {test.details && (
                      <p className={`text-sm mt-1 ${
                        test.status === 'passed' ? 'text-green-700' :
                        test.status === 'running' ? 'text-blue-700' :
                        test.status === 'failed' ? 'text-red-700' :
                        'text-gray-600'
                      }`}>
                        {test.details}
                      </p>
                    )}
                  </div>
                  {test.status === 'running' && (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  )}
                </div>

                {/* Логи тестирования */}
                {(test.logs && test.logs.length > 0) && (
                  <div className="px-4 pb-4">
                    <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
                      <div className="flex items-center mb-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                        <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                        <span className="text-gray-400 text-xs ml-2">Лог тестирования</span>
                      </div>
                      <div className="text-cyan-400 space-y-1 max-h-32 overflow-y-auto scrollbar-hide">
                        {test.logs.map((log, logIndex) => (
                          <div key={logIndex} className="flex items-start">
                            <span className="text-gray-500 mr-2 flex-shrink-0">
                              [{String(logIndex + 1).padStart(2, '0')}]
                            </span>
                            <span className={logIndex === test.logs!.length - 1 ? 'animate-pulse' : ''}>
                              {log}
                            </span>
                          </div>
                        ))}
                        {test.status === 'running' && (
                          <div className="flex items-center text-yellow-400 mt-2">
                            <div className="animate-spin rounded-full h-3 w-3 border border-yellow-400 border-t-transparent mr-2"></div>
                            <span className="animate-pulse">Тестирование...</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Результат теста */}
                {test.status === 'passed' && (
                  <div className="px-4 pb-4">
                    <div className="bg-green-100 border border-green-200 rounded-lg p-3">
                      <div className="flex items-center">
                        <span className="text-green-500 text-lg mr-2">✅</span>
                        <div>
                          <p className="text-sm font-medium text-green-900">Тест пройден успешно</p>
                          {test.details && (
                            <p className="text-xs text-green-700 mt-1">{test.details}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Ошибка теста */}
                {test.error && (
                  <div className="px-4 pb-4">
                    <div className="bg-red-100 border border-red-200 rounded-lg p-3">
                      <div className="flex items-center">
                        <span className="text-red-500 text-lg mr-2">❌</span>
                        <div>
                          <p className="text-sm font-medium text-red-900">Тест провалился</p>
                          <p className="text-xs text-red-700 mt-1">{test.error}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {testingResult.overallStatus === 'passed' && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4 text-center">
              <span className="text-green-500 text-2xl block mb-2">🎉</span>
              <h4 className="text-green-900 font-medium">Сервер готов к работе!</h4>
            </div>
          )}

          {testingResult.overallStatus === 'failed' && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 text-center">
              <span className="text-red-500 text-2xl block mb-2">⚠️</span>
              <h4 className="text-red-900 font-medium">Обнаружены проблемы</h4>
              <p className="text-red-700 text-sm mt-2">Устраните указанные проблемы и повторите тестирование</p>
              <button
                onClick={onStartTesting}
                disabled={isProcessing}
                className="mt-4 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Повторное тестирование...
                  </div>
                ) : (
                  'Проверить снова'
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </StepContainer>
  );
};

export default TestingStep;
