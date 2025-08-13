import React from 'react';
import StepContainer from './StepContainer';
import type { VpnServiceConfig } from '../../utils/types';

interface ServiceConfigurationStepProps {
  serviceForm: VpnServiceConfig;
  availableFeatures: string[];
  isProcessing: boolean;
  onFormChange: (field: keyof VpnServiceConfig, value: any) => void;
  onToggleFeature: (feature: string) => void;
  onSubmit: () => void;
}

const ServiceConfigurationStep: React.FC<ServiceConfigurationStepProps> = ({
  serviceForm,
  availableFeatures,
  isProcessing,
  onFormChange,
  onToggleFeature,
  onSubmit
}) => {
  return (
    <StepContainer
      icon="🛠️"
      title="Настройка VPN-сервиса"
      description="Заполните информацию для продажи в маркетплейсе"
      gradient="bg-gradient-to-r from-yellow-500 to-orange-600"
    >
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Основная информация */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Название VPN
            </label>
            <input
              type="text"
              value={serviceForm.name}
              onChange={(e) => onFormChange('name', e.target.value)}
              placeholder="Premium Germany VPN"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Локация */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Страна
            </label>
            <input
              type="text"
              value={serviceForm.country}
              onChange={(e) => onFormChange('country', e.target.value)}
              placeholder="Германия"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Код страны
            </label>
            <input
              type="text"
              value={serviceForm.countryCode}
              onChange={(e) => onFormChange('countryCode', e.target.value.toUpperCase())}
              placeholder="DE"
              maxLength={2}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Город
            </label>
            <input
              type="text"
              value={serviceForm.city}
              onChange={(e) => onFormChange('city', e.target.value)}
              placeholder="Frankfurt"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Технические характеристики */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Макс. подключений
            </label>
            <input
              type="number"
              value={serviceForm.maxConnections}
              onChange={(e) => onFormChange('maxConnections', parseInt(e.target.value) || 0)}
              min="1"
              max="1000"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Характеристики */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Пропускная способность
            </label>
            <select
              value={serviceForm.bandwidth}
              onChange={(e) => onFormChange('bandwidth', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="500 ГБ">500 ГБ</option>
              <option value="1 ТБ">1 ТБ</option>
              <option value="2 ТБ">2 ТБ</option>
              <option value="5 ТБ">5 ТБ</option>
              <option value="Безлимитно">Безлимитно</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Скорость
            </label>
            <select
              value={serviceForm.speed}
              onChange={(e) => onFormChange('speed', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="100 Мбит/с">100 Мбит/с</option>
              <option value="500 Мбит/с">500 Мбит/с</option>
              <option value="1 Гбит/с">1 Гбит/с</option>
              <option value="2 Гбит/с">2 Гбит/с</option>
              <option value="10 Гбит/с">10 Гбит/с</option>
            </select>
          </div>
        </div>

        {/* Описание */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Описание
          </label>
          <textarea
            value={serviceForm.description}
            onChange={(e) => onFormChange('description', e.target.value)}
            placeholder="Краткое описание вашего VPN-сервиса..."
            rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Особенности */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Особенности
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {availableFeatures.map((feature) => (
              <label key={feature} className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={serviceForm.features.includes(feature)}
                  onChange={() => onToggleFeature(feature)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mr-3"
                />
                <span className="text-sm text-gray-700">{feature}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          onClick={onSubmit}
          disabled={isProcessing || !serviceForm.name || !serviceForm.country || !serviceForm.city}
          className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
              Создание сервера...
            </div>
          ) : (
            'Создать сервер'
          )}
        </button>
        
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
          <div className="flex items-start">
            <span className="text-blue-500 text-lg mr-3 mt-0.5">💡</span>
            <div>
              <h4 className="text-sm font-medium text-blue-900 mb-1">Следующий шаг</h4>
              <p className="text-xs text-blue-700">
                После создания сервера вы сможете создать для него планы подписки с разными ценами и ограничениями.
              </p>
            </div>
          </div>
        </div>
      </div>
    </StepContainer>
  );
};

export default ServiceConfigurationStep;
