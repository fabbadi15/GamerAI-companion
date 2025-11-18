import React from 'react';

interface DeviceSelectorProps {
  onSelect: (device: 'desktop' | 'mobile') => void;
}

export const DeviceSelector: React.FC<DeviceSelectorProps> = ({ onSelect }) => {
  return (
    <div 
        className="fixed inset-0 bg-gray-900 bg-grid-pattern flex items-center justify-center z-50 animate-fade-in-fast"
        role="dialog"
        aria-modal="true"
        aria-labelledby="device-selector-title"
    >
      <div 
        className="bg-gray-800 border border-purple-500/30 rounded-lg shadow-xl p-6 max-w-sm w-full mx-4 text-center"
      >
        <h2 id="device-selector-title" className="text-xl font-bold font-orbitron mb-2 text-white">Select Your Device</h2>
        <p className="text-gray-300 mb-6">
          This helps us optimize your experience with features like a custom cursor.
        </p>
        <div className="flex flex-col gap-4">
          <button
            onClick={() => onSelect('desktop')}
            className="font-orbitron text-base bg-purple-600/80 border border-purple-500/50 text-white px-4 py-3 rounded-md hover:bg-purple-500/80 transition-all duration-200"
            aria-label="Select Laptop or Desktop"
          >
            Laptop / Desktop
          </button>
          <button
            onClick={() => onSelect('mobile')}
            className="font-orbitron text-base bg-gray-700/80 border border-gray-600 text-gray-300 px-4 py-3 rounded-md hover:bg-gray-600/80 hover:text-white transition-all duration-200"
            aria-label="Select Tablet or Mobile"
          >
            Tablet / Mobile
          </button>
        </div>
      </div>
    </div>
  );
};
