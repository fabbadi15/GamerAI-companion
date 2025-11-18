import React, { useState } from 'react';
import { ChatMessage as ChatMessageType } from '../types';
import { UserIcon, GamerAIIcon, ClipboardIcon, CheckIcon, SendIcon } from './Icons';
import { Diagram } from './Diagram';
import { audioService } from '../services/audioService';

interface ChatMessageProps {
  message: ChatMessageType;
  index: number;
  onSuggestionResponse: (index: number, response: string) => void;
  isGlitched?: boolean;
  isStreaming?: boolean;
}

const swallowEasterEggArt = `<pre class="font-mono text-cyan-300 text-xs leading-tight">
  //..
 //  \\\\
 ||  ||
 \\\\__//
</pre>`;

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, index, onSuggestionResponse, isGlitched, isStreaming }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [followUpInput, setFollowUpInput] = useState('');
  const isUser = message.sender === 'user';

  const wrapperClasses = isUser ? 'flex justify-end items-start gap-3' : 'flex justify-start items-start gap-3';
  
  let bubbleClasses = isUser
    ? 'bg-purple-600 hover:bg-purple-500 text-white rounded-l-2xl rounded-tr-2xl'
    : 'bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-r-2xl rounded-tl-2xl';

  if (isGlitched && !isUser) {
    bubbleClasses = 'bg-red-900/50 hover:bg-red-900/70 border border-red-500/30 text-red-200 rounded-2xl';
  } else if (message.easterEgg) {
    bubbleClasses += ' easter-egg-bubble';
  }

  const proseClasses = [
    "prose prose-invert prose-sm max-w-none",
    (isGlitched && !isUser) ? 'glitch-text' : ''
  ].join(' ').trim();
  
  const getMessageContent = () => {
    let content = message.text.replace(/\n/g, '<br />');
    if (message.easterEgg === 'swallow') {
      content = `${swallowEasterEggArt}<br />${content}`;
    }
    return content;
  }

  const handleCopy = () => {
    if (isCopied) return;
    audioService.playClick();
    navigator.clipboard.writeText(message.text).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
      console.error("Failed to copy text:", err);
    });
  };

  const Avatar = () => (
    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${isUser ? 'bg-gray-600' : isGlitched ? 'bg-red-900' : 'bg-gradient-to-br from-purple-600 to-cyan-500'}`}>
      {isUser ? <UserIcon className="w-6 h-6 text-gray-300" /> : <GamerAIIcon className={`w-6 h-6 ${isGlitched ? 'text-red-400' : 'text-white'}`} />}
    </div>
  );
  
  const handleButtonClick = (response: string) => {
    audioService.playClick();
    onSuggestionResponse(index, response);
  };

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (followUpInput.trim()) {
        audioService.playClick();
        onSuggestionResponse(index, followUpInput);
        setFollowUpInput('');
    }
  };

  const buttonBgClass = isGlitched ? 'bg-red-900/70' : 'bg-gray-800/50';
  const buttonHoverTextClass = isGlitched ? 'hover:text-red-300' : 'hover:text-white';
  
  const suggestionText = message.suggestion || '';
  // Check for open-ended questions to show an input field
  const openQuestionWords = ['what', 'why', 'how', 'when', 'where', 'which', 'who'];
  const isFollowUpQuestion = openQuestionWords.some(word => suggestionText.toLowerCase().startsWith(word));


  return (
    <div className={wrapperClasses}>
      {!isUser && <Avatar />}
      <div className={`relative group max-w-xl lg:max-w-2xl px-5 py-3 shadow-md transition-colors duration-200 ${bubbleClasses}`}>
        {!isUser && !isStreaming && message.text && (
           <button
            onClick={handleCopy}
            className={`absolute top-2 right-2 p-1 rounded-full text-gray-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 ${buttonBgClass} ${buttonHoverTextClass}`}
            aria-label={isCopied ? "Copied to clipboard" : "Copy response"}
          >
            {isCopied ? (
              <CheckIcon className="w-5 h-5 text-green-400" />
            ) : (
              <ClipboardIcon className="w-5 h-5" />
            )}
          </button>
        )}
        <div className="flex items-end">
          <div className={proseClasses} dangerouslySetInnerHTML={{ __html: getMessageContent() }}>
          </div>
          {isStreaming && <span className={`blinking-cursor ${isGlitched ? 'blinking-cursor-glitched' : ''}`}></span>}
        </div>


        {message.diagram && (
            <div className="mt-4 pt-3 border-t border-gray-600/50">
                <Diagram diagramCode={message.diagram} id={`diagram-${message.id}`} />
            </div>
        )}
        
        {message.sender === 'ai' && message.suggestion && !message.suggestionUsed && !isStreaming && (
          <div className="mt-4 pt-3 border-t border-gray-600/50">
            <p className="text-sm text-gray-300 mb-3">{message.suggestion}</p>
            {isFollowUpQuestion ? (
              <form onSubmit={handleFollowUpSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={followUpInput}
                  onChange={(e) => setFollowUpInput(e.target.value)}
                  placeholder="Your answer..."
                  className="flex-1 bg-gray-800 text-gray-200 placeholder-gray-500 rounded-full py-1.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
                  aria-label="Follow-up response input"
                  autoFocus
                />
                <button
                  type="submit"
                  className="bg-purple-600 text-white rounded-full p-2 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-700 focus:ring-purple-500 transition-all duration-300 transform hover:scale-110 active:scale-95"
                  aria-label="Send follow-up response"
                >
                  <SendIcon className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="flex gap-2">
                <button 
                  onClick={() => handleButtonClick('Yes')}
                  className="bg-green-500/20 hover:bg-green-500/40 text-green-300 text-sm font-bold py-1 px-4 rounded-full transition-all duration-200 hover:-translate-y-0.5"
                >
                  Yes
                </button>
                <button 
                  onClick={() => handleButtonClick('No')}
                  className="bg-red-500/20 hover:bg-red-500/40 text-red-300 text-sm font-bold py-1 px-4 rounded-full transition-all duration-200 hover:-translate-y-0.5"
                >
                  No
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      {isUser && <Avatar />}
    </div>
  );
};
