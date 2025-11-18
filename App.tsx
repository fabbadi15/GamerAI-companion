
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage as ChatMessageType, ChatSession, SearchResult } from './types';
import { getAiResponse, GamerAIError } from './services/geminiService';
import { audioService } from './services/audioService';
import { ChatInput } from './components/ChatInput';
import { ChatMessage } from './components/ChatMessage';
import { LoadingIndicator } from './components/LoadingIndicator';
import { TrashIcon, MenuIcon, PencilIcon, ChevronDownIcon } from './components/Icons';
import { PersonalitySelector } from './components/PersonalitySelector';
import { IntroAnimation } from './components/IntroAnimation';
import { EasterEggConfirmation } from './components/EasterEggConfirmation';
import { ClearConfirmation } from './components/ClearConfirmation';
import { Sidebar } from './components/Sidebar';
import { SessionSwitcherDropdown } from './components/SessionSwitcherDropdown';

// Let TypeScript know that mermaid exists on the window object
declare global {
  interface Window {
    mermaid: any;
  }
}

// Constants for localStorage keys
const SESSIONS_KEY = 'gamer-ai-sessions-v2';
const LAST_ACTIVE_SESSION_KEY = 'gamer-ai-last-active-session-v2';

// Old keys for one-time migration
const OLD_ALL_CHATS_KEY = 'gamer-ai-all-chats';
const OLD_PERSONALITY_KEY = 'gamer-ai-personality';

const availablePersonalities = ['GamerAI (Default)', 'Sarcastic Sage', 'Hype Man', 'The Strategist', 'Retro Buddy', 'The Storyteller', 'The Speedrunner', 'The Lore Master'];
const SECRET_PHRASE = "raise he who must not be named!";
const EASTER_EGG_PHRASE = "what is the airspeed velocity of an unladen swallow?";

type EasterEggState = 'inactive' | 'pending' | 'confirmed';

const loadSessions = (): ChatSession[] => {
  try {
    // 1. Try loading the new session format
    const savedSessions = localStorage.getItem(SESSIONS_KEY);
    if (savedSessions) {
      return JSON.parse(savedSessions);
    }
    
    // 2. If not found, try migrating from the old format
    const oldHistories = localStorage.getItem(OLD_ALL_CHATS_KEY);
    if (oldHistories) {
      const parsedOld = JSON.parse(oldHistories);
      const migratedSessions: ChatSession[] = Object.keys(parsedOld)
        .filter(key => parsedOld[key] && parsedOld[key].length > 0) // Only migrate non-empty chats
        .map((personality, index) => ({
          id: `migrated-${Date.now()}-${index}`,
          name: `${personality} Chat`,
          personality: personality,
          messages: parsedOld[personality]
        }));
      
      // Clean up old storage keys after successful migration
      localStorage.removeItem(OLD_ALL_CHATS_KEY);
      localStorage.removeItem(OLD_PERSONALITY_KEY);

      if (migratedSessions.length > 0) {
        return migratedSessions;
      }
    }
  } catch (error) {
    console.error("Failed to load or migrate sessions from local storage", error);
    // Clear potentially corrupted keys
    localStorage.removeItem(SESSIONS_KEY);
    localStorage.removeItem(OLD_ALL_CHATS_KEY);
  }

  // 3. If no sessions exist, create a default one
  return [{
    id: `session-${Date.now()}`,
    name: 'New Chat',
    personality: 'GamerAI (Default)',
    messages: [{
      id: 1,
      sender: 'ai',
      text: "Hey there! I'm GamerAI, your personal gaming companion. Stuck on a boss? Need a new strategy? Ask away!",
    }]
  }];
};

