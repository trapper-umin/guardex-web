import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Tooltip from '@radix-ui/react-tooltip';
import {
  Server,
  Key,
  Lock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Info,
  ChevronRight,
  Wifi,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Terminal,
  User,
  Globe,
  Hash,
  Eye,
  EyeOff,
  Loader2,
  Edit3,
  RotateCcw
} from 'lucide-react';
import StepContainer from './StepContainer';
import type { ServerConnectionData, ServerConnectionResult } from '../../utils/types';

interface ConnectionStepProps {
  connectionForm: ServerConnectionData;
  connectionResult: ServerConnectionResult | null;
  isProcessing: boolean;
  onFormChange: (field: string, value: any) => void;
  onSubmit: () => void;
}

const ConnectionStep: React.FC<ConnectionStepProps> = ({
  connectionForm,
  connectionResult,
  isProcessing,
  onFormChange,
  onSubmit
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [customPort, setCustomPort] = useState(connectionForm.ssh.port !== 22);
  const [customUser, setCustomUser] = useState(connectionForm.ssh.user !== 'root');

  const handlePortToggle = () => {
    if (!customPort) {
      setCustomPort(true);
    } else {
      setCustomPort(false);
      onFormChange('ssh.port', 22);
    }
  };

  const handleUserToggle = () => {
    if (!customUser) {
      setCustomUser(true);
    } else {
      setCustomUser(false);
      onFormChange('ssh.user', 'root');
    }
  };

  const isFormValid = () => {
    const ssh = connectionForm.ssh;
    if (!ssh.host || !ssh.user) return false;
    
    if (ssh.auth === 'password') {
      return !!ssh.password;
    } else {
      return !!ssh.privateKey;
    }
  };

  const getConnectionStatusText = () => {
    if (!connectionResult) return '';
    
    const checks = connectionResult.checks;
    const steps = [
      { key: 'dns', text: 'DNS разрешение', icon: Globe },
      { key: 'tcp', text: 'TCP подключение', icon: Wifi },
      { key: 'sshHandshake', text: 'SSH рукопожатие', icon: Terminal },
      { key: 'auth', text: 'Аутентификация', icon: Shield }
    ];

    return steps.map((step, index) => (
      <motion.div
        key={step.key}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
        className="flex items-center space-x-3 p-2 rounded-lg bg-gray-50/50"
      >
        <div className={`p-1.5 rounded-full ${
          checks[step.key as keyof typeof checks]
            ? 'bg-green-100 text-green-600'
            : 'bg-red-100 text-red-600'
        }`}>
          {checks[step.key as keyof typeof checks] ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <XCircle className="w-4 h-4" />
          )}
        </div>
        <step.icon className="w-4 h-4 text-gray-400" />
        <span className="text-sm font-medium text-gray-700">{step.text}</span>
      </motion.div>
    ));
  };

  return (
    <Tooltip.Provider delayDuration={300}>
      <StepContainer
        icon={<Server className="w-6 h-6" />}
        title="Подключение к серверу"
        description="Настройте SSH подключение к вашему серверу"
        gradient="bg-gradient-to-r from-blue-500 to-indigo-600"
      >
      <motion.div 
        className="max-w-2xl mx-auto space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Основные настройки */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
              <Globe className="w-4 h-4 text-gray-500" />
              <span>Хост или IP-адрес *</span>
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
                    className="max-w-xs px-4 py-3 text-sm bg-white rounded-xl shadow-xl border border-gray-100 animate-in fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 z-50"
                    sideOffset={5}
                  >
                    <p className="text-gray-700">
                      Введите IP-адрес (например: 192.168.1.100) или доменное имя (например: server.example.com) вашего сервера
                    </p>
                    <Tooltip.Arrow className="fill-white" />
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            </label>
            <div className="relative">
              <input
                type="text"
                value={connectionForm.ssh.host}
                onChange={(e) => onFormChange('ssh.host', e.target.value)}
                placeholder="192.168.1.100"
                className="w-full px-4 py-3 pl-10 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
                disabled={isProcessing}
              />
              <Server className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </motion.div>

          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                <Hash className="w-4 h-4 text-gray-500" />
                <span>SSH порт</span>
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
                        Стандартный SSH порт — 22. Измените только если ваш сервер использует нестандартный порт.
                      </p>
                      <Tooltip.Arrow className="fill-white" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </label>
              
              {!customPort && (
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <motion.button
                      type="button"
                      onClick={handlePortToggle}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center space-x-1 px-2 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                      disabled={isProcessing}
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Изменить</span>
                    </motion.button>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="px-3 py-2 text-xs bg-gray-900 text-white rounded-lg z-50"
                      sideOffset={5}
                    >
                      Включить кастомный порт
                      <Tooltip.Arrow className="fill-gray-900" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              )}
            </div>

            <AnimatePresence mode="wait">
              {!customPort ? (
                <motion.div
                  key="default-port"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="relative"
                >
                  <div className="flex items-center px-4 py-3 bg-white border-2 border-green-300 rounded-xl">
                    <Hash className="w-4 h-4 text-green-600 mr-3" />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">22</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                        Стандартный
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="custom-port"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2"
                >
                  <div className="relative">
                    <input
                      type="number"
                      value={connectionForm.ssh.port}
                      onChange={(e) => onFormChange('ssh.port', parseInt(e.target.value) || 22)}
                      placeholder="22"
                      className="w-full px-4 py-3 pl-10 pr-12 bg-white border-2 border-amber-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-100 transition-all duration-200 hover:border-amber-300"
                      disabled={isProcessing}
                      min="1"
                      max="65535"
                    />
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-amber-500" />
                    <Tooltip.Root>
                      <Tooltip.Trigger asChild>
                        <button
                          type="button"
                          onClick={handlePortToggle}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-md hover:bg-amber-100 transition-colors"
                          disabled={isProcessing}
                        >
                          <RotateCcw className="w-4 h-4 text-amber-600" />
                        </button>
                      </Tooltip.Trigger>
                      <Tooltip.Portal>
                        <Tooltip.Content
                          className="px-3 py-2 text-xs bg-gray-900 text-white rounded-lg z-50"
                          sideOffset={5}
                        >
                          Вернуть стандартный порт (22)
                          <Tooltip.Arrow className="fill-gray-900" />
                        </Tooltip.Content>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Убедитесь, что порт открыт на сервере</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <motion.div 
          className="space-y-2"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
              <User className="w-4 h-4 text-gray-500" />
              <span>Пользователь *</span>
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
                      Стандартный пользователь — root. Измените только если ваш сервер использует другого пользователя.
                    </p>
                    <Tooltip.Arrow className="fill-white" />
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            </label>
            
            {!customUser && (
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <motion.button
                    type="button"
                    onClick={handleUserToggle}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-1 px-2 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                    disabled={isProcessing}
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Изменить</span>
                  </motion.button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content
                    className="px-3 py-2 text-xs bg-gray-900 text-white rounded-lg z-50"
                    sideOffset={5}
                  >
                    Указать другого пользователя
                    <Tooltip.Arrow className="fill-gray-900" />
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!customUser ? (
              <motion.div
                key="default-user"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="relative"
              >
                <div className="flex items-center px-4 py-3 bg-white border-2 border-green-300 rounded-xl">
                  <User className="w-4 h-4 text-green-600 mr-3" />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">root</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      Стандартный
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="custom-user"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
              >
                <div className="relative">
                  <input
                    type="text"
                    value={connectionForm.ssh.user}
                    onChange={(e) => onFormChange('ssh.user', e.target.value)}
                    placeholder="ubuntu, debian, centos..."
                    className="w-full px-4 py-3 pl-10 pr-12 bg-white border-2 border-amber-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-100 transition-all duration-200 hover:border-amber-300"
                    disabled={isProcessing}
                  />
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-amber-500" />
                  <Tooltip.Root>
                    <Tooltip.Trigger asChild>
                      <button
                        type="button"
                        onClick={handleUserToggle}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-md hover:bg-amber-100 transition-colors"
                        disabled={isProcessing}
                      >
                        <RotateCcw className="w-4 h-4 text-amber-600" />
                      </button>
                    </Tooltip.Trigger>
                    <Tooltip.Portal>
                      <Tooltip.Content
                        className="px-3 py-2 text-xs bg-gray-900 text-white rounded-lg z-50"
                        sideOffset={5}
                      >
                        Вернуть стандартного пользователя (root)
                        <Tooltip.Arrow className="fill-gray-900" />
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                </div>
                <div className="flex items-center space-x-2 text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Убедитесь, что пользователь имеет права sudo</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Тип аутентификации */}
        <motion.div 
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <div>
            <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800 mb-3">
              <Lock className="w-4 h-4 text-gray-500" />
              <span>Тип аутентификации *</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                type="button"
                onClick={() => onFormChange('ssh.auth', 'password')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative overflow-hidden p-4 border-2 rounded-xl text-center transition-all ${
                  connectionForm.ssh.auth === 'password'
                    ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg shadow-blue-100'
                    : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50'
                }`}
                disabled={isProcessing}
              >
                {connectionForm.ssh.auth === 'password' && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-indigo-400/10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  />
                )}
                <div className="relative z-10">
                  <div className={`p-3 rounded-full inline-flex mb-2 ${
                    connectionForm.ssh.auth === 'password'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className={`text-sm font-semibold mb-1 ${
                    connectionForm.ssh.auth === 'password' ? 'text-blue-900' : 'text-gray-800'
                  }`}>Пароль</div>
                  <div className="text-xs text-gray-500">Простой пароль</div>
                </div>
              </motion.button>
              
              <motion.button
                type="button"
                onClick={() => onFormChange('ssh.auth', 'key')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative overflow-hidden p-4 border-2 rounded-xl text-center transition-all ${
                  connectionForm.ssh.auth === 'key'
                    ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg shadow-blue-100'
                    : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50'
                }`}
                disabled={isProcessing}
              >
                {connectionForm.ssh.auth === 'key' && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-indigo-400/10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  />
                )}
                <div className="relative z-10">
                  <div className={`p-3 rounded-full inline-flex mb-2 ${
                    connectionForm.ssh.auth === 'key'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    <Key className="w-5 h-5" />
                  </div>
                  <div className={`text-sm font-semibold mb-1 ${
                    connectionForm.ssh.auth === 'key' ? 'text-blue-900' : 'text-gray-800'
                  }`}>SSH ключ</div>
                  <div className="text-xs text-gray-500">Приватный ключ</div>
                </div>
              </motion.button>
            </div>
          </div>

          {/* Поля для аутентификации */}
          <AnimatePresence mode="wait">
            {connectionForm.ssh.auth === 'password' ? (
              <motion.div
                key="password"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
              >
                <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                  <Lock className="w-4 h-4 text-gray-500" />
                  <span>Пароль *</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={connectionForm.ssh.password || ''}
                    onChange={(e) => onFormChange('ssh.password', e.target.value)}
                    placeholder="Введите пароль"
                    className="w-full px-4 py-3 pr-12 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
                    disabled={isProcessing}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-md hover:bg-gray-100 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-gray-500" />
                    ) : (
                      <Eye className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="key"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                    <Key className="w-4 h-4 text-gray-500" />
                    <span>Приватный SSH ключ *</span>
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
                          className="max-w-md px-4 py-3 bg-white rounded-xl shadow-xl border border-gray-100 z-50"
                          sideOffset={5}
                        >
                          <div className="space-y-3 text-sm">
                            <p className="font-semibold text-gray-800">
                              Вставьте содержимое вашего приватного SSH ключа.
                            </p>
                            <p className="text-gray-600">
                              Обычно находится в ~/.ssh/id_rsa или ~/.ssh/id_ed25519
                            </p>
                            
                            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                              <p className="text-blue-900 font-medium mb-1">🔔 Важно</p>
                              <p className="text-blue-800 text-xs mb-2">
                                Убедитесь, что соответствующий публичный ключ добавлен на сервер:
                              </p>
                              <code className="text-xs bg-blue-200 px-2 py-1 rounded font-mono">
                                cat ~/.ssh/id_rsa.pub {'>>'} ~/.ssh/authorized_keys
                              </code>
                            </div>
                            
                            <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                              <p className="text-amber-900 font-medium mb-1">⚠️ Проблемы с ключом?</p>
                              <p className="text-amber-800 text-xs mb-2">
                                Новые OpenSSH ключи могут требовать конвертации в формат PEM:
                              </p>
                              <code className="text-xs bg-amber-200 px-2 py-1 rounded font-mono block">
                                ssh-keygen -p -m PEM -f ~/.ssh/id_rsa
                              </code>
                            </div>
                            
                            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                              <p className="text-green-900 font-medium mb-1">✅ Поддерживаемые форматы</p>
                              <p className="text-green-800 text-xs">
                                OpenSSH, RSA PEM, DSA, EC, PKCS#8
                              </p>
                            </div>
                          </div>
                          <Tooltip.Arrow className="fill-white" />
                        </Tooltip.Content>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                  </label>
                  <textarea
                    value={connectionForm.ssh.privateKey || ''}
                    onChange={(e) => onFormChange('ssh.privateKey', e.target.value)}
                    placeholder="-----BEGIN OPENSSH PRIVATE KEY-----
...
-----END OPENSSH PRIVATE KEY-----"
                    rows={6}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300 font-mono text-sm resize-none"
                    disabled={isProcessing}
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                    <ShieldCheck className="w-4 h-4 text-gray-500" />
                    <span>Passphrase (если есть)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassphrase ? 'text' : 'password'}
                      value={connectionForm.ssh.passphrase || ''}
                      onChange={(e) => onFormChange('ssh.passphrase', e.target.value)}
                      placeholder="Пароль для ключа (если установлен)"
                      className="w-full px-4 py-3 pr-12 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
                      disabled={isProcessing}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassphrase(!showPassphrase)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-md hover:bg-gray-100 transition-colors"
                    >
                      {showPassphrase ? (
                        <EyeOff className="w-4 h-4 text-gray-500" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
          )}
          </AnimatePresence>
        </motion.div>

        {/* Расширенные настройки */}
        <motion.div 
          className="border-t border-gray-200 pt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors p-2 rounded-lg hover:bg-gray-50"
          >
            <motion.div
              animate={{ rotate: showAdvanced ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronRight className="w-4 h-4" />
            </motion.div>
            <span>Расширенные настройки</span>
          </button>
          
          <AnimatePresence>
            {showAdvanced && (
              <motion.div 
                className="mt-4 space-y-4 pl-6"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                    <Shield className="w-4 h-4 text-gray-500" />
                    <span>Sudo пароль (если отличается)</span>
                  </label>
                  <input
                    type="password"
                    value={connectionForm.ssh.sudoPassword || ''}
                    onChange={(e) => onFormChange('ssh.sudoPassword', e.target.value)}
                    placeholder="Пароль для sudo команд"
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
                    disabled={isProcessing}
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
                    <ShieldAlert className="w-4 h-4 text-gray-500" />
                    <span>Проверка хост-ключа</span>
                  </label>
                  <select
                    value={connectionForm.ssh.hostKey.verify}
                    onChange={(e) => onFormChange('ssh.hostKey', { ...connectionForm.ssh.hostKey, verify: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-gray-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300 appearance-none cursor-pointer"
                    disabled={isProcessing}
                  >
                    <option value="accept-new">Принимать новые ключи (рекомендуется)</option>
                    <option value="insecure">Отключить проверку (небезопасно)</option>
                    <option value="strict">Строгая проверка</option>
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Информация о безопасности */}
        <motion.div 
          className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400/5 to-indigo-400/5" />
          <div className="relative flex items-start space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-blue-900 mb-1">Безопасность</h4>
              <p className="text-xs text-blue-700 leading-relaxed">
                Все данные передаются в зашифрованном виде и не сохраняются на наших серверах. 
                Используются только для установки и настройки WireGuard.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Результат подключения */}
        <AnimatePresence>
          {connectionResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`relative overflow-hidden border-2 rounded-2xl p-5 ${
                connectionResult.success
                  ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200'
                  : 'bg-gradient-to-br from-red-50 to-pink-50 border-red-200'
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent" />
              <div className="relative">
                <div className="flex items-center mb-4">
                  <div className={`p-2 rounded-lg mr-3 ${
                    connectionResult.success
                      ? 'bg-green-100'
                      : 'bg-red-100'
                  }`}>
                    {connectionResult.success ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <h4 className={`text-sm font-semibold ${
                    connectionResult.success ? 'text-green-900' : 'text-red-900'
                  }`}>
                    {connectionResult.success ? 'Подключение установлено' : 'Ошибка подключения'}
                  </h4>
                </div>
            
            <div className="space-y-2 mb-3">
              {getConnectionStatusText()}
            </div>

            {connectionResult.success && connectionResult.details && (
              <div className={`text-xs space-y-1 ${
                connectionResult.success ? 'text-green-700' : 'text-red-700'
              }`}>
                {connectionResult.details.resolvedIp && (
                  <p><strong>IP:</strong> {connectionResult.details.resolvedIp}</p>
                )}
                {connectionResult.details.latencyMs && (
                  <p><strong>Задержка:</strong> {connectionResult.details.latencyMs}ms</p>
                )}
                {connectionResult.details.sshBanner && (
                  <p><strong>SSH:</strong> {connectionResult.details.sshBanner}</p>
                )}
                {connectionResult.details.hostKey && (
                  <p><strong>Хост-ключ:</strong> {connectionResult.details.hostKey.type}</p>
                )}
              </div>
            )}

                {connectionResult.warnings.length > 0 && (
                  <motion.div 
                    className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <h5 className="flex items-center space-x-2 text-xs font-semibold text-amber-800 mb-2">
                      <AlertCircle className="w-4 h-4" />
                      <span>Диагностика проблем</span>
                    </h5>
                    {connectionResult.warnings.map((warning, index) => (
                      <motion.div 
                        key={index} 
                        className="flex items-start space-x-2 py-1"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                      >
                        <ChevronRight className="w-3 h-3 text-amber-600 mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-amber-700 leading-relaxed">{warning}</p>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Кнопка подключения */}
        <motion.button
          onClick={onSubmit}
          disabled={isProcessing || !isFormValid()}
          whileHover={{ scale: isProcessing || !isFormValid() ? 1 : 1.01 }}
          whileTap={{ scale: isProcessing || !isFormValid() ? 1 : 0.99 }}
          className="w-full relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:cursor-not-allowed"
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
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Проверка соединения...</span>
              </>
            ) : (
              <>
                <Wifi className="w-5 h-5" />
                <span>Проверить соединение</span>
              </>
            )}
          </div>
        </motion.button>
      </motion.div>
    </StepContainer>
    </Tooltip.Provider>
  );
};

export default ConnectionStep;
