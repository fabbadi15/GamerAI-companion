export interface ChatMessage {
  id: number;
  sender: 'user' | 'ai';
  text: string;
  suggestion?: string;
  suggestionUsed?: boolean;
  diagram?: string;
  easterEgg?: 'swallow';
}

export interface ChatSession {
  id: string;
  name: string;
  personality: string;
  messages: ChatMessage[];
}

export interface SearchResult {
  sessionId: string;
  sessionName: string;
  message: ChatMessage;
}