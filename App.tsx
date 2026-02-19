
import React, { useState, useRef, useEffect } from 'react';
import { EMOJIS, MAX_SELECTION, THEMES } from './constants';
import { AppState, StoryResult, EmojiItem, ThemeType, ThemeConfig } from './types';
import { generateBedtimeStory, decodeAudioData } from './services/geminiService';

const App: React.FC = () => {
  const [selectedEmojis, setSelectedEmojis] = useState<EmojiItem[]>([]);
  const [appState, setAppState] = useState<AppState>(AppState.THEME_SELECTION);
  const [selectedTheme, setSelectedTheme] = useState<ThemeType>('forest');
  const [story, setStory] = useState<StoryResult | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const themeConfig = THEMES.find(t => t.id === selectedTheme) || THEMES[1];

  const toggleEmoji = (item: EmojiItem) => {
    if (selectedEmojis.find(e => e.emoji === item.emoji)) {
      setSelectedEmojis(prev => prev.filter(e => e.emoji !== item.emoji));
    } else if (selectedEmojis.length < MAX_SELECTION) {
      setSelectedEmojis(prev => [...prev, item]);
    }
  };

  const handleCreateStory = async () => {
    if (selectedEmojis.length === 0) return;
    setAppState(AppState.GENERATING);
    try {
      const result = await generateBedtimeStory(
        selectedEmojis.map(e => e.label),
        selectedTheme
      );
      setStory(result);
      setAppState(AppState.READING);
    } catch (error) {
      console.error(error);
      alert("¡Vaya! La magia ha tenido un problema. Intenta de nuevo.");
      setAppState(AppState.SELECTING);
    }
  };

  const playStoryAudio = async () => {
    if (!story?.audioData) return;
    if (isAudioPlaying) {
      audioSourceRef.current?.stop();
      setIsAudioPlaying(false);
      return;
    }

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const ctx = audioContextRef.current;
      const binary = atob(story.audioData);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const buffer = await decodeAudioData(bytes, ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => setIsAudioPlaying(false);
      audioSourceRef.current = source;
      source.start();
      setIsAudioPlaying(true);
    } catch (err) {
      console.error("Error playing audio", err);
    }
  };

  const resetApp = () => {
    audioSourceRef.current?.stop();
    setAppState(AppState.THEME_SELECTION);
    setSelectedEmojis([]);
    setStory(null);
    setIsAudioPlaying(false);
  };

  return (
    <div className={`min-h-screen flex flex-col items-center p-4 md:p-8 transition-colors duration-700 ${themeConfig.bgClass}`}>
      <header className="mb-8 text-center animate-[fadeIn_0.5s_ease-out]">
        <h1 className={`text-4xl md:text-5xl font-bold mb-2 ${themeConfig.textClass} drop-shadow-sm`}>
          ✨ Cuentos de Vicente ✨
        </h1>
        <p className={`${themeConfig.textClass} opacity-80 font-medium`}>
          Historias mágicas para un sueño feliz
        </p>
      </header>

      {appState === AppState.THEME_SELECTION && (
        <div className={`w-full max-w-2xl rounded-3xl shadow-2xl p-8 border-4 ${themeConfig.cardClass} animate-[scaleUp_0.4s_ease-out]`}>
          <h2 className={`text-2xl font-bold mb-6 text-center ${themeConfig.textClass}`}>¿Dónde irá Vicente hoy?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => { setSelectedTheme(t.id); setAppState(AppState.SELECTING); }}
                className={`flex flex-col items-center gap-3 p-6 rounded-2xl transition-all hover:scale-105 active:scale-95 bg-white/40 border-2 border-transparent hover:border-white shadow-lg`}
              >
                <span className="text-6xl">{t.icon}</span>
                <span className={`text-xl font-bold ${themeConfig.textClass}`}>{t.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {appState === AppState.SELECTING && (
        <div className={`w-full max-w-2xl rounded-3xl shadow-2xl p-6 border-4 ${themeConfig.cardClass} animate-[fadeIn_0.4s_ease-out]`}>
          <div className="flex justify-between items-center mb-6">
            <button onClick={() => setAppState(AppState.THEME_SELECTION)} className={`text-sm font-bold underline ${themeConfig.textClass}`}>
              ⬅️ Cambiar lugar
            </button>
            <div className={`px-4 py-1 rounded-full font-bold ${themeConfig.accentClass}`}>
              {selectedEmojis.length} / {MAX_SELECTION}
            </div>
          </div>

          <h2 className={`text-xl font-bold mb-4 ${themeConfig.textClass}`}>Elige dibujos para el cuento:</h2>
          <div className="grid grid-cols-4 sm:grid-cols-4 gap-3 mb-8">
            {EMOJIS.map((item) => {
              const isSelected = selectedEmojis.some(e => e.emoji === item.emoji);
              return (
                <button
                  key={item.emoji}
                  onClick={() => toggleEmoji(item)}
                  className={`
                    flex flex-col items-center justify-center p-3 rounded-2xl transition-all
                    ${isSelected 
                      ? `${themeConfig.accentClass} scale-105 shadow-lg` 
                      : 'bg-white/30 hover:bg-white/50 active:scale-95 border-2 border-white/20'}
                  `}
                >
                  <span className="text-4xl mb-1">{item.emoji}</span>
                  <span className={`text-[9px] font-black uppercase text-center leading-tight ${isSelected ? '' : 'text-gray-600'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleCreateStory}
            disabled={selectedEmojis.length === 0}
            className={`
              w-full py-5 rounded-2xl text-2xl font-black transition-all shadow-xl
              ${selectedEmojis.length > 0
                ? `${themeConfig.accentClass} hover:opacity-90 active:scale-95`
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'}
            `}
          >
            🌟 ¡CONTAR CUENTO! 🌟
          </button>
        </div>
      )}

      {appState === AppState.GENERATING && (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
          <div className="relative">
            <div className="animate-spin text-8xl mb-4">🌀</div>
            <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-4xl animate-bounce">
              ✨
            </div>
          </div>
          <h2 className={`text-3xl font-bold animate-pulse ${themeConfig.textClass}`}>
            Buscando a Vicente...
          </h2>
          <p className={`${themeConfig.textClass} mt-2 opacity-70`}>La magia está preparando los colores y sonidos</p>
        </div>
      )}

      {appState === AppState.READING && story && (
        <div className={`w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden border-8 border-white animate-[scaleUp_0.5s_ease-out] ${themeConfig.cardClass}`}>
          {story.imageUrl && (
            <div className="w-full aspect-square overflow-hidden shadow-inner border-b-4 border-white/20">
              <img 
                src={story.imageUrl} 
                alt="Dibujo del cuento" 
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <div className="p-8">
            <div className="flex justify-center gap-4 mb-6">
              {selectedEmojis.map(e => (
                <span key={e.emoji} className="text-4xl p-3 bg-white/50 rounded-2xl shadow-sm">{e.emoji}</span>
              ))}
            </div>
            
            <p className={`text-2xl md:text-3xl leading-relaxed font-bold italic mb-10 text-center ${themeConfig.textClass}`}>
              {story.text}
            </p>

            <div className="flex flex-col gap-4">
              {story.audioData && (
                <button
                  onClick={playStoryAudio}
                  className={`
                    flex items-center justify-center gap-4 py-6 rounded-3xl text-2xl font-black transition-all shadow-lg
                    ${isAudioPlaying 
                      ? 'bg-red-500 text-white scale-95' 
                      : `${themeConfig.accentClass} hover:scale-105 active:scale-95`}
                  `}
                >
                  {isAudioPlaying ? '⏹️ PARAR' : '🔊 ESCUCHAR'}
                </button>
              )}
              
              <button
                onClick={resetApp}
                className={`w-full py-4 font-black transition-colors ${themeConfig.textClass} opacity-60 hover:opacity-100 uppercase tracking-widest text-sm`}
              >
                🌈 Crear otro cuento para Vicente
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className={`mt-auto py-8 font-bold text-sm ${themeConfig.textClass} opacity-50`}>
        Cuentos para Vicente &copy; {new Date().getFullYear()}
      </footer>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default App;
