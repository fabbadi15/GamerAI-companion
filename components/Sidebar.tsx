import React, { useState, useEffect, useRef } from 'react';
import { ChatSession, SearchResult } from '../types';
import { NewChatIcon, SearchIcon, PencilIcon, CheckIcon, CloseIcon, ChatBubbleIcon } from './Icons';
import { audioService } from '../services/audioService';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onCreate: () => void;
  onSwitch: (sessionId: string) => void;
  onRename: (sessionId: string, newName: string) => void;
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchResults: SearchResult[];
}

export const Sidebar: React.FC<SidebarProps> = ({ sessions, activeSessionId, onCreate, onSwitch, onRename, isOpen, onClose, searchQuery, onSearchChange, searchResults }) => {
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  
  const handleCreate = () => {
    audioService.playClick();
    onCreate();
  };

  const handleSwitch = (sessionId: string) => {
    onSwitch(sessionId);
  };
  
  const handleStartEditing = (session: ChatSession) => {
    audioService.playClick();
    setEditingSessionId(session.id);
    setEditingName(session.name);
  };

  const handleCancelEditing = () => {
    setEditingSessionId(null);
    setEditingName('');
  };

  const handleSaveRename = () => {
    if (editingSessionId && editingName.trim()) {
      audioService.playClick();
      onRename(editingSessionId, editingName.trim());
    }
    handleCancelEditing();
  };
  
  useEffect(() => {
    if (editingSessionId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingSessionId]);

  const sidebarContent = (
      <div className="bg-gray-800 text-gray-200 w-64 flex-shrink-0 flex flex-col h-full p-2">
        <div className="flex-shrink-0 p-2">
          <button
            onClick={handleCreate}
            className="flex items-center w-full p-2 rounded-lg hover:bg-gray-700/60 transition-colors duration-200"
            title="New Chat"
            aria-label="New Chat"
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center flex-shrink-0">
                <NewChatIcon className="w-6 h-6 text-white" />
            </div>
            <span className="ml-3 text-lg font-bold font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                New Chat
            </span>
          </button>
          <div className="relative mt-4">
            <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search all chats..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-gray-900/50 border border-gray-600/50 rounded-md py-1.5 pl-8 pr-8 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            {searchQuery && (
              <button 
                onClick={() => { audioService.playClick(); onSearchChange(''); }} 
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                aria-label="Clear search"
              >
                  <CloseIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        
        <div className="mt-4 flex-1 overflow-y-auto sidebar-scroll">
            {searchQuery ? (
              <>
                <h3 className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    {searchResults.length > 0 ? `Results (${searchResults.length})` : 'No Results'}
                </h3>
                <div className="space-y-2">
                    {searchResults.map((result) => (
                        <button
                            key={`${result.sessionId}-${result.message.id}`}
                            onClick={() => handleSwitch(result.sessionId)}
                            className="w-full text-left p-2 rounded-md hover:bg-gray-700/80 transition-colors duration-200"
                        >
                            <p className="text-xs text-purple-400 font-semibold truncate">{result.sessionName}</p>
                            <div className="flex items-start gap-2 mt-1">
                                <ChatBubbleIcon className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-gray-300 line-clamp-2">{result.message.text}</p>
                            </div>
                        </button>
                    ))}
                </div>
              </>
            ) : (
              <>
                <h3 className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Chats</h3>
                <div className="space-y-1">
                    {sessions.map((session) => (
                    <div key={session.id} className="relative group">
                      {editingSessionId === session.id ? (
                        <div className="flex items-center gap-1 p-1 bg-gray-900/80 rounded-md">
                          <input
                            ref={inputRef}
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRename();
                              if (e.key === 'Escape') {
                                audioService.playClick();
                                handleCancelEditing(); 
                              }
                            }}
                            onBlur={handleSaveRename}
                            className="w-full bg-gray-700 text-white px-1.5 py-1 text-sm rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                          />
                          <button onClick={handleSaveRename} className="p-1 text-gray-400 hover:text-green-400" aria-label="Save name">
                            <CheckIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => { audioService.playClick(); handleCancelEditing(); }} className="p-1 text-gray-400 hover:text-red-400" aria-label="Cancel rename">
                            <CloseIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                              onClick={() => handleSwitch(session.id)}
                              className={`w-full text-left block pl-2 pr-8 py-1.5 text-sm truncate rounded-md transition-colors duration-200 ${
                              activeSessionId === session.id
                                  ? 'bg-purple-600/50 text-white'
                                  : 'text-gray-300 hover:bg-gray-700/80'
                              }`}
                          >
                              {session.name}
                          </button>
                          <button
                              onClick={() => handleStartEditing(session)}
                              className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-white hover:bg-gray-600/50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                              aria-label={`Rename chat ${session.name}`}
                          >
                              <PencilIcon className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                    ))}
                </div>
              </>
            )}
        </div>
      </div>
  );

  return (
    <>
      {/* Mobile Sidebar (off-canvas) */}
      <div
        className={`fixed inset-0 bg-black/50 z-20 md:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <aside
        className={`fixed inset-y-0 left-0 z-30 md:relative md:translate-x-0 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
};