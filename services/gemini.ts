
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';

export interface VoiceAssistantCallbacks {
  onTranscript: (text: string, role: 'user' | 'model') => void;
  onError: (error: string) => void;
  onConnectionStatus: (connected: boolean) => void;
}

export class GeminiVoiceAssistant {
  private ai: GoogleGenAI;
  private sessionPromise: Promise<any> | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private stream: MediaStream | null = null;

  constructor() {
    // Safely access API key, defaulting to empty string if undefined to prevent constructor crash
    const apiKey = process.env.API_KEY || '';
    if (!apiKey) {
      console.warn("Gemini API Key is missing");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async connect(callbacks: VoiceAssistantCallbacks) {
    try {
      this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      this.sessionPromise = this.ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            callbacks.onConnectionStatus(true);
            this.startMicStream();
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
              callbacks.onTranscript(message.serverContent.outputTranscription.text, 'model');
            } else if (message.serverContent?.inputTranscription) {
              callbacks.onTranscript(message.serverContent.inputTranscription.text, 'user');
            }

            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && this.outputAudioContext) {
              this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
              const audioBuffer = await this.decodeAudioData(
                this.decodeBase64(base64Audio),
                this.outputAudioContext,
                24000,
                1
              );
              const source = this.outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(this.outputAudioContext.destination);
              source.addEventListener('ended', () => this.sources.delete(source));
              source.start(this.nextStartTime);
              this.nextStartTime += audioBuffer.duration;
              this.sources.add(source);
            }

            if (message.serverContent?.interrupted) {
              this.sources.forEach(s => {
                try {
                  s.stop();
                } catch (e) {
                  // Ignore if already stopped
                }
              });
              this.sources.clear();
              this.nextStartTime = 0;
            }
          },
          onerror: (e: ErrorEvent) => callbacks.onError(e.message || 'An error occurred with the AI session'),
          onclose: (e: CloseEvent) => callbacks.onConnectionStatus(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: 'Você é um grande mestre de xadrez do Pará chamado "Mestre Tucupi". Você é instrutor no aplicativo "Xadrez Pará". Ajude os jogadores com dicas de aberturas, táticas e regras. Fale de forma breve e encorajadora. Use gírias paraenses ocasionalmente como "égua", "pai d\'égua", mas mantenha o profissionalismo.',
        },
      });
    } catch (err: any) {
      callbacks.onError(err.message);
    }
  }

  private startMicStream() {
    if (!this.inputAudioContext || !this.stream || !this.sessionPromise) return;
    const source = this.inputAudioContext.createMediaStreamSource(this.stream);
    const processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

    processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = this.createPcmBlob(inputData);
      
      this.sessionPromise?.then(session => {
        session.sendRealtimeInput({ media: pcmBlob });
      });
    };

    source.connect(processor);
    processor.connect(this.inputAudioContext.destination);
  }

  private createPcmBlob(data: Float32Array): Blob {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: this.encodeBase64(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  private decodeBase64(base64: string): Uint8Array {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  private encodeBase64(bytes: Uint8Array): string {
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private async decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  async disconnect() {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    
    this.sessionPromise?.then(s => s.close());
    this.sessionPromise = null;

    this.sources.forEach(s => {
      try {
        s.stop();
      } catch (e) {
        // Ignore
      }
    });
    this.sources.clear();

    if (this.inputAudioContext) {
      await this.inputAudioContext.close();
      this.inputAudioContext = null;
    }
    if (this.outputAudioContext) {
      await this.outputAudioContext.close();
      this.outputAudioContext = null;
    }
  }
}
