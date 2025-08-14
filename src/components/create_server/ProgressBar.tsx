import React from 'react';

interface ProgressBarProps {
  currentStep: number;
}

const steps = [
  { step: 1, title: 'Подключение', icon: '🔗', description: 'Подключение к серверу' },
  { step: 2, title: 'Конфигурация', icon: '⚙️', description: 'Настройка протокола' },
  { step: 3, title: 'Развертывание', icon: '🚀', description: 'Установка WireGuard' },
  { step: 4, title: 'Тестирование', icon: '🧪', description: 'Проверка готовности' },
  { step: 5, title: 'Настройка', icon: '🛠️', description: 'Настройка сервиса' }
];

const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep }) => {
  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-4 sm:p-8 mb-8 overflow-hidden">
      {/* Мобильная версия - вертикальный прогресс */}
      <div className="block sm:hidden">
        <div className="space-y-4">
          {steps.map(({ step, title, icon, description }) => (
            <div key={step} className="flex items-center">
              <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg transition-all duration-300 shadow-lg ${
                step < currentStep 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white transform scale-105' :
                step === currentStep 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white transform scale-110 shadow-xl' :
                  'bg-gray-200 text-gray-500'
              }`}>
                {step < currentStep ? (
                  <span className="text-xl">✓</span>
                ) : step === currentStep ? (
                  <span className="text-xl animate-pulse">{icon}</span>
                ) : (
                  <span className="text-lg opacity-60">{step}</span>
                )}
                {step === currentStep && (
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl animate-ping opacity-20"></div>
                )}
              </div>
              <div className="ml-4 flex-1">
                <div className={`font-semibold text-base transition-colors duration-300 ${
                  step <= currentStep ? 'text-gray-900' : 'text-gray-500'
                }`}>
                  {title}
                </div>
                <div className={`text-sm transition-colors duration-300 ${
                  step <= currentStep ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  {description}
                </div>
              </div>
              {step < currentStep && (
                <div className="ml-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Десктопная версия - горизонтальный прогресс */}
      <div className="hidden sm:block">
        <div className="relative">
          {/* Основная линия прогресса */}
          <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 rounded-full"></div>
          <div 
            className="absolute top-6 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${((currentStep - 1) / 4) * 100}%` }}
          ></div>
          
          {/* Шаги */}
          <div className="relative flex justify-between">
            {steps.map(({ step, title, icon }) => (
              <div key={step} className="flex flex-col items-center">
                <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg transition-all duration-500 transform ${
                  step < currentStep 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-xl scale-105' :
                  step === currentStep 
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-2xl scale-110' :
                    'bg-white border-2 border-gray-300 text-gray-500 shadow-md hover:shadow-lg'
                }`}>
                  {step < currentStep ? (
                    <span className="text-xl animate-bounce">✓</span>
                  ) : step === currentStep ? (
                    <span className="text-xl animate-pulse">{icon}</span>
                  ) : (
                    <span className="text-lg">{step}</span>
                  )}
                  
                  {/* Анимация для текущего шага */}
                  {step === currentStep && (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl animate-ping opacity-20"></div>
                      <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-30 animate-pulse"></div>
                    </>
                  )}
                  
                  {/* Эффект для завершенных шагов */}
                  {step < currentStep && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-lg">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    </div>
                  )}
                </div>
                
                <div className={`mt-3 text-center transition-all duration-300 ${
                  step <= currentStep ? 'transform scale-105' : ''
                }`}>
                  <div className={`font-semibold text-sm transition-colors duration-300 ${
                    step < currentStep ? 'text-green-700' :
                    step === currentStep ? 'text-blue-700' :
                    'text-gray-500'
                  }`}>
                    {title}
                  </div>
                  
                  {/* Индикатор прогресса под текстом */}
                  <div className="mt-1">
                    {step < currentStep && (
                      <div className="w-full h-0.5 bg-green-500 rounded-full"></div>
                    )}
                    {step === currentStep && (
                      <div className="w-full h-0.5 bg-blue-500 rounded-full animate-pulse"></div>
                    )}
                    {step > currentStep && (
                      <div className="w-full h-0.5 bg-gray-300 rounded-full"></div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Прогресс в процентах */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center bg-gray-100 rounded-full px-4 py-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></div>
            <span className="text-sm font-medium text-gray-700">
              Прогресс: {Math.round(((currentStep - 1) / 4) * 100)}% завершено
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
