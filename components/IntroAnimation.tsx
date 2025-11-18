import React from 'react';
import { GamerAIIcon } from './Icons';

export const IntroAnimation: React.FC = () => {
  return (
    <div className="intro-container fixed inset-0 bg-gray-900 flex items-center justify-center z-50 overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
      
      {/* Boot Sequence Text */}
      <div className="intro-boot-sequence text-center text-sm md:text-base">
          <p className="boot-line boot-line-1">&gt; Booting GamerAI Core...</p><br/>
          <p className="boot-line boot-line-2">&gt; Loading personality modules... [OK]</p><br/>
          <p className="boot-line boot-line-3">&gt; Establishing connection...</p>
      </div>
      
      {/* Final Logo and Title that forms */}
      <div className="intro-final-form">
        <GamerAIIcon className="w-20 h-20 text-white" />
        <h1 className="text-4xl">
          GamerAI Companion
        </h1>
      </div>

    </div>
  );
};
