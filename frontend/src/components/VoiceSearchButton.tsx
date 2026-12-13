import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

interface VoiceSearchButtonProps {
  onTranscript: (spokenText: string) => void;
  onInterimTranscript?: (partialText: string) => void;
  onListeningChange?: (isListening: boolean) => void;
  onError?: (message: string | null) => void;
  silenceTimeoutMs?: number;
}

export const VoiceSearchButton: React.FC<VoiceSearchButtonProps> = ({
  onTranscript,
  onInterimTranscript,
  onListeningChange,
  onError,
  silenceTimeoutMs = 1500,
}) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const latestTranscriptRef = useRef<string>('');
  const silenceTimerRef = useRef<number | null>(null);
  const committedRef = useRef<boolean>(false);

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearSilenceTimer();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const updateListening = (listening: boolean) => {
    setIsListening(listening);
    if (onListeningChange) onListeningChange(listening);
  };

  const commitFinalTranscript = () => {
    if (committedRef.current) return;
    committedRef.current = true;
    clearSilenceTimer();

    const cleaned = latestTranscriptRef.current.trim().replace(/[.,!?]+$/g, '');
    latestTranscriptRef.current = '';
    if (cleaned) {
      onTranscript(cleaned);
    }
  };

  const handleToggleVoice = () => {
    if (onError) onError(null);

    if (isListening && recognitionRef.current) {
      clearSilenceTimer();
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      commitFinalTranscript();
      updateListening(false);
      return;
    }

    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      if (onError) {
        onError('Voice search is supported in Chrome, Edge, and Safari browsers.');
      }
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'en-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = true;

      latestTranscriptRef.current = '';
      committedRef.current = false;

      recognition.onstart = () => {
        updateListening(true);
      };

      recognition.onresult = (event) => {
        let fullText = '';
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i]?.[0]?.transcript || '';
          fullText += piece + ' ';
        }
        const normalized = fullText.replace(/\s+/g, ' ').trim();
        latestTranscriptRef.current = normalized;

        // Show live interim text in input without submitting mid-sentence
        if (onInterimTranscript && normalized) {
          onInterimTranscript(normalized);
        }

        // Wait until user pauses after finishing their complete sentence
        clearSilenceTimer();
        silenceTimerRef.current = window.setTimeout(() => {
          try {
            recognition.stop();
          } catch {
            // Ignore
          }
          commitFinalTranscript();
          updateListening(false);
        }, silenceTimeoutMs);
      };

      recognition.onerror = (event) => {
        clearSilenceTimer();
        updateListening(false);
        if (!onError) return;

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          onError('Microphone access blocked. Allow mic permission in your browser address bar.');
        } else if (event.error === 'no-speech') {
          onError('No voice detected. Tap the mic and speak clearly.');
        } else if (event.error === 'audio-capture') {
          onError('No microphone detected on this device.');
        } else if (event.error !== 'aborted') {
          onError('Could not recognize speech. Please try again.');
        }
      };

      recognition.onend = () => {
        clearSilenceTimer();
        commitFinalTranscript();
        updateListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      updateListening(false);
      if (onError) {
        onError('Unable to start voice search. Please check microphone permissions.');
      }
    }
  };

  return (
    <button
      type="button"
      className={`pg-voice-btn ${isListening ? 'listening' : ''}`}
      onClick={handleToggleVoice}
      title={isListening ? 'Tap to finish speaking' : 'Speak complete sentence or medicine name'}
      aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
    >
      {isListening ? <MicOff size={17} /> : <Mic size={17} />}
    </button>
  );
};
