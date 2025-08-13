import React from 'react';

interface StepContainerProps {
  icon: string;
  title: string;
  description: string;
  gradient: string;
  children: React.ReactNode;
}

const StepContainer: React.FC<StepContainerProps> = ({ 
  icon, 
  title, 
  description, 
  gradient,
  children 
}) => {
  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-8">
      <div className="text-center mb-8">
        <div className={`w-16 h-16 ${gradient} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
          <span className="text-white text-2xl">{icon}</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-600">{description}</p>
      </div>

      {children}
    </div>
  );
};

export default StepContainer;
