import { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { float32ToInt16, arrayBufferToBase64, PCMPlayer } from '../utils/audio-utils';

export interface Transcription {
  id: string;
  text: string;
  sender: 'user' | 'model';
  timestamp: number;
}

export function useLiveAPI() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0); // Local mic volume for debugging
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const pcmPlayerRef = useRef<PCMPlayer | null>(null);
  const isConnectedRef = useRef(false);

  const addTranscription = useCallback((text: string, sender: 'user' | 'model') => {
    setTranscriptions(prev => {
      const last = prev[prev.length - 1];
      // If the last transcription is from the same sender and very recent, update it if it's a continuation
      if (last && last.sender === sender && Date.now() - last.timestamp < 2000) {
        // Simple heuristic: if the new text is longer and contains the old text, it's a partial update
        if (text.length > last.text.length && text.toLowerCase().includes(last.text.toLowerCase())) {
          return [...prev.slice(0, -1), { ...last, text, timestamp: Date.now() }];
        }
        // If it's new text, append it with a space
        if (!last.text.toLowerCase().includes(text.toLowerCase())) {
          return [...prev.slice(0, -1), { ...last, text: last.text + ' ' + text, timestamp: Date.now() }];
        }
        return prev; // Duplicate or shorter partial, ignore
      }
      return [...prev, { id: Math.random().toString(36).substr(2, 9), text, sender, timestamp: Date.now() }];
    });
  }, []);

  const connect = useCallback(async () => {
    if (isConnected || isConnecting) return;

    setIsConnecting(true);
    setError(null);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("API Key not found.");

      const ai = new GoogleGenAI({ apiKey });
      pcmPlayerRef.current = new PCMPlayer(24000);

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "You are a real-time transcription engine for Indonesian and English. Your task is to TRANSCRIBE the audio stream into TEXT. You have expert knowledge of Indonesian and English grammar and spelling. If you detect typos or incorrect sentence structures in the spoken audio, you MUST automatically correct them in the transcription. Output the transcription as clean, punctuated, and grammatically correct text parts in real-time. DO NOT speak. DO NOT answer questions. ONLY output the corrected transcription. If multiple people speak, distinguish them as 'Speaker 1:' and 'Speaker 2:'. Maintain the session for as long as the audio is streaming.",
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            isConnectedRef.current = true;
            setIsConnecting(false);
          },
          onmessage: async (message: LiveServerMessage) => {
            // We ignore audio output as per user request "sistem tidak bisa menjawab"
            /* 
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && pcmPlayerRef.current) {
              pcmPlayerRef.current.play(base64Audio);
            }
            */

            if (message.serverContent?.interrupted) {
              pcmPlayerRef.current?.stop();
            }

            // Real-time transcription handling from the model's understanding of the stream
            const userTranscription = (message as any).serverContent?.inputTranscription?.text;
            if (userTranscription) {
              addTranscription(userTranscription, 'user');
            }

            // If the model outputs text parts (which it should based on system instruction)
            const modelTranscription = (message as any).serverContent?.modelTurn?.parts?.find((p: any) => p.text)?.text;
            if (modelTranscription) {
              // In this mode, 'model' sender actually represents the transcription result
              addTranscription(modelTranscription, 'model');
            }
          },
          onclose: () => {
            setIsConnected(false);
            isConnectedRef.current = false;
            setIsConnecting(false);
          },
          onerror: (err) => {
            setError(`API Error: ${err.message}`);
            setIsConnecting(false);
            setIsConnected(false);
            isConnectedRef.current = false;
          }
        }
      });

      sessionRef.current = await sessionPromise;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      await audioContext.resume();
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        
        // Calculate local volume for UI feedback
        let sum = 0;
        for (let i = 0; i < inputData.length; i++) {
          sum += inputData[i] * inputData[i];
        }
        setVolume(Math.sqrt(sum / inputData.length));

        if (sessionRef.current && isConnectedRef.current) {
          const pcmData = float32ToInt16(inputData);
          const base64Data = arrayBufferToBase64(pcmData.buffer);
          sessionRef.current.sendRealtimeInput({
            media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
          });
        }
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

    } catch (err: any) {
      setError(err.message || "Failed to connect");
      setIsConnecting(false);
      setIsConnected(false);
      isConnectedRef.current = false;
    }
  }, [isConnected, isConnecting, addTranscription]);

  const disconnect = useCallback(() => {
    if (sessionRef.current) sessionRef.current.close();
    if (processorRef.current) processorRef.current.disconnect();
    if (audioContextRef.current) audioContextRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    if (pcmPlayerRef.current) pcmPlayerRef.current.stop();
    setIsConnected(false);
    isConnectedRef.current = false;
    setVolume(0);
  }, []);

  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  return { isConnected, isConnecting, transcriptions, error, volume, connect, disconnect };
}
