import { createContext, useContext } from 'react';
import useAudio from '../hooks/useAudio';
import { Volume2, VolumeX } from 'lucide-react';
import { COLORS } from '../constants/colors';

const AudioContext = createContext(null);

export function useAudioContext() {
  return useContext(AudioContext);
}

export default function AudioProvider({ children }) {
  const audio = useAudio();

  return (
    <AudioContext.Provider value={audio}>
      {/* Global click/touch handler — initializes AudioContext on first interaction */}
      <div
        onClick={audio.initAudio}
        onTouchStart={audio.initAudio}
        style={{ width: '100%', height: '100%' }}
      >
        {children}
      </div>
    </AudioContext.Provider>
  );
}

/**
 * MuteToggle — floating mute button, placed in top-right of major screens.
 * Shows animated sound bars when unmuted, X icon when muted.
 */
export function MuteToggle({ style = {} }) {
  const audio = useAudioContext();
  if (!audio) return null;

  return (
    <button
      id="mute-toggle-btn"
      onClick={(e) => { e.stopPropagation(); audio.toggleMute(); }}
      title={audio.muted ? 'Unmute sound' : 'Mute sound'}
      aria-label={audio.muted ? 'Unmute audio' : 'Mute audio'}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderRadius: '50%',
        background: audio.muted
          ? 'rgba(239,68,68,0.15)'
          : `rgba(37,99,235,0.18)`,
        border: `1.5px solid ${audio.muted ? 'rgba(239,68,68,0.35)' : 'rgba(37,99,235,0.4)'}`,
        cursor: 'pointer',
        transition: 'background 0.2s, border-color 0.2s, transform 0.15s',
        flexShrink: 0,
        ...style,
      }}
    >
      {audio.muted ? (
        <VolumeX size={18} color="#F87171" />
      ) : (
        <Volume2 size={18} color="#60A5FA" />
      )}
    </button>
  );
}