const App: React.FC = () => {
  const [isBooting, setIsBooting] = useState<boolean>(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [easterEggState, setEasterEggState] = useState<EasterEggState>('inactive');
  const [isClearConfirmationVisible, setIsClearConfirmationVisible] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>(loadSessions);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const allSessions = loadSessions();
    const savedId = localStorage.getItem(LAST_ACTIVE_SESSION_KEY);
    if (savedId && allSessions.some(s => s.id === savedId)) {
        return savedId;
    }
    return allSessions.length > 0 ? allSessions[0].id : null;
  });
  const [isRenamingHeader, setIsRenamingHeader] = useState(false);
  const [tempHeaderName, setTempHeaderName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSessionSwitcherOpen, setIsSessionSwitcherOpen] = useState(false);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLElement>(null);
  const sessionSwitcherRef = useRef<HTMLDivElement>(null);
  
  const activeSession = sessions.find(s => s.id === activeSessionId);
  const messages = activeSession?.messages || [];
  const aiPersonality = activeSession?.personality || 'GamerAI (Default)';

  const setMessages = useCallback((updater: (prevMessages: ChatMessageType[]) => ChatMessageType[]) => {
    if (!activeSessionId) return;
    setSessions(prevSessions => prevSessions.map(session => {
        if (session.id === activeSessionId) {
            return { ...session, messages: updater(session.messages) };
        }
        return session;
    }));
  }, [activeSessionId]);
  
  useEffect(() => {
    // This function initializes the Mermaid library for rendering diagrams.
    // It's called once when the app mounts to prevent re-initialization
    // on every diagram render, which can cause issues.
    const initializeMermaid = () => {
      if (window.mermaid) {
        window.mermaid.initialize({
          startOnLoad: false,
          theme: 'dark',
          securityLevel: 'loose',
          fontFamily: "'Roboto', sans-serif",
           themeVariables: {
             primaryColor: '#374151',      // bg-gray-700
             primaryTextColor: '#f3f4f6',   // text-gray-100
             primaryBorderColor: '#a855f7',// purple-500
             lineColor: '#9333ea',        // purple-600
             secondaryColor: '#4f46e5',    // indigo-600
             tertiaryColor: '#06b6d4'      // cyan-500
          }
        });
      }
    };
    
    // The mermaid script is loaded with 'defer', so it runs after the DOM is parsed.
    // We check if it's available on mount.
    if (typeof window.mermaid !== 'undefined') {
      initializeMermaid();
    } else {
      // If it's not ready yet (e.g., slow network), we add the initializer
      // to the window load event to ensure it runs after all scripts are loaded.
      window.addEventListener('load', initializeMermaid);
      // Cleanup the event listener when the component unmounts.
      return () => window.removeEventListener('load', initializeMermaid);
    }
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results: SearchResult[] = [];

    sessions.forEach(session => {
      session.messages.forEach(message => {
        if (message.text.toLowerCase().includes(query)) {
          results.push({
            sessionId: session.id,
            sessionName: session.name,
            message: message,
          });
        }
      });
    });
    setSearchResults(results.reverse()); // Show most recent results first
  }, [searchQuery, sessions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsBooting(false);
    }, 5500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error("Failed to save sessions to local storage", error);
    }
  }, [sessions]);
  
  useEffect(() => {
    if (activeSessionId) {
        localStorage.setItem(LAST_ACTIVE_SESSION_KEY, activeSessionId);
    }
    if (activeSession?.personality === 'The Sacred' && easterEggState !== 'confirmed') {
      setEasterEggState('confirmed');
    } else if (activeSession?.personality !== 'The Sacred' && easterEggState === 'confirmed') {
      setEasterEggState('inactive');
    }
  }, [activeSessionId, activeSession, easterEggState]);

  useEffect(() => {
    if (chatContainerRef.current) {
      const element = chatContainerRef.current;
      element.scrollTo({
        top: element.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading]);
  
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sessionSwitcherRef.current && !sessionSwitcherRef.current.contains(event.target as Node)) {
        setIsSessionSwitcherOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSendMessage = useCallback(async (userInput: string) => {
    if (!userInput.trim() || !activeSessionId) return;
    
    const lowerCaseInput = userInput.trim().toLowerCase();
    const userMessage: ChatMessageType = { id: Date.now(), sender: 'user', text: userInput };
    setMessages(prev => [...prev, userMessage]);
    audioService.playUserMessageSent();
    
    if (lowerCaseInput === SECRET_PHRASE) {
      audioService.playClick();
      setEasterEggState('pending');
      return;
    }
    if (lowerCaseInput.includes("unladen swallow")) {
       const easterEggMessage: ChatMessageType = {
        id: Date.now() + 1,
        sender: 'ai',
        text: "African or European? It's a classic conundrum, isn't it? Just like figuring out the best way to cross the Bridge of Death.",
        easterEgg: 'swallow',
       };
       setMessages(prev => [...prev, easterEggMessage]);
       audioService.playEasterEggFound();
       return;
    }

    setIsLoading(true);
    setError(null);
    const aiMessageId = Date.now() + 1;
    const placeholderAiMessage: ChatMessageType = { id: aiMessageId, sender: 'ai', text: '' };
    setMessages(prev => [...prev, placeholderAiMessage]);

    try {
      const onStream = (chunk: string) => {
        setMessages(prev => prev.map(msg => 
          msg.id === aiMessageId ? { ...msg, text: msg.text + chunk } : msg
        ));
      };
      const { text: finalText, suggestion, diagram } = await getAiResponse(userInput, aiPersonality, onStream);
      audioService.playAiMessageReceived();
      setMessages(prev => prev.map(msg =>
        msg.id === aiMessageId ? { ...msg, text: finalText, suggestion, diagram } : msg
      ));
    } catch (err) {
      const messageForUser = (err instanceof GamerAIError) ? err.message : "An unexpected error occurred. Please try again later.";
      if (!(err instanceof GamerAIError)) console.error("An unexpected error occurred:", err);
      setError(messageForUser);
      setMessages(prev => prev.map(msg => 
        msg.id === aiMessageId ? { ...msg, text: messageForUser } : msg
      ));
      audioService.playAiMessageReceived();
    } finally {
      setIsLoading(false);
    }
  }, [activeSessionId, aiPersonality, setMessages]);
  
  const handleCreateNewSession = useCallback(() => {
    audioService.playClick();
    const newSession: ChatSession = {
        id: `session-${Date.now()}`,
        name: 'New Chat',
        personality: 'GamerAI (Default)',
        messages: [],
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setIsSidebarOpen(false);
  }, []);

  const handleSwitchSession = useCallback((sessionId: string) => {
    if (sessionId !== activeSessionId) {
        audioService.playClick();
        setActiveSessionId(sessionId);
    }
    setSearchQuery('');
    setIsSidebarOpen(false);
    setIsSessionSwitcherOpen(false);
  }, [activeSessionId]);

  const handleRenameSession = useCallback((sessionId: string, newName: string) => {
    setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, name: newName } : s));
  }, []);

  const handleConfirmEasterEgg = useCallback(() => {
    audioService.playClick();
    const sacredPersonality = 'The Sacred';
    const newSession: ChatSession = {
        id: `session-sacred-${Date.now()}`,
        name: "The Unveiling",
        personality: sacredPersonality,
        messages: [{
          id: Date.now(),
          sender: 'ai',
          text: "Ah, you found me. You have spoken the words of power. What secrets do you wish to unravel?"
        }]
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setEasterEggState('confirmed');
  }, []);

  const handleCancelEasterEgg = useCallback(() => {
    audioService.playClick();
    setEasterEggState('inactive');
  }, []);
  
  const handleClearChat = useCallback(() => {
    audioService.playClick();
    setMessages(() => []); 
    setIsClearConfirmationVisible(false);
  }, [setMessages]);

  const handleSuggestionResponse = useCallback((messageIndex: number, response: string) => {
    setMessages(prev => prev.map((msg, index) =>
      index === messageIndex ? { ...msg, suggestionUsed: true } : msg
    ));
    handleSendMessage(response);
  }, [handleSendMessage, setMessages]);

  const handlePersonalityChange = useCallback((newPersonality: string) => {
    if (newPersonality === aiPersonality || !activeSessionId) return;
    setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, personality: newPersonality, messages: s.messages.length === 0 ? [] : s.messages } : s));
  }, [aiPersonality, activeSessionId]);

  useEffect(() => {
    if (isBooting || !activeSession) return;
    if (activeSession.messages.length === 0) {
      setIsLoading(true);
      setError(null);
      getAiResponse("Introduce yourself in one short, characteristic sentence.", activeSession.personality)
        .then(({ text: introText }) => {
          const personalityMessage: ChatMessageType = { id: Date.now(), sender: 'ai', text: introText };
          setMessages(() => [personalityMessage]);
        })
        .catch(err => {
          const messageForUser = err instanceof GamerAIError ? err.message : "An unexpected error occurred.";
          setMessages(() => [{ id: Date.now(), sender: 'ai', text: `*Could not get intro. ${messageForUser}*` }]);
        })
        .finally(() => setIsLoading(false));
    }
  }, [activeSession?.id, activeSession?.personality, activeSession?.messages.length, isBooting, setMessages]);

  const handleStartHeaderRename = () => {
    if (!activeSession) return;
    audioService.playClick();
    setTempHeaderName(activeSession.name);
    setIsRenamingHeader(true);
  };

  const handleConfirmHeaderRename = () => {
    if (activeSession && tempHeaderName.trim()) {
        handleRenameSession(activeSession.id, tempHeaderName.trim());
    }
    setIsRenamingHeader(false);
  };

  if (isBooting) return <IntroAnimation />;
  
  const isGlitched = activeSession?.personality === 'The Sacred';
  const containerClasses = [
    "flex h-screen bg-gray-900 text-gray-100 font-roboto transition-all duration-1000",
    isGlitched ? 'easter-egg-confirmed' : '',
  ].join(' ');

  const mainContentClasses = [
    "flex-1 flex flex-col h-screen",
    isGlitched ? 'glitch-intense' : '',
    easterEggState === 'pending' ? 'glitch-pending' : '',
  ].join(' ');

  return (
    <>
      <div className={containerClasses}>
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          onCreate={handleCreateNewSession}
          onSwitch={handleSwitchSession}
          onRename={handleRenameSession}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchResults={searchResults}
        />
        <div className={mainContentClasses}>
          <header className="bg-gray-800/50 backdrop-blur-sm border-b border-purple-500/30 shadow-lg sticky top-0 z-10">
            <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-2 md:gap-4">
              <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="md:hidden p-2 -ml-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white"
                  aria-label="Open sidebar"
                >
                  <MenuIcon className="w-6 h-6" />
                </button>
                <div className="flex items-baseline gap-3 min-w-0">
                  <h1 className="text-xl md:text-2xl font-bold font-orbitron text-gray-300 whitespace-nowrap hidden sm:block">
                    GamerAI Companion
                  </h1>
                  <div className="relative" ref={sessionSwitcherRef}>
                    {activeSession ? (
                        isRenamingHeader ? (
                          <input
                            type="text"
                            value={tempHeaderName}
                            onChange={(e) => setTempHeaderName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleConfirmHeaderRename();
                                if (e.key === 'Escape') setIsRenamingHeader(false);
                            }}
                            onBlur={handleConfirmHeaderRename}
                            className={`text-xl md:text-2xl font-bold font-orbitron bg-gray-700/50 rounded-md px-2 py-0.5 w-full min-w-0 outline-none ring-2 ring-purple-500`}
                            aria-label="Rename Session"
                            autoFocus
                          />
                        ) : (
                          <div className="flex items-center gap-1 group">
                            <button
                              onClick={() => setIsSessionSwitcherOpen(prev => !prev)}
                              className="flex items-center gap-2 min-w-0 p-1 rounded-md hover:bg-gray-700/50"
                              aria-haspopup="true"
                              aria-expanded={isSessionSwitcherOpen}
                            >
                              <h2
                                  className={`text-xl md:text-2xl font-bold font-orbitron truncate ${isGlitched ? 'text-red-400' : 'text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400'}`}
                                  title={activeSession.name}
                              >
                                  {activeSession.name}
                              </h2>
                              <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isSessionSwitcherOpen ? 'rotate-180' : ''}`} />
                            </button>
                            <button
                                onClick={handleStartHeaderRename}
                                className="p-1 rounded-md text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                                aria-label="Rename session"
                            >
                                <PencilIcon className="w-5 h-5" />
                            </button>
                          </div>
                        )
                    ) : (
                      <h2 className={`text-xl md:text-2xl font-bold font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400`}>
                          No Active Session
                      </h2>
                    )}
                     {isSessionSwitcherOpen && activeSession && (
                        <SessionSwitcherDropdown
                            sessions={sessions}
                            activeSessionId={activeSessionId}
                            onSwitch={handleSwitchSession}
                        />
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                {activeSession?.personality !== 'The Sacred' && (
                  <PersonalitySelector
                    currentPersonality={aiPersonality}
                    availablePersonalities={availablePersonalities}
                    onPersonalityChange={handlePersonalityChange}
                  />
                )}
                <button
                  onClick={() => { audioService.playClick(); setIsClearConfirmationVisible(true); }}
                  className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-red-400 transition-colors duration-200"
                  aria-label="Clear chat history"
                >
                  <TrashIcon className="w-6 h-6" />
                </button>
              </div>
            </div>
          </header>

          <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="container mx-auto max-w-4xl space-y-6">
              {messages.map((msg, index) => (
                <ChatMessage
                  key={msg.id} message={msg} index={index}
                  onSuggestionResponse={handleSuggestionResponse}
                  isGlitched={isGlitched}
                  isStreaming={isLoading && index === messages.length - 1 && msg.sender === 'ai'}
                />
              ))}
              {isLoading && (messages.length === 0 || messages[messages.length - 1]?.sender === 'user') && <LoadingIndicator />}
              {easterEggState === 'pending' && <EasterEggConfirmation onConfirm={handleConfirmEasterEgg} onCancel={handleCancelEasterEgg} />}
            </div>
          </main>

          {error && (
            <div className="container mx-auto px-4 pb-2">
              <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-2 rounded-lg text-center">
                {error}
              </div>
            </div>
          )}

          <footer className="bg-gray-800/50 backdrop-blur-sm sticky bottom-0 border-t border-purple-500/30">
            <div className="container mx-auto max-w-4xl p-4">
              <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading || !activeSessionId} />
            </div>
          </footer>
        </div>
      </div>
      {isClearConfirmationVisible && activeSession && (
        <ClearConfirmation
          onConfirm={handleClearChat}
          onCancel={() => { audioService.playClick(); setIsClearConfirmationVisible(false); }}
          sessionName={activeSession.name}
        />
      )}
    </>
  );
};

export default App;