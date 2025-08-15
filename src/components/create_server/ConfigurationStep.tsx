import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Tooltip from '@radix-ui/react-tooltip';
import {
  Settings,
  Network,
  Server,
  Play,
  Router,
  Wifi,
  Hash,
  Globe2,
  RefreshCw,
  Info,
  CheckCircle2,
  Clock,
  Sparkles,
  Database,
  RotateCcw,
  XCircle,
  Link,
  Zap,
  Copy,
  Check
} from 'lucide-react';
import StepContainer from './StepContainer';
import type { VpnProtocolConfig, WireGuardConfig } from '../../utils/types';
import wireguardIcon from '../../assets/icons/wireguard.svg';
import openvpnIcon from '../../assets/icons/openvpn.svg';
import type { ServerConnectionData } from '../../utils/types'; // Добавляю данные подключения

interface ConfigurationStepProps {
  protocolConfig: VpnProtocolConfig | null;
  isProcessing: boolean;
  serverIp?: string;
  connectionData: ServerConnectionData; // Добавляю данные подключения
  onConfigChange: (config: VpnProtocolConfig) => void;
  onSubmit: () => void;
}

// Базовая конфигурация WireGuard (endpoint будет генерироваться автоматически)
const baseWireGuardConfig = {
  listenPort: 51820,
  network: {
    cidr: "10.8.0.0/24"
  },
  serverAddress: "10.8.0.1/24",
  dns: ["1.1.1.1", "8.8.8.8"],
  routing: {
    allowInternet: true
  }
};

const ConfigurationStep: React.FC<ConfigurationStepProps> = ({
  protocolConfig,
  isProcessing,
  serverIp,
  connectionData, // Добавляю в деструктуризацию
  onConfigChange,
  onSubmit
}) => {
  const [useDefaultConfig, setUseDefaultConfig] = useState(true);
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);

  // Функция для автоматического формирования endpoint
  const generateEndpoint = (port: number) => {
    // Используем IP из данных подключения, если serverIp недоступен
    const ip = serverIp || connectionData?.ssh?.host;
    if (!ip) return 'vpn.example.com:51820';
    return `${ip}:${port}`;
  };

  // Функция для копирования endpoint в буфер обмена
  const copyEndpoint = async () => {
    const endpoint = currentConfig.wg?.endpoint || '';
    try {
      await navigator.clipboard.writeText(endpoint);
      setCopiedEndpoint(true);
      setTimeout(() => setCopiedEndpoint(false), 2000);
    } catch (err) {
      console.error('Failed to copy endpoint:', err);
    }
  };

  // Создаем стандартную конфигурацию с автогенерацией endpoint
  const defaultWireGuardConfig: WireGuardConfig = {
    ...baseWireGuardConfig,
    endpoint: generateEndpoint(baseWireGuardConfig.listenPort)
  };

  // Текущая конфигурация или стандартная
  const currentConfig = protocolConfig || {
    protocol: 'wireguard' as const,
    wg: defaultWireGuardConfig
  };

  const handleProtocolChange = (protocol: 'wireguard' | 'openvpn') => {
    if (protocol === 'wireguard') {
      onConfigChange({
        protocol: 'wireguard',
        wg: useDefaultConfig ? defaultWireGuardConfig : currentConfig.wg || defaultWireGuardConfig
      });
    }
  };

  const handleConfigModeChange = (isDefault: boolean) => {
    setUseDefaultConfig(isDefault);
    
    if (isDefault) {
      onConfigChange({
        protocol: 'wireguard',
        wg: {
          ...defaultWireGuardConfig,
          endpoint: generateEndpoint(defaultWireGuardConfig.listenPort)
        }
      });
    } else {
      // При переключении в ручной режим передаем пустую конфигурацию
      onConfigChange({
        protocol: 'wireguard',
        wg: {
          listenPort: 0,
          network: {
            cidr: ""
          },
          serverAddress: "",
          endpoint: generateEndpoint(0),
          dns: [""],
          routing: {
            allowInternet: false
          }
        }
      });
    }
  };

  const handleWireGuardConfigChange = (field: string, value: any) => {
    if (!currentConfig.wg) return;

    // Сначала отключаем режим по умолчанию
    if (useDefaultConfig) {
      setUseDefaultConfig(false);
    }

    const newConfig = { ...currentConfig.wg };
    
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      if (parent === 'network' && child === 'cidr') {
        newConfig.network = { ...newConfig.network, cidr: value };
      } else if (parent === 'routing' && child === 'allowInternet') {
        newConfig.routing = { ...newConfig.routing, allowInternet: value };
      }
    } else {
      (newConfig as any)[field] = value;
    }

    // Автоматически обновляем endpoint при изменении порта
    if (field === 'listenPort') {
      newConfig.endpoint = generateEndpoint(value);
    }

    onConfigChange({
      ...currentConfig,
      wg: newConfig
    });
  };

  const handleDnsChange = (index: number, value: string) => {
    if (!currentConfig.wg) return;
    
    // Сначала отключаем режим по умолчанию
    if (useDefaultConfig) {
      setUseDefaultConfig(false);
    }
    
    const newDns = [...currentConfig.wg.dns];
    newDns[index] = value;
    
    onConfigChange({
      ...currentConfig,
      wg: {
        ...currentConfig.wg,
        dns: newDns
      }
    });
  };

  const addDnsServer = () => {
    if (!currentConfig.wg || currentConfig.wg.dns.length >= 4) return;
    
    // Сначала отключаем режим по умолчанию
    if (useDefaultConfig) {
      setUseDefaultConfig(false);
    }
    
    onConfigChange({
      ...currentConfig,
      wg: {
        ...currentConfig.wg,
        dns: [...currentConfig.wg.dns, '']
      }
    });
  };

  const removeDnsServer = (index: number) => {
    if (!currentConfig.wg) return;
    
    // Сначала отключаем режим по умолчанию
    if (useDefaultConfig) {
      setUseDefaultConfig(false);
    }
    
    const newDns = currentConfig.wg.dns.filter((_, i) => i !== index);
    
    // Если удаляем последний DNS сервер, оставляем один пустой
    const finalDns = newDns.length === 0 ? [''] : newDns;
    
    onConfigChange({
      ...currentConfig,
      wg: {
        ...currentConfig.wg,
        dns: finalDns
      }
    });
  };

  const resetToDefault = () => {
    handleConfigModeChange(true);
  };

  const isFormValid = () => {
    if (!currentConfig.wg) return false;
    
    // В режиме по умолчанию форма всегда валидна
    if (useDefaultConfig) return true;
    
    // В ручном режиме проверяем ключевые поля
    return (
      currentConfig.wg.listenPort > 0 &&
      currentConfig.wg.network.cidr.trim() !== '' &&
      currentConfig.wg.dns.length > 0 &&
      currentConfig.wg.dns.some(dns => dns.trim() !== '')
    );
  };

  // Функция для отправки данных на бек
  const handleSubmit = async () => {
    if (!isFormValid() || !connectionData) return;
    
    try {
      // Просто вызываем onSubmit для перехода к следующему шагу
      // Данные будут отправлены на шаге 3 при нажатии кнопки "Развернуть WireGuard"
      onSubmit();
      
    } catch (error) {
      console.error('Ошибка при переходе к следующему шагу:', error);
    }
  };

  return (
    <Tooltip.Provider delayDuration={300}>
      <StepContainer
        icon={<Settings className="w-6 h-6" />}
        title="Настройка протокола"
        description="Выберите и настройте VPN протокол для вашего сервера"
        gradient="bg-gradient-to-r from-purple-500 to-pink-600"
      >
        <motion.div 
          className="max-w-4xl mx-auto space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Выбор протокола */}
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Network className="w-5 h-5 text-purple-600" />
              <span>Выберите VPN протокол</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* WireGuard */}
              <motion.button
                type="button"
                onClick={() => handleProtocolChange('wireguard')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative overflow-hidden p-6 border-2 rounded-2xl text-left transition-all ${
                  currentConfig.protocol === 'wireguard'
                    ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 shadow-xl shadow-purple-100'
                    : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50'
                }`}
                disabled={isProcessing}
              >
                {currentConfig.protocol === 'wireguard' && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-purple-400/10 to-pink-400/10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  />
                )}
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${
                      currentConfig.protocol === 'wireguard'
                        ? 'bg-purple-100 text-purple-600'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      <img src={wireguardIcon} alt="WireGuard" className="w-8 h-8" />
                    </div>
                    {currentConfig.protocol === 'wireguard' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </motion.div>
                    )}
                  </div>
                  <h4 className={`text-lg font-bold mb-2 ${
                    currentConfig.protocol === 'wireguard' ? 'text-purple-900' : 'text-gray-800'
                  }`}>WireGuard</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Современный, быстрый и безопасный VPN протокол нового поколения
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-700 font-medium">Высокая производительность</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-700 font-medium">Легкая настройка</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-700 font-medium">Минимальная задержка</span>
                    </div>
                  </div>
                </div>
              </motion.button>

              {/* OpenVPN (недоступен) */}
              <motion.div
                className="relative overflow-hidden p-6 border-2 border-gray-200 rounded-2xl bg-gray-50 cursor-not-allowed opacity-60"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 0.6, scale: 1 }}
                transition={{ delay: 0.15 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-gray-300/20 to-gray-400/20" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-xl bg-gray-200 text-gray-500">
                      <img src={openvpnIcon} alt="OpenVPN" className="w-8 h-8" />
                    </div>
                    <div className="flex items-center space-x-1 px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                      <Clock className="w-3 h-3" />
                      <span>Скоро</span>
                    </div>
                  </div>
                  <h4 className="text-lg font-bold mb-2 text-gray-700">OpenVPN</h4>
                  <p className="text-sm text-gray-500 mb-4">
                    Классический, проверенный временем VPN протокол
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <span className="text-gray-500">Широкая совместимость</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <span className="text-gray-500">Гибкая настройка</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <span className="text-gray-500">Проверенная безопасность</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Настройки WireGuard */}
          <AnimatePresence>
            {currentConfig.protocol === 'wireguard' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Переключатель стандартной конфигурации */}
                <motion.div 
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-start space-x-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Sparkles className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-blue-900 mb-2">Режим конфигурации</h4>
                      <p className="text-sm text-blue-700 mb-4">
                        Выберите, хотите ли вы использовать рекомендуемые настройки или настроить всё самостоятельно.
                      </p>
                      
                                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                         <motion.button
                           type="button"
                           onClick={() => handleConfigModeChange(true)}
                           whileHover={{ scale: 1.02 }}
                           whileTap={{ scale: 0.98 }}
                           className={`p-3 sm:p-4 border-2 rounded-xl text-left transition-all ${
                             useDefaultConfig
                               ? 'border-blue-500 bg-white shadow-lg'
                               : 'border-blue-200 bg-blue-50/50 hover:bg-white'
                           }`}
                           disabled={isProcessing}
                         >
                           <div className="flex items-center space-x-2 sm:space-x-3">
                             <div className={`p-1.5 sm:p-2 rounded-lg flex-shrink-0 ${
                               useDefaultConfig ? 'bg-blue-100 text-blue-600' : 'bg-blue-200 text-blue-500'
                             }`}>
                               <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                             </div>
                             <div className="min-w-0 flex-1">
                               <div className="font-semibold text-blue-900 text-sm sm:text-base">Рекомендуемые настройки</div>
                               <div className="text-xs text-blue-700 hidden sm:block">Оптимально для большинства случаев</div>
                             </div>
                           </div>
                         </motion.button>

                         <motion.button
                           type="button"
                           onClick={() => handleConfigModeChange(false)}
                           whileHover={{ scale: 1.02 }}
                           whileTap={{ scale: 0.98 }}
                           className={`p-3 sm:p-4 border-2 rounded-xl text-left transition-all ${
                             !useDefaultConfig
                               ? 'border-blue-500 bg-white shadow-lg'
                               : 'border-blue-200 bg-blue-50/50 hover:bg-white'
                           }`}
                           disabled={isProcessing}
                         >
                           <div className="flex items-center space-x-2 sm:space-x-3">
                             <div className={`p-1.5 sm:p-2 rounded-lg flex-shrink-0 ${
                               !useDefaultConfig ? 'bg-blue-100 text-blue-600' : 'bg-blue-200 text-blue-500'
                             }`}>
                               <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                             </div>
                             <div className="min-w-0 flex-1">
                               <div className="font-semibold text-blue-900 text-sm sm:text-base">Ручная настройка</div>
                               <div className="text-xs text-blue-700 hidden sm:block">Полный контроль параметров</div>
                             </div>
                           </div>
                         </motion.button>
                       </div>
                    </div>
                  </div>
                </motion.div>

                {/* Основные настройки WireGuard */}
                <motion.div 
                  className="space-y-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 }}
                >
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                    <Database className="w-5 h-5 text-gray-600" />
                    <span>Конфигурация WireGuard</span>
                    {!useDefaultConfig && (
                      <Tooltip.Root>
                        <Tooltip.Trigger asChild>
                          <button
                            type="button"
                            onClick={resetToDefault}
                            className="p-1 rounded-md hover:bg-gray-100 transition-colors"
                            disabled={isProcessing}
                          >
                            <RotateCcw className="w-4 h-4 text-gray-500" />
                          </button>
                        </Tooltip.Trigger>
                        <Tooltip.Portal>
                          <Tooltip.Content
                            className="px-3 py-2 text-xs bg-gray-900 text-white rounded-lg z-50"
                            sideOffset={5}
                          >
                            Сбросить к стандартным настройкам
                            <Tooltip.Arrow className="fill-gray-900" />
                          </Tooltip.Content>
                        </Tooltip.Portal>
                      </Tooltip.Root>
                    )}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Порт */}
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                        <Hash className="w-4 h-4 text-gray-500" />
                        <span>UDP порт</span>
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>
                            <button
                              type="button"
                              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                            >
                              <Info className="w-3.5 h-3.5 text-gray-500" />
                            </button>
                          </Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content
                              className="max-w-xs px-4 py-3 text-sm bg-white rounded-xl shadow-xl border border-gray-100 z-50"
                              sideOffset={5}
                            >
                              <p className="text-gray-700">
                                Порт, на котором WireGuard будет слушать входящие соединения. Стандартный порт 51820.
                              </p>
                              <Tooltip.Arrow className="fill-white" />
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          value={currentConfig.wg?.listenPort === 0 ? '' : currentConfig.wg?.listenPort || ''}
                          onChange={(e) => handleWireGuardConfigChange('listenPort', parseInt(e.target.value) || 0)}
                          placeholder="51820"
                          className={`w-full px-4 py-3 pl-10 bg-white border-2 rounded-xl text-gray-800 placeholder-gray-400 transition-all duration-200 ${
                            useDefaultConfig 
                              ? 'border-gray-200 bg-gray-50 cursor-not-allowed' 
                              : 'border-gray-200 hover:border-gray-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-100'
                          }`}
                          disabled={useDefaultConfig || isProcessing}
                          min="1"
                          max="65535"
                        />
                        <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                    </div>

                    {/* Endpoint - автоматически генерируемое поле */}
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                        <Link className="w-4 h-4 text-blue-500" />
                        <span>Публичный адрес</span>
                        <div className="flex items-center space-x-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                          <Zap className="w-3 h-3" />
                          <span>Авто</span>
                        </div>
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>
                            <button
                              type="button"
                              className="p-1 rounded-full hover:bg-blue-50 transition-colors"
                            >
                              <Info className="w-3.5 h-3.5 text-blue-500" />
                            </button>
                          </Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content
                              className="max-w-xs px-4 py-3 text-sm bg-white rounded-xl shadow-xl border border-gray-100 z-50"
                              sideOffset={5}
                            >
                              <p className="text-gray-700">
                                Адрес автоматически формируется из IP сервера ({serverIp || connectionData?.ssh?.host || 'неизвестен'}) и UDP порта. 
                                Клиенты будут использовать этот адрес для подключения.
                              </p>
                              <Tooltip.Arrow className="fill-white" />
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      </label>
                      <div className="relative">
                        <div className="w-full px-4 py-3 pl-10 pr-12 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl text-gray-800 font-medium">
                          {currentConfig.wg?.endpoint || generateEndpoint(currentConfig.wg?.listenPort || 51820)}
                        </div>
                        <Link className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-500" />
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>
                            <motion.button
                              type="button"
                              onClick={copyEndpoint}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1.5 rounded-md bg-blue-100 hover:bg-blue-200 text-blue-600 transition-colors"
                            >
                              {copiedEndpoint ? (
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
                              {copiedEndpoint ? 'Скопировано!' : 'Копировать адрес'}
                              <Tooltip.Arrow className="fill-gray-900" />
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      </div>
                    </div>

                    {/* Подсеть */}
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                        <Network className="w-4 h-4 text-gray-500" />
                        <span>VPN подсеть</span>
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>
                            <button
                              type="button"
                              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                            >
                              <Info className="w-3.5 h-3.5 text-gray-500" />
                            </button>
                          </Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content
                              className="max-w-xs px-4 py-3 text-sm bg-white rounded-xl shadow-xl border border-gray-100 z-50"
                              sideOffset={5}
                            >
                              <p className="text-gray-700">
                                Внутренняя подсеть VPN в формате CIDR. Клиенты получат адреса из этой подсети.
                              </p>
                              <Tooltip.Arrow className="fill-white" />
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={currentConfig.wg?.network.cidr || ''}
                          onChange={(e) => handleWireGuardConfigChange('network.cidr', e.target.value)}
                          placeholder="10.8.0.0/24"
                          className={`w-full px-4 py-3 pl-10 bg-white border-2 rounded-xl text-gray-800 placeholder-gray-400 transition-all duration-200 ${
                            useDefaultConfig 
                              ? 'border-gray-200 bg-gray-50 cursor-not-allowed' 
                              : 'border-gray-200 hover:border-gray-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-100'
                          }`}
                          disabled={useDefaultConfig || isProcessing}
                        />
                        <Network className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                    </div>

                    {/* Адрес сервера */}
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                        <Server className="w-4 h-4 text-gray-500" />
                        <span>Адрес сервера</span>
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>
                            <button
                              type="button"
                              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                            >
                              <Info className="w-3.5 h-3.5 text-gray-500" />
                            </button>
                          </Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content
                              className="max-w-xs px-4 py-3 text-sm bg-white rounded-xl shadow-xl border border-gray-100 z-50"
                              sideOffset={5}
                            >
                              <p className="text-gray-700">
                                IP-адрес сервера в VPN подсети. Обычно это первый адрес из подсети.
                              </p>
                              <Tooltip.Arrow className="fill-white" />
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={currentConfig.wg?.serverAddress || ''}
                          onChange={(e) => handleWireGuardConfigChange('serverAddress', e.target.value)}
                          placeholder="10.8.0.1/24"
                          className={`w-full px-4 py-3 pl-10 bg-white border-2 rounded-xl text-gray-800 placeholder-gray-400 transition-all duration-200 ${
                            useDefaultConfig 
                              ? 'border-gray-200 bg-gray-50 cursor-not-allowed' 
                              : 'border-gray-200 hover:border-gray-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-100'
                          }`}
                          disabled={useDefaultConfig || isProcessing}
                        />
                        <Server className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  </div>

                  {/* DNS серверы */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                        <Globe2 className="w-4 h-4 text-gray-500" />
                        <span>DNS серверы</span>
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>
                            <button
                              type="button"
                              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                            >
                              <Info className="w-3.5 h-3.5 text-gray-500" />
                            </button>
                          </Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content
                              className="max-w-xs px-4 py-3 text-sm bg-white rounded-xl shadow-xl border border-gray-100 z-50"
                              sideOffset={5}
                            >
                              <p className="text-gray-700">
                                DNS серверы, которые будут назначены клиентам VPN для разрешения доменных имён.
                              </p>
                              <Tooltip.Arrow className="fill-white" />
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      </label>
                      
                      {!useDefaultConfig && currentConfig.wg && currentConfig.wg.dns.length < 4 && (
                        <motion.button
                          type="button"
                          onClick={addDnsServer}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex items-center space-x-1 px-3 py-1 text-xs font-medium text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                          disabled={isProcessing}
                        >
                          <Play className="w-3 h-3 rotate-90" />
                          <span>Добавить</span>
                        </motion.button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {currentConfig.wg?.dns.map((dns, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="relative"
                        >
                          <input
                            type="text"
                            value={dns}
                            onChange={(e) => handleDnsChange(index, e.target.value)}
                            placeholder="1.1.1.1"
                            className={`w-full px-4 py-3 pr-12 bg-white border-2 rounded-xl text-gray-800 placeholder-gray-400 transition-all duration-200 ${
                              useDefaultConfig 
                                ? 'border-gray-200 bg-gray-50 cursor-not-allowed' 
                                : 'border-gray-200 hover:border-gray-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-100'
                            }`}
                            disabled={useDefaultConfig || isProcessing}
                          />
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                            {!useDefaultConfig && currentConfig.wg && 
                             (currentConfig.wg.dns.length > 1 || 
                              (currentConfig.wg.dns.length === 1 && currentConfig.wg.dns[0].trim() !== '')) && (
                              <button
                                type="button"
                                onClick={() => removeDnsServer(index)}
                                className="p-1 rounded-md hover:bg-red-100 text-red-500 transition-colors"
                                disabled={isProcessing}
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Маршрутизация */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                      <Router className="w-4 h-4 text-gray-500" />
                      <span>Маршрутизация трафика</span>
                    </label>
                    
                                         <motion.div
                       className={`p-3 sm:p-4 border-2 rounded-xl transition-all ${
                         currentConfig.wg?.routing.allowInternet 
                           ? 'border-green-300 bg-green-50' 
                           : 'border-gray-300 bg-gray-50'
                       }`}
                       whileHover={{ scale: useDefaultConfig ? 1 : 1.01 }}
                     >
                       <label className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 cursor-pointer">
                         <div className="flex items-center space-x-3 sm:space-x-0 sm:flex-col sm:space-y-3">
                           <div className="relative">
                             <input
                               type="checkbox"
                               checked={currentConfig.wg?.routing.allowInternet || false}
                               onChange={(e) => handleWireGuardConfigChange('routing.allowInternet', e.target.checked)}
                               disabled={useDefaultConfig || isProcessing}
                               className="sr-only"
                             />
                             <motion.div
                               className={`w-6 h-6 border-2 rounded-lg flex items-center justify-center transition-all ${
                                 currentConfig.wg?.routing.allowInternet
                                   ? 'border-green-500 bg-green-500'
                                   : 'border-gray-300 bg-white'
                               } ${useDefaultConfig ? 'opacity-50' : 'hover:border-green-400'}`}
                               whileTap={{ scale: 0.9 }}
                             >
                               {currentConfig.wg?.routing.allowInternet && (
                                 <motion.div
                                   initial={{ scale: 0, opacity: 0 }}
                                   animate={{ scale: 1, opacity: 1 }}
                                   transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                 >
                                   <Check className="w-4 h-4 text-white" />
                                 </motion.div>
                               )}
                             </motion.div>
                           </div>
                           <motion.div
                             animate={{
                               scale: currentConfig.wg?.routing.allowInternet ? [1, 1.1, 1] : 1
                             }}
                             transition={{ duration: 0.3 }}
                             className="sm:hidden"
                           >
                             <Wifi className={`w-5 h-5 ${
                               currentConfig.wg?.routing.allowInternet ? 'text-green-600' : 'text-gray-400'
                             }`} />
                           </motion.div>
                         </div>
                         <div className="flex-1 min-w-0">
                           <div className="font-semibold text-gray-900 text-sm sm:text-base">Разрешить доступ в интернет</div>
                           <div className="text-sm text-gray-600 text-xs sm:text-sm">
                             Направлять весь трафик клиентов через VPN сервер
                           </div>
                         </div>
                         <motion.div
                           animate={{
                             scale: currentConfig.wg?.routing.allowInternet ? [1, 1.1, 1] : 1
                           }}
                           transition={{ duration: 0.3 }}
                           className="hidden sm:block"
                         >
                           <Wifi className={`w-5 h-5 ${
                             currentConfig.wg?.routing.allowInternet ? 'text-green-600' : 'text-gray-400'
                           }`} />
                         </motion.div>
                       </label>
                     </motion.div>
                  </div>
                </motion.div>

                {/* Информация о конфигурации */}
                <motion.div 
                  className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-4 sm:p-6"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start space-y-3 sm:space-y-0 sm:space-x-4">
                    <div className="p-2 bg-gray-200 rounded-lg self-start">
                      <Info className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900 mb-3 sm:mb-2">Информация о конфигурации</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-xs text-gray-600">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 sm:p-2 bg-white rounded-lg space-y-1 sm:space-y-0">
                          <span className="text-gray-500">Режим:</span>
                          <span className="font-semibold text-gray-900">
                            {useDefaultConfig ? 'Стандартный' : 'Пользовательский'}
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 sm:p-2 bg-white rounded-lg space-y-1 sm:space-y-0">
                          <span className="text-gray-500">Протокол:</span>
                          <span className="font-semibold text-gray-900">WireGuard</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 sm:p-2 bg-white rounded-lg space-y-1 sm:space-y-0">
                          <span className="text-gray-500">Тип сети:</span>
                          <span className="font-semibold text-gray-900">
                            {!currentConfig.wg?.network.cidr 
                              ? 'Не настроена' 
                              : currentConfig.wg.network.cidr.includes('/24') 
                                ? 'Частная (/24)' 
                                : 'Пользовательская'
                            }
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 sm:p-2 bg-white rounded-lg space-y-1 sm:space-y-0">
                          <span className="text-gray-500">Статус:</span>
                          <span className={`font-semibold ${isFormValid() ? 'text-green-600' : 'text-red-600'}`}>
                            {isFormValid() ? 'Готов' : 'Не готов'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Кнопка продолжения */}
          <motion.button
            onClick={handleSubmit} // Заменяю onSubmit на handleSubmit
            disabled={isProcessing || !isFormValid()}
            whileHover={{ scale: isProcessing || !isFormValid() ? 1 : 1.01 }}
            whileTap={{ scale: isProcessing || !isFormValid() ? 1 : 0.99 }}
            className="w-full relative overflow-hidden bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:cursor-not-allowed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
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
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Сохранение конфигурации...</span>
                </>
              ) : (
                <>
                  <Settings className="w-5 h-5" />
                  <span>Продолжить настройку</span>
                </>
              )}
            </div>
          </motion.button>
        </motion.div>
      </StepContainer>
    </Tooltip.Provider>
  );
};

export default ConfigurationStep;
