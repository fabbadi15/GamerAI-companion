
import React, { useState, useRef, useEffect } from 'react';
import { SparklesIcon } from './Icons';
import { audioService } from '../services/audioService';

interface PersonalitySelectorProps {
  currentPersonality: string;
  availablePersonalities: string[];
  onPersonalityChange: (personality: string) => void;
}

export const PersonalitySelector: React.FC<PersonalitySelectorProps> = ({
  currentPersonality,
  availablePersonalities,
  onPersonalityChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);
  
  const handleSelect = (personality: string) => {
    audioService.playClick();
    onPersonalityChange(personality);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        onClick={() => {
          audioService.playClick();
          setIsOpen(!isOpen);
        }}
        className="p-2 rounded-full text-purple-400 hover:bg-gray-700 hover:text-cyan-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-400 transition-colors duration-200"
        aria-label="Change AI personality"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <SparklesIcon className="w-6 h-6" />
      </button>

      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-48 bg-gray-800 border border-purple-500/30 rounded-md shadow-lg z-20 origin-top-right animate-in fade-in slide-in-from-top-2 duration-200"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="menu-button"
        >
          <div className="py-1" role="none">
            {availablePersonalities.map((personality) => (
              <button
                key={personality}
                onClick={() => handleSelect(personality)}
                className={`w-full text-left block px-4 py-2 text-sm transition-colors duration-200 ${
                  currentPersonality === personality
                    ? 'bg-purple-600/50 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
                role="menuitem"
              >
                {personality}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
