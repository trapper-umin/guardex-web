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
  createVpnService
} from '../services/api';
import type { 
  CreateServerState,
  ServerConnectionData,
  VpnServiceConfig
} from '../utils/types';
import {
  ProgressBar,
  ConnectionStep,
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
    deploymentResult: null,
    testingResult: null,
    serviceConfig: null,
    isProcessing: false
  });

  // Формы для каждого шага
  const [connectionForm, setConnectionForm] = useState<ServerConnectionData>({
    ip: '',
    rootPassword: ''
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
        // Автоматически определяем страну и город из информации о сервере
        if (result.serverInfo?.region) {
          const regionMap: Record<string, {country: string, countryCode: string, city: string}> = {
            'Frankfurt': { country: 'Германия', countryCode: 'DE', city: 'Frankfurt' },
            'New York': { country: 'США', countryCode: 'US', city: 'New York' },
            'London': { country: 'Великобритания', countryCode: 'GB', city: 'London' },
            'Singapore': { country: 'Сингапур', countryCode: 'SG', city: 'Singapore' },
            'Toronto': { country: 'Канада', countryCode: 'CA', city: 'Toronto' }
          };
          
          const regionInfo = regionMap[result.serverInfo.region];
          if (regionInfo) {
            setServiceForm(prev => ({
              ...prev,
              country: regionInfo.country,
              countryCode: regionInfo.countryCode,
              city: regionInfo.city
            }));
          }
        }
             } else {
         notifications.general.loadingError();
       }
    } catch (error) {
      setState(prev => ({ ...prev, isProcessing: false }));
      notifications.general.loadingError();
    }
  };

     // Обработчики для шага 2 - Развертывание WireGuard
   const handleWireGuardDeploy = async () => {
     if (!state.connectionResult?.serverInfo?.ip) return;
     
     setState(prev => ({ ...prev, isProcessing: true }));
     
     try {
       const result = await deployWireGuardWithProgress(
         state.connectionResult.serverInfo.ip,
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
         currentStep: result.success ? 3 : 2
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

     // Обработчики для шага 3 - Тестирование
   const startServerTesting = async () => {
     if (!state.connectionResult?.serverInfo?.ip) return;
     
     setState(prev => ({ ...prev, isProcessing: true }));
     
     try {
       const result = await testServerReadinessWithProgress(
         state.connectionResult.serverInfo.ip,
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
         currentStep: result.success ? 4 : 3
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

  // Запуск тестирования при переходе на шаг 3
  useEffect(() => {
    if (state.currentStep === 3 && !state.testingResult && !state.isProcessing) {
      startServerTesting();
    }
  }, [state.currentStep]);

  // Обработчики для шага 4 - Настройка сервиса
  const handleServiceSubmit = async () => {
    if (!state.connectionResult?.serverInfo?.ip) return;
    
    setState(prev => ({ ...prev, isProcessing: true }));
    
    try {
      await createVpnService(serviceForm, state.connectionResult.serverInfo.ip);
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
  const handleConnectionFormChange = (field: keyof ServerConnectionData, value: string) => {
    setConnectionForm(prev => ({ ...prev, [field]: value }));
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

        {/* Шаг 2: Развертывание WireGuard */}
        {state.currentStep === 2 && (
          <WireGuardDeploymentStep
            deploymentResult={state.deploymentResult}
            isProcessing={state.isProcessing}
            serverIp={state.connectionResult?.serverInfo?.ip || ''}
            onDeploy={handleWireGuardDeploy}
          />
        )}



        {/* Шаг 3: Тестирование */}
        {state.currentStep === 3 && (
          <TestingStep
            testingResult={state.testingResult}
            isProcessing={state.isProcessing}
            onStartTesting={startServerTesting}
          />
        )}

        {/* Шаг 4: Настройка VPN-сервиса */}
        {state.currentStep === 4 && (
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