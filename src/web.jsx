/**
 * The player as a web page.
 *
 * On a desktop the window belongs to Electron, which hands the app its files
 * through `window.cupid`. In a browser there is no Electron, so this gives the
 * app the same few calls, three demo songs, and a desk to sit on.
 */
import { useEffect, useRef, useState } from 'react';
import './web.css';

const base = import.meta.env.BASE_URL;

const DEMO = [
  { file: 'demo/night-bus.mp3', title: 'night bus', artist: 'demo tape', art: `${base}demo/night-bus.png` },
  { file: 'demo/chai-at-2am.mp3', title: 'chai at 2am', artist: 'demo tape', art: `${base}demo/chai-at-2am.png` },
  { file: 'demo/rain-on-the-sill.mp3', title: 'rain on the sill', artist: 'demo tape', art: `${base}demo/rain-on-the-sill.png` },
];

/** The page draws the desk, and a frame inside it draws the player at the size of its window. */
export const isWeb = !window.cupid;
export const isWindow = isWeb && new URLSearchParams(location.search).has('window');

if (isWindow) {
  const say = (what) => parent.postMessage({ player: what }, location.origin);
  window.cupid = {
    web: true,
    getLocalPlaylist: async () => parent.songs ?? DEMO,
    getLocalAudioPath: async (file) => (file.startsWith('blob:') ? file : `${base}${file}`),
    minimize: () => say('small'),
    maximize: () => say('big'),
    close: () => say('close'),
    resize: () => {},
  };
}

const RATIO = 306 / 497;

export function Desk() {
  const frame = useRef(null);
  const [theme, setTheme] = useState('pink');
  const [size, setSize] = useState('normal');
  const [over, setOver] = useState(false);
  const [songs, setSongs] = useState(0);

  useEffect(() => {
    const read = () => setTheme(localStorage.getItem('cupid-player-theme') === 'blue' ? 'blue' : 'pink');
    const hear = (e) => {
      if (e.origin !== location.origin || !e.data?.player) return;
      const what = e.data.player;
      setSize((s) => (what === 'big' ? (s === 'big' ? 'normal' : 'big') : what === 'small' ? (s === 'small' ? 'normal' : 'small') : 'closed'));
    };
    read();
    window.addEventListener('storage', read);
    window.addEventListener('message', hear);
    return () => {
      window.removeEventListener('storage', read);
      window.removeEventListener('message', hear);
    };
  }, []);

  /** Songs dropped on the desk stay in this tab. Nothing is uploaded. */
  const drop = (files) => {
    const list = [...files].filter((f) => f.type.startsWith('audio/'));
    if (!list.length) return;
    window.songs = list.map((f) => ({ file: URL.createObjectURL(f), title: f.name.replace(/\.[^.]+$/, ''), artist: 'you', art: null }));
    setSongs((n) => n + 1);
  };

  return (
    <main
      className={`desk ${theme} ${over ? 'over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        drop(e.dataTransfer.files);
      }}
    >
      {size === 'closed' ? (
        <button className="open" onClick={() => setSize('normal')}>
          open surya player
        </button>
      ) : (
        <iframe key={songs} ref={frame} className={`window ${size}`} style={{ aspectRatio: RATIO }} src="?window" title="surya player" allow="autoplay" />
      )}
      <footer>
        <label>
          play your own mp3s
          <input type="file" accept="audio/*" multiple onChange={(e) => drop(e.target.files)} />
        </label>
        <a href="https://github.com/surya0901/surya-player">code</a>
      </footer>
    </main>
  );
}
