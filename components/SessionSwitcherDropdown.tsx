
import React from 'react';
import { ChatSession } from '../types';

interface SessionSwitcherDropdownProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSwitch: (sessionId: string) => void;
}

export const SessionSwitcherDropdown: React.FC<SessionSwitcherDropdownProps> = ({ sessions, activeSessionId, onSwitch }) => {
  return (
    <div
      className="absolute left-0 mt-2 w-72 bg-gray-800 border border-purple-500/30 rounded-md shadow-lg z-20 origin-top animate-in fade-in slide-in-from-top-2 duration-200"
      role="menu"
      aria-orientation="vertical"
    >
      <div className="py-1 max-h-60 overflow-y-auto sidebar-scroll" role="none">
        {sessions.map((session) => (
          <button
            key={session.id}
            onClick={() => onSwitch(session.id)}
            className={`w-full text-left block px-4 py-2 text-sm truncate transition-colors duration-200 ${
              activeSessionId === session.id
                ? 'bg-purple-600/50 text-white'
                : 'text-gray-300 hover:bg-gray-700'
            }`}
            role="menuitem"
          >
            {session.name}
          </button>
        ))}
      </div>
    </div>
  );
};
