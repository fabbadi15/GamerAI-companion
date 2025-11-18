// A helper function to play sounds, handling potential interruptions.
const playSound = (audio: HTMLAudioElement) => {
  // If the audio is already playing, stop it and play from the beginning.
  // This prevents sounds from overlapping if the user interacts very quickly.
  if (!audio.paused) {
    audio.pause();
    audio.currentTime = 0;
  }
  audio.play().catch(error => console.error("Audio playback failed:", error));
};

// A short, sharp click for UI interactions
const clickSound = new Audio(
  'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSd2T19PANf90/1v9x/w/9v/4//3/+X/6f/p/+3/8P/2//b/9v/4//n//v//AAD/AP8A/wD/AP8A/wD/AAAA/wD/AP8A/wD/AAAA/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A'
);
clickSound.volume = 0.5; // Make it subtle

// A short, slightly ascending tone for user messages
const userMessageSound = new Audio(
  'data:audio/wav;base64,UklGRkYAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAA/v/i/8D/uv+x/6f/mv+P/4f/gf98/3X/cP9p/2f/Zv9p/23/cv94/4H/j/+h/7L/wf/T/+f/'
);
userMessageSound.volume = 0.6;

// A short, slightly descending tone for AI messages
const aiMessageSound = new Audio(
  'data:audio/wav;base64,UklGRkYAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAA+v/X/8P/t/+o/5f/jP+C/3r/b/9k/2L/Yv9l/2r/c/9+/4T/kv+n/7f/w//U/v//'
);
aiMessageSound.volume = 0.6;

// A pleasant chime for finding a secret
const easterEggSound = new Audio(
  'data:audio/wav;base64,UklGRlIAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YUgAAACAgACAf/5/f35/e3x7dHxwdnBvcG9ubm1sa2ZpZGVjYWJhYWBgX15dXFpZWVhXVlRTUlFPUk9OTk1MS0hIR0ZFRENCQUA/PT49PDs6OTg3NjU0MzIxMC8uLQorKScoJyYlJCMiISAfHh0cGxoZGBcWFRQTFBMSERAPEg8QDw4NDAsKCgkIBwYFBAMCAQAA//v/5P/p/+j/6f/o/+n/6f/q/+r/7P/t/+7/8P/z//X//f8A'
);
easterEggSound.volume = 0.7;


export const audioService = {
  playClick: () => playSound(clickSound),
  playUserMessageSent: () => playSound(userMessageSound),
  playAiMessageReceived: () => playSound(aiMessageSound),
  playEasterEggFound: () => playSound(easterEggSound),
};