import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../utils/routes';
import { Footer } from '../components';
import { notifications } from '../utils/notifications';
import { 
  checkServerConnection,
  testServerReadinessWithProgress,
  createVpnService,
  deployWireGuardStream
} from '../services/api';
import type { DeploymentEvent } from '../services/api';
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

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN);
    }
  }, [isAuthenticated, navigate]);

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
         if (result.details.resolvedIp) {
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

  const handleProtocolConfigChange = (config: VpnProtocolConfig) => {
    setProtocolForm(config);
    setState(prev => ({
      ...prev,
      protocolConfig: config
    }));
  };

  const handleConfigurationSubmit = async () => {
         if (!protocolForm.wg) {
       notifications.general.loadingError();
       return;
     }
     
           setState(prev => ({ 
        ...prev, 
        protocolConfig: protocolForm,
        currentStep: 3
      }));
      notifications.general.success('Конфигурация протокола сохранена!');
  };

   const handleWireGuardDeployment = async () => {
     if (!state.connectionResult?.details?.resolvedIp) return;
     
     setState(prev => ({ ...prev, isProcessing: true }));
     
     try {
       const deploymentData = {
         ssh: connectionForm.ssh,
         wg: {
           ...protocolForm.wg,
           endpoint: `${state.connectionResult.details.resolvedIp}:${protocolForm.wg?.listenPort || 51820}`
         }
       };
       
       const steps = [
         { id: 'QUEUED', name: 'Задача в очереди', status: 'pending' as const, details: '', logs: [] },
         { id: 'PRECHECK_LOCAL', name: 'Локальная подготовка', status: 'pending' as const, details: '', logs: [] },
         { id: 'CONNECT_SSH', name: 'Подключение по SSH', status: 'pending' as const, details: '', logs: [] },
         { id: 'DISCOVER_OS', name: 'Определение ОС', status: 'pending' as const, details: '', logs: [] },
         { id: 'PRECHECK_NETWORK', name: 'Проверка сети', status: 'pending' as const, details: '', logs: [] },
         { id: 'INSTALL_WG', name: 'Установка WireGuard', status: 'pending' as const, details: '', logs: [] },
         { id: 'KERNEL_TUNING', name: 'Настройка ядра', status: 'pending' as const, details: '', logs: [] },
         { id: 'FIREWALL_SETUP', name: 'Настройка файрвола', status: 'pending' as const, details: '', logs: [] },
         { id: 'KEYS_AND_CONFIG', name: 'Генерация ключей и конфигурации', status: 'pending' as const, details: '', logs: [] },
         { id: 'SERVICE_ENABLE', name: 'Включение сервиса', status: 'pending' as const, details: '', logs: [] },
         { id: 'SERVICE_START', name: 'Запуск сервиса', status: 'pending' as const, details: '', logs: [] },
         { id: 'HEALTHCHECK', name: 'Проверка работоспособности', status: 'pending' as const, details: '', logs: [] }
       ];
       
       setState(prev => ({
         ...prev,
         deploymentResult: { success: true, steps }
       }));
       
       const cancelStream = await deployWireGuardStream(
         deploymentData,
         (event: DeploymentEvent) => {
           // Определяем текущий активный шаг
           const currentActiveStepIndex = steps.findIndex(s => s.id === event.stage);
           
           // Обновляем шаги на основе события
           setState(prev => {
             if (!prev.deploymentResult) return prev;
             
             const updatedSteps = prev.deploymentResult.steps.map(step => {
               if (step.id === event.stage) {
                 const currentLogs = step.logs || [];
                 const newLogs = [...currentLogs];
                 
                 if (event.message && !newLogs.includes(event.message)) {
                   newLogs.push(event.message);
                 }
                 
                 let newStatus: 'pending' | 'running' | 'completed' | 'error' = 'running';
                 
                 if (event.stage === 'FAILED') {
                   newStatus = 'error';
                 } else if (event.stage === 'DONE') {
                   newStatus = 'completed';
                 } else if (event.level === 'ERROR') {
                   newStatus = 'error';
                 } else if (event.stage === 'QUEUED') {
                   newStatus = 'running';
                 } else if (event.stage === 'PRECHECK_LOCAL') {
                   newStatus = 'running';
                 } else if (event.stage === 'HEALTHCHECK') {
                   newStatus = 'running';
                 } else {
                   newStatus = 'running';
                 }
                 
                 if (event.stage === 'DONE' || event.stage === 'COMPLETED') {
                   newStatus = 'completed';
                 }
                 
                 if (step.id === 'HEALTHCHECK' && (event.stage === 'DONE' || event.stage === 'COMPLETED')) {
                   newStatus = 'completed';
                 }
                 
                 return {
                   ...step,
                   status: newStatus,
                   details: event.details ? JSON.stringify(event.details) : event.message,
                   logs: newLogs
                 };
               } else {
                 const currentStepIndex = steps.findIndex(s => s.id === step.id);
                 
                 if (currentStepIndex < currentActiveStepIndex && step.status === 'pending') {
                   return { ...step, status: 'completed' as const };
                 }
                 
                 if (currentStepIndex < currentActiveStepIndex && step.status === 'running') {
                   return { ...step, status: 'completed' as const };
                 }
                 
                 if (currentStepIndex > currentActiveStepIndex && step.status === 'pending') {
                   return step;
                 }
                 
                 if (currentStepIndex === currentActiveStepIndex && step.status === 'completed') {
                   const nextStep = steps[currentStepIndex + 1];
                   if (nextStep && nextStep.status === 'pending') {
                     setTimeout(() => {
                       setState(prev => {
                         if (!prev.deploymentResult) return prev;
                         
                         const updatedSteps = prev.deploymentResult.steps.map(s => {
                           if (s.id === nextStep.id) {
                             return { ...s, status: 'running' as const };
                           }
                           return s;
                         });
                         
                         return {
                           ...prev,
                           deploymentResult: {
                             ...prev.deploymentResult,
                             steps: updatedSteps
                           }
                         };
                       });
                     }, 100);
                   }
                 }
               }
               return step;
             });

             return {
               ...prev,
               deploymentResult: {
                 ...prev.deploymentResult,
                 steps: updatedSteps
               }
             };
           });
         },
         () => {
           setState(prev => {
             if (!prev.deploymentResult) return prev;
             
             const updatedSteps = prev.deploymentResult.steps.map(step => {
               if (step.status === 'running' || step.status === 'pending') {
                 return { ...step, status: 'completed' as const };
               }
               return step;
             });
             
             return {
               ...prev,
               isProcessing: false,
               currentStep: 4,
               deploymentResult: {
                 ...prev.deploymentResult,
                 success: true,
                 steps: updatedSteps
               }
             };
           });
           notifications.general.success('WireGuard успешно установлен!');
         },
         (error) => {
           setState(prev => {
             if (!prev.deploymentResult) return prev;
             
             const updatedSteps = prev.deploymentResult.steps.map(step => {
               if (step.status === 'running') {
                 return { ...step, status: 'error' as const };
               }
               return step;
             });
             
             return {
               ...prev,
               isProcessing: false,
               deploymentResult: {
                 ...prev.deploymentResult,
                 success: false,
                 error: error.message,
                 steps: updatedSteps
               }
             };
           });
           notifications.general.loadingError();
         }
       );
       

       
     } catch (error) {
       setState(prev => ({ ...prev, isProcessing: false }));
       notifications.general.loadingError();
     }
   };

   const startServerTesting = async () => {
     if (!state.connectionResult?.details?.resolvedIp) return;
     
     setState(prev => ({ ...prev, isProcessing: true }));
     
     try {
       const result = await testServerReadinessWithProgress(
         state.connectionResult.details.resolvedIp,
         (progressResult) => {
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

  useEffect(() => {
    if (state.currentStep === 4 && !state.testingResult && !state.isProcessing) {
      startServerTesting();
    }
  }, [state.currentStep]);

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

  const handleConnectionFormChange = (field: string, value: any) => {
    setConnectionForm(prev => {
      if (field.startsWith('ssh.')) {
        const sshField = field.substring(4);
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
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Создание VPN-сервера
          </h1>
          <p className="text-gray-600">
            Пошаговое руководство по добавлению нового сервера
          </p>
        </div>

        <ProgressBar currentStep={state.currentStep} />

        {state.currentStep === 1 && (
          <ConnectionStep
            connectionForm={connectionForm}
            connectionResult={state.connectionResult}
            isProcessing={state.isProcessing}
            onFormChange={handleConnectionFormChange}
            onSubmit={handleConnectionSubmit}
          />
        )}

        {state.currentStep === 2 && (
          <ConfigurationStep
            protocolConfig={state.protocolConfig}
            isProcessing={state.isProcessing}
            serverIp={state.connectionResult?.details?.resolvedIp}
            connectionData={connectionForm}
            onConfigChange={handleProtocolConfigChange}
            onSubmit={handleConfigurationSubmit}
          />
        )}

        {state.currentStep === 3 && (
          <WireGuardDeploymentStep
            deploymentResult={state.deploymentResult}
            isProcessing={state.isProcessing}
            serverIp={state.connectionResult?.details?.resolvedIp || ''}
            onDeploy={handleWireGuardDeployment}
          />
        )}

        {state.currentStep === 4 && (
          <TestingStep
            testingResult={state.testingResult}
            isProcessing={state.isProcessing}
            onStartTesting={startServerTesting}
          />
        )}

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