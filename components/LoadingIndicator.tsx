import React, { useState, useEffect } from 'react';
import { GamerAIIcon } from './Icons';

const loadingMessages = [
  "Consulting the Elder Scrolls...",
  "Compiling shaders...",
  "Rerouting power to the strategy core...",
  "Searching the Pokedex for answers...",
  "Buffering tactical data...",
  "Asking the G-Man for advice...",
  "Rolling for initiative...",
  "Mining for more Vespene gas...",
  "Calibrating the V.A.T.S....",
  "Warming up the portal gun...",
];


export const LoadingIndicator: React.FC = () => {
    const [currentMessage, setCurrentMessage] = useState(loadingMessages[0]);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setCurrentMessage(prevMessage => {
                let newMessage;
                do {
                    newMessage = loadingMessages[Math.floor(Math.random() * loadingMessages.length)];
                } while (newMessage === prevMessage);
                return newMessage;
            });
        }, 2500); // Change text every 2.5 seconds

        return () => clearInterval(intervalId); // Cleanup on unmount
    }, []);

    return (
        <div className="flex justify-start items-start gap-3">
            <div className="loading-avatar flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-cyan-500">
                <GamerAIIcon className="w-6 h-6 text-white" />
            </div>
            <div className="loading-bubble relative bg-gray-700 text-gray-200 rounded-r-2xl rounded-tl-2xl px-5 py-4 max-w-sm overflow-hidden">
                <span key={currentMessage} className="relative z-10 text-gray-400 animate-fade-in-fast">
                    {currentMessage}
                </span>
            </div>
        </div>
    );
};