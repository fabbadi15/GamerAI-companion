import React from 'react';

interface ClearConfirmationProps {
  onConfirm: () => void;
  onCancel: () => void;
  sessionName: string;
}

export const ClearConfirmation: React.FC<ClearConfirmationProps> = ({ onConfirm, onCancel, sessionName }) => {
  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-fast"
        onClick={onCancel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="clear-confirmation-title"
    >
      <div 
        className="bg-gray-800 border border-purple-500/30 rounded-lg shadow-xl p-6 max-w-sm w-full mx-4"
        onClick={e => e.stopPropagation()} // Prevent click from closing modal
      >
        <h2 id="clear-confirmation-title" className="text-xl font-bold font-orbitron mb-2 text-white">Clear Chat?</h2>
        <p className="text-gray-300 mb-6">
          This will permanently delete all messages in the <span className="font-semibold text-purple-400">"{sessionName}"</span> session. This action cannot be undone.
        </p>
        <div className="flex justify-end gap-4">
          <button
            onClick={onCancel}
            className="font-orbitron text-sm bg-gray-700/80 border border-gray-600 text-gray-300 px-4 py-2 rounded-md hover:bg-gray-600/80 hover:text-white transition-all duration-200"
            aria-label="Cancel clearing chat"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="font-orbitron text-sm bg-red-600/80 border border-red-500/50 text-white px-4 py-2 rounded-md hover:bg-red-500/80 transition-all duration-200"
            aria-label="Confirm clearing chat"
          >
            Clear Chat
          </button>
        </div>
      </div>
    </div>
  );
};
