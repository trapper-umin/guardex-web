import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../utils/routes';
import { Footer } from '../components';
import { notifications } from '../utils/notifications';
import { 
  checkServerConnection,
  deployWireGuardWithProgress,
  testServerReadinessWithProgress,
  createVpnService,
  deployWireGuard
} from '../services/api';
import type { 
  CreateServerState,
  ServerConnectionData,
  VpnServiceConfig,
  VpnProtocolConfig
} from '../utils/types';
import {
  ProgressBar,
  ConnectionStep,
  ConfigurationStep,
  WireGuardDeploymentStep,
  TestingStep,
  ServiceConfigurationStep
} from '../components/create_server';

const CreateServer: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [state, setState] = useState<CreateServerState>({
    currentStep: 1,
    connectionData: null,
    connectionResult: null,
    protocolConfig: null,
    deploymentResult: null,
    testingResult: null,
    serviceConfig: null,
    isProcessing: false
  });

  // Формы для каждого шага
  const [connectionForm, setConnectionForm] = useState<ServerConnectionData>({
    ssh: {
      host: '',
      port: 22,
      user: 'root',
      auth: 'password',
      password: '',
      hostKey: {
        verify: 'accept-new'
      }
    }
  });

  const [protocolForm, setProtocolForm] = useState<VpnProtocolConfig>({
    protocol: 'wireguard',
    wg: {
      listenPort: 51820,
      network: {
        cidr: "10.8.0.0/24"
      },
      serverAddress: "10.8.0.1/24",
      endpoint: "vpn.example.com:51820", // будет обновлен автоматически при получении IP
      dns: ["1.1.1.1", "8.8.8.8"],
      routing: {
        allowInternet: true
      }
    }
  });

  const [serviceForm, setServiceForm] = useState<VpnServiceConfig>({
    name: '',
    country: '',
    countryCode: '',
    city: '',
    maxConnections: 10,
    bandwidth: '1 ТБ',
    speed: '1 Гбит/с',
    description: '',
    features: [],
    protocols: ['WireGuard', 'OpenVPN']
  });

  const [availableFeatures] = useState([
    'Netflix поддержка',
    'Торрент разрешён', 
    'P2P оптимизация',
    'DDoS защита',
    'Выделенный IP',
    '24/7 поддержка',
    'Игровая оптимизация',
    'Минимальная задержка',
    'Строгие законы о конфиденциальности',
    'Без цензуры',
    'GDPR совместимость',
    'Высокая приватность'
  ]);

  // Проверка авторизации
  useEffect(() => {
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN);
    }
  }, [isAuthenticated, navigate]);

  // Обработчики для шага 1 - Подключение сервера
  const handleConnectionSubmit = async () => {
    setState(prev => ({ ...prev, isProcessing: true }));
    
    try {
      const result = await checkServerConnection(connectionForm);
      setState(prev => ({
        ...prev,
        connectionData: connectionForm,
        connectionResult: result,
        isProcessing: false,
        currentStep: result.success ? 2 : 1
      }));
      
      if (result.success) {
        notifications.general.success('Подключение к серверу установлено!');
        // Можно добавить логику для автоматического определения региона на основе IP
        if (result.details.resolvedIp) {
          // TODO: Добавить определение региона по IP
          console.log('Сервер подключен:', result.details.resolvedIp);
        }
      } else {
        notifications.general.loadingError();
      }
    } catch (error) {
      setState(prev => ({ ...prev, isProcessing: false }));
      notifications.general.loadingError();
    }
  };

  // Обработчик изменения конфигурации протокола
  const handleProtocolConfigChange = (config: VpnProtocolConfig) => {
    setProtocolForm(config);
    setState(prev => ({
      ...prev,
      protocolConfig: config
    }));
  };

  // Обработчики для шага 2 - Настройка конфигурации протокола
  const handleConfigurationSubmit = async () => {
    // Проверяем, что конфигурация WireGuard существует
    if (!protocolForm.wg) {
      notifications.general.loadingError();
      return;
    }
    
    // Сохраняем конфигурацию и переходим к следующему шагу
    // Развертывание будет происходить на шаге 3 при нажатии кнопки
    setState(prev => ({ 
      ...prev, 
      protocolConfig: protocolForm,
      currentStep: 3
    }));
    notifications.general.success('Конфигурация протокола сохранена!');
  };

     // Обработчики для шага 3 - Развертывание WireGuard
   const handleWireGuardDeployment = async () => {
     if (!state.connectionResult?.details?.resolvedIp) return;
     
     setState(prev => ({ ...prev, isProcessing: true }));
     
     try {
       // Формируем данные для отправки на бек
       const deploymentData = {
         ssh: connectionForm.ssh,
         wg: {
           ...protocolForm.wg,
           endpoint: `${state.connectionResult.details.resolvedIp}:${protocolForm.wg?.listenPort || 51820}`
         }
       };
       
       console.log('Отправляем данные для развертывания WireGuard:', deploymentData);
       
       const result = await deployWireGuardWithProgress(
         state.connectionResult.details.resolvedIp,
         deploymentData,
         (progressResult) => {
           // Обновляем состояние в реальном времени
           setState(prev => ({
             ...prev,
             deploymentResult: progressResult
           }));
         }
       );
       
       setState(prev => ({
         ...prev,
         deploymentResult: result,
         isProcessing: false,
         currentStep: result.success ? 4 : 3
       }));
       
       if (result.success) {
         notifications.general.success('WireGuard успешно установлен!');
       } else {
         notifications.general.loadingError();
       }
     } catch (error) {
       setState(prev => ({ ...prev, isProcessing: false }));
       notifications.general.loadingError();
     }
   };

     // Обработчики для шага 4 - Тестирование
   const startServerTesting = async () => {
     if (!state.connectionResult?.details?.resolvedIp) return;
     
     setState(prev => ({ ...prev, isProcessing: true }));
     
     try {
       const result = await testServerReadinessWithProgress(
         state.connectionResult.details.resolvedIp,
         (progressResult) => {
           // Обновляем состояние в реальном времени
           setState(prev => ({
             ...prev,
             testingResult: progressResult
           }));
         }
       );
       
       setState(prev => ({
         ...prev,
         testingResult: result,
         isProcessing: false,
         currentStep: result.success ? 5 : 4
       }));
       
       if (result.success) {
         notifications.general.success('Сервер готов к работе!');
       } else {
         notifications.general.loadingError();
       }
     } catch (error) {
       setState(prev => ({ ...prev, isProcessing: false }));
       notifications.general.loadingError();
     }
   };

  // Запуск тестирования при переходе на шаг 4
  useEffect(() => {
    if (state.currentStep === 4 && !state.testingResult && !state.isProcessing) {
      startServerTesting();
    }
  }, [state.currentStep]);

  // Обработчики для шага 5 - Настройка сервиса
  const handleServiceSubmit = async () => {
    if (!state.connectionResult?.details?.resolvedIp) return;
    
    setState(prev => ({ ...prev, isProcessing: true }));
    
    try {
      await createVpnService(serviceForm, state.connectionResult.details.resolvedIp);
      notifications.general.success('VPN-сервис успешно создан!');
      navigate(ROUTES.SELLER_DASHBOARD);
    } catch (error) {
      setState(prev => ({ ...prev, isProcessing: false }));
      notifications.general.loadingError();
    }
  };

  const toggleFeature = (feature: string) => {
    setServiceForm(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  // Обработчики для форм
  const handleConnectionFormChange = (field: string, value: any) => {
    setConnectionForm(prev => {
      if (field.startsWith('ssh.')) {
        const sshField = field.substring(4); // Убираем префикс 'ssh.'
        return {
          ...prev,
          ssh: {
            ...prev.ssh,
            [sshField]: value
          }
        };
      }
      return prev;
    });
  };

  const handleServiceFormChange = (field: keyof VpnServiceConfig, value: any) => {
    setServiceForm(prev => ({ ...prev, [field]: value }));
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Заголовок */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Создание VPN-сервера
          </h1>
          <p className="text-gray-600">
            Пошаговое руководство по добавлению нового сервера
          </p>
        </div>

                         {/* Прогресс-бар */}
        <ProgressBar currentStep={state.currentStep} />

        {/* Шаг 1: Подключение сервера */}
        {state.currentStep === 1 && (
          <ConnectionStep
            connectionForm={connectionForm}
            connectionResult={state.connectionResult}
            isProcessing={state.isProcessing}
            onFormChange={handleConnectionFormChange}
            onSubmit={handleConnectionSubmit}
          />
        )}

        {/* Шаг 2: Настройка конфигурации */}
        {state.currentStep === 2 && (
          <ConfigurationStep
            protocolConfig={state.protocolConfig}
            isProcessing={state.isProcessing}
            serverIp={state.connectionResult?.details?.resolvedIp}
            connectionData={connectionForm} // Передаю данные подключения
            onConfigChange={handleProtocolConfigChange}
            onSubmit={handleConfigurationSubmit}
          />
        )}

        {/* Шаг 3: Развертывание WireGuard */}
        {state.currentStep === 3 && (
          <WireGuardDeploymentStep
            deploymentResult={state.deploymentResult}
            isProcessing={state.isProcessing}
            serverIp={state.connectionResult?.details?.resolvedIp || ''}
            onDeploy={handleWireGuardDeployment}
          />
        )}



        {/* Шаг 4: Тестирование */}
        {state.currentStep === 4 && (
          <TestingStep
            testingResult={state.testingResult}
            isProcessing={state.isProcessing}
            onStartTesting={startServerTesting}
          />
        )}

        {/* Шаг 5: Настройка VPN-сервиса */}
        {state.currentStep === 5 && (
          <ServiceConfigurationStep
            serviceForm={serviceForm}
            availableFeatures={availableFeatures}
            isProcessing={state.isProcessing}
            onFormChange={handleServiceFormChange}
            onToggleFeature={toggleFeature}
            onSubmit={handleServiceSubmit}
          />
        )}
      </div>

      <div className="mt-20">
        <Footer />
      </div>
    </div>
  );
};

export default CreateServer; 