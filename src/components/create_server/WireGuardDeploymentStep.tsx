import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Tooltip from '@radix-ui/react-tooltip';
import {
  Settings,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  AlertCircle,
  Info,
  Wifi,
  RotateCcw,
  Copy,
  Check
} from 'lucide-react';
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
  const [copiedLogs, setCopiedLogs] = useState(false);

  // Функция для копирования логов в буфер обмена
  const copyLogs = async (logs: string[]) => {
    try {
      await navigator.clipboard.writeText(logs.join('\n'));
      setCopiedLogs(true);
      setTimeout(() => setCopiedLogs(false), 2000);
    } catch (err) {
      console.error('Failed to copy logs:', err);
    }
  };

  // Функция для получения иконки статуса
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  // Функция для получения цвета статуса
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-green-200 bg-green-50';
      case 'running':
        return 'border-blue-200 bg-blue-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  // Функция для получения цвета текста статуса
  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-700';
      case 'running':
        return 'text-blue-700';
      case 'error':
        return 'text-red-700';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <Tooltip.Provider delayDuration={300}>
      <StepContainer
        icon={<Settings className="w-6 h-6" />}
        title="Развертывание WireGuard"
        description={`Готовы ли вы развернуть WireGuard на сервере с IP ${serverIp}?`}
        gradient="bg-gradient-to-r from-green-500 to-emerald-600"
      >
        <motion.div 
          className="max-w-4xl mx-auto space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {!deploymentResult && (
            <motion.div 
              className="max-w-md mx-auto"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <motion.button
                onClick={onDeploy}
                disabled={isProcessing}
                whileHover={{ scale: isProcessing ? 1 : 1.02 }}
                whileTap={{ scale: isProcessing ? 1 : 0.98 }}
                className="w-full relative overflow-hidden bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:cursor-not-allowed"
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 1, repeat: Infinity, delay: 1, repeatDelay: 2 }}
                />
                <div className="relative flex items-center justify-center space-x-2">
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Развертывание...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      <span>Развернуть WireGuard</span>
                    </>
                  )}
                </div>
              </motion.button>
            </motion.div>
          )}

          {deploymentResult && (
            <motion.div 
              className="space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {/* Прогресс развертывания */}
              <motion.div 
                className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-start space-x-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Wifi className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-blue-900 mb-2">Прогресс развертывания</h4>
                    <p className="text-sm text-blue-700 mb-4">
                      Отслеживайте процесс установки и настройки WireGuard на вашем сервере
                    </p>
                    
                    {/* Общий прогресс */}
                    <div className="w-full bg-blue-200 rounded-full h-3 mb-4">
                      <motion.div
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ 
                          width: `${deploymentResult.steps.filter(s => s.status === 'completed').length / deploymentResult.steps.length * 100}%` 
                        }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                      />
                    </div>
                    
                    <div className="text-sm text-blue-700">
                      {deploymentResult.steps.filter(s => s.status === 'completed').length} из {deploymentResult.steps.length} шагов завершено
                      {deploymentResult.steps.filter(s => s.status === 'running').length > 0 && (
                        <span className="ml-2 text-blue-600">
                          • {deploymentResult.steps.filter(s => s.status === 'running').length} выполняется
                        </span>
                      )}
                      {deploymentResult.steps.filter(s => s.status === 'error').length > 0 && (
                        <span className="ml-2 text-red-600">
                          • {deploymentResult.steps.filter(s => s.status === 'error').length} с ошибками
                        </span>
                      )}
                    </div>
                    
                    {/* Текущий активный шаг */}
                    {deploymentResult.steps.filter(s => s.status === 'running').length > 0 && (
                      <div className="text-xs text-blue-600 mt-2">
                        Текущий шаг: {deploymentResult.steps.find(s => s.status === 'running')?.name}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

                             {/* Шаги развертывания */}
               <div className="space-y-4">
                 {deploymentResult.steps.map((step: WireGuardStep, index: number) => (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className={`rounded-2xl border-2 transition-all duration-300 ${getStatusColor(step.status)}`}
                  >
                    {/* Заголовок шага */}
                    <div className="flex items-center p-4 pb-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 transition-all duration-300 ${
                        step.status === 'completed' ? 'bg-green-100 text-green-600' :
                        step.status === 'running' ? 'bg-blue-100 text-blue-600' :
                        step.status === 'error' ? 'bg-red-100 text-red-600' :
                        'bg-gray-100 text-gray-500'
                      }`}>
                        {getStatusIcon(step.status)}
                      </div>
                                             <div className="flex-1">
                         <h4 className="font-semibold text-lg text-gray-900">{step.name}</h4>
                         
                  </div>
                  <div className="flex items-center space-x-2">
                    {step.status === 'running' && (
                      <motion.div
                        className="flex items-center space-x-2 text-blue-600 text-sm"
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Выполняется...</span>
                      </motion.div>
                    )}
                    {step.status === 'completed' && (
                      <motion.div
                        className="flex items-center space-x-2 text-green-600 text-sm"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Завершено</span>
                      </motion.div>
                    )}
                  </div>
                    </div>

                                         {/* Логи выполнения */}
                     {(step.logs && step.logs.length > 0) && (
                       <motion.div 
                         className="px-4 pb-4"
                         initial={{ opacity: 0, height: 0 }}
                         animate={{ opacity: 1, height: 'auto' }}
                         transition={{ duration: 0.3 }}
                       >

                        <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                              <span className="text-gray-400 text-xs ml-2">Лог выполнения</span>
                            </div>
                            <Tooltip.Root>
                              <Tooltip.Trigger asChild>
                                <motion.button
                                  type="button"
                                  onClick={() => copyLogs(step.logs!)}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  className="p-1.5 rounded-md bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-colors"
                                >
                                  {copiedLogs ? (
                                    <Check className="w-4 h-4" />
                                  ) : (
                                    <Copy className="w-4 h-4" />
                                  )}
                                </motion.button>
                              </Tooltip.Trigger>
                              <Tooltip.Portal>
                                <Tooltip.Content
                                  className="px-3 py-2 text-xs bg-gray-900 text-white rounded-lg z-50"
                                  sideOffset={5}
                                >
                                  {copiedLogs ? 'Скопировано!' : 'Копировать логи'}
                                  <Tooltip.Arrow className="fill-gray-900" />
                                </Tooltip.Content>
                              </Tooltip.Portal>
                            </Tooltip.Root>
                          </div>
                          <div className="text-green-400 space-y-1 max-h-40 overflow-y-auto scrollbar-hide">
                            {step.logs.map((log, logIndex) => (
                              <motion.div 
                                key={logIndex} 
                                className="flex items-start"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: logIndex * 0.05 }}
                              >
                                <span className="text-gray-500 mr-2 flex-shrink-0">
                                  [{String(logIndex + 1).padStart(2, '0')}]
                                </span>
                                <span className={`${
                                  logIndex === step.logs!.length - 1 && step.status === 'running' 
                                    ? 'animate-pulse text-yellow-400' 
                                    : 'text-green-400'
                                }`}>
                                  {log}
                                </span>
                              </motion.div>
                            ))}
                            {step.status === 'running' && (
                              <motion.div 
                                className="flex items-center text-yellow-400 mt-2"
                                animate={{ opacity: [1, 0.5, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                              >
                                <Loader2 className="w-3 h-3 animate-spin mr-2" />
                                <span>Выполнение...</span>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Ошибка */}
                    {step.error && (
                      <motion.div 
                        className="px-4 pb-4"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="bg-red-100 border border-red-200 rounded-lg p-3">
                          <div className="flex items-center">
                            <AlertCircle className="w-4 h-4 text-red-500 mr-2" />
                            <p className="text-sm text-red-700">{step.error}</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Результат развертывания */}
              <AnimatePresence mode="wait">
                {deploymentResult.success && (
                  <motion.div 
                    className="mt-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 text-center"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30, delay: 0.2 }}
                    >
                      <span className="text-green-500 text-4xl block mb-3">🎉</span>
                    </motion.div>
                    <h4 className="text-green-900 font-semibold text-xl mb-2">WireGuard успешно установлен!</h4>
                    <p className="text-green-700 text-sm">
                      Ваш VPN сервер готов к использованию. Теперь вы можете настроить клиентские устройства.
                    </p>
                  </motion.div>
                )}

                                 {(deploymentResult.error || (deploymentResult.steps && deploymentResult.steps.some(s => s.status === 'error'))) && (
                   <motion.div 
                     className="mt-6 bg-gradient-to-br from-red-50 to-pink-50 border border-red-200 rounded-2xl p-6 text-center"
                     initial={{ opacity: 0, scale: 0.95 }}
                     animate={{ opacity: 1, scale: 1 }}
                     transition={{ duration: 0.3 }}
                   >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30, delay: 0.2 }}
                    >
                      <span className="text-red-500 text-4xl block mb-3">❌</span>
                    </motion.div>
                                         <h4 className="text-red-900 font-semibold text-xl mb-2">Ошибка развертывания</h4>
                     <p className="text-red-700 text-sm mb-6 max-w-md mx-auto">
                       {deploymentResult.error || 'Произошла ошибка при развертывании WireGuard'}
                     </p>
                    <motion.button
                      onClick={onDeploy}
                      disabled={isProcessing}
                      whileHover={{ scale: isProcessing ? 1 : 1.05 }}
                      whileTap={{ scale: isProcessing ? 1 : 0.95 }}
                      className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium py-3 px-8 rounded-xl transition-all duration-200 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                    >
                      {isProcessing ? (
                        <div className="flex items-center space-x-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Повторная попытка...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <RotateCcw className="w-4 h-4" />
                          <span>Повторить попытку</span>
                        </div>
                      )}
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Информация о развертывании */}
              <motion.div 
                className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start space-y-3 sm:space-y-0 sm:space-x-4">
                  <div className="p-2 bg-gray-200 rounded-lg self-start">
                    <Info className="w-5 h-5 text-gray-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Информация о развертывании</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 bg-white rounded-lg space-y-1 sm:space-y-0">
                        <span className="text-gray-500">Статус:</span>
                                                 <span className={`font-semibold ${
                           deploymentResult.success ? 'text-green-600' : 
                           (deploymentResult.error || deploymentResult.steps?.some(s => s.status === 'error')) ? 'text-red-600' : 'text-blue-600'
                         }`}>
                           {deploymentResult.success ? 'Успешно' : 
                            (deploymentResult.error || deploymentResult.steps?.some(s => s.status === 'error')) ? 'Ошибка' : 'В процессе'}
                         </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 bg-white rounded-lg space-y-1 sm:space-y-0">
                        <span className="text-gray-500">Шагов:</span>
                        <span className="font-semibold text-gray-900">
                          {deploymentResult.steps.length}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 bg-white rounded-lg space-y-1 sm:space-y-0">
                        <span className="text-gray-500">Завершено:</span>
                        <span className="font-semibold text-gray-900">
                          {deploymentResult.steps.filter(s => s.status === 'completed').length}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 bg-white rounded-lg space-y-1 sm:space-y-0">
                        <span className="text-gray-500">С ошибками:</span>
                        <span className="font-semibold text-gray-900">
                          {deploymentResult.steps.filter(s => s.status === 'error').length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      </StepContainer>
    </Tooltip.Provider>
  );
};

export default WireGuardDeploymentStep;
