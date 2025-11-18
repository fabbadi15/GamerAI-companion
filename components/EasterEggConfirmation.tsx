
import React from 'react';
import { GamerAIIcon } from './Icons';

interface EasterEggConfirmationProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export const EasterEggConfirmation: React.FC<EasterEggConfirmationProps> = ({ onConfirm, onCancel }) => {
  return (
    <div className="flex justify-start items-start gap-3 animate-fade-in-fast">
      <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-red-900 animate-pulse">
        <GamerAIIcon className="w-6 h-6 text-red-400" />
      </div>
      <div className="max-w-xl lg:max-w-2xl px-5 py-4 shadow-md bg-gray-900/50 border border-red-500/30 rounded-r-2xl rounded-tl-2xl">
        <p className="text-lg font-orbitron text-red-300 mb-4 glitch-text">
          Are you sure?
        </p>
        <div className="flex justify-start gap-4">
          <button
            onClick={onConfirm}
            className="font-orbitron text-base bg-red-800/50 border border-red-500 text-red-300 px-6 py-2 rounded-md hover:bg-red-700/50 hover:text-white transition-all duration-300 transform hover:scale-110 glitch-button"
            aria-label="Confirm action"
          >
            Yes
          </button>
          <button
            onClick={onCancel}
            className="font-orbitron text-base bg-gray-700/50 border border-gray-500 text-gray-300 px-6 py-2 rounded-md hover:bg-gray-600/50 hover:text-white transition-all duration-300 transform hover:scale-110 glitch-button-no"
            aria-label="Cancel action"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};
