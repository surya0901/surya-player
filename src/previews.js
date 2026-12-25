/**
 * Songs that are not on this computer.
 *
 * A playlist entry with `find` instead of `file` has no audio of its own. Apple's
 * public song search answers with the official 30 second clip and a link to the
 * whole song, and the clip is streamed from Apple, never saved.
 */
const SEARCH = 'https://itunes.apple.com/search';
const plain = (s = '') => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const asked = new Map();
let count = 0;

/** The search has no CORS headers it can be relied on for, but it does speak JSONP. */
function ask(term) {
  return new Promise((resolve, reject) => {
    const name = `songs${++count}`;
    const script = document.createElement('script');
    const done = () => {
      clearTimeout(timer);
      script.remove();
      delete window[name];
    };
    const fail = () => {
      done();
      reject(new Error('The song search did not answer'));
    };
    const timer = setTimeout(fail, 8000);
    window[name] = (answer) => {
      done();
      resolve(answer.results ?? []);
    };
    script.onerror = fail;
    script.src = `${SEARCH}?${new URLSearchParams({ term, country: 'IN', media: 'music', entity: 'song', limit: 15, callback: name })}`;
    document.head.append(script);
  });
}

/** The result whose title fits best, and among those the one from the right film. */
export function choose(results, { title, album }) {
  const [t, a] = [plain(title), plain(album)];
  const score = (r) => {
    const name = plain(r.trackName);
    if (!r.previewUrl || !name.includes(t)) return 0;
    const film = plain(`${r.collectionName} ${r.trackName}`);
    return 1 + (name.startsWith(t) ? 1 : 0) + (a && film.includes(a) ? 3 : 0) - (/cover|karaoke|instrumental|remix|lofi|reprise/i.test(`${r.trackName} ${r.collectionName}`) ? 2 : 0);
  };
  const best = [...results].sort((x, y) => score(y) - score(x))[0];
  return best && score(best) > 0 ? { url: best.previewUrl, page: best.trackViewUrl } : null;
}

/** Asked once per song. A search that failed may be asked again. */
export function findPreview(track) {
  if (!asked.has(track.find)) {
    asked.set(
      track.find,
      ask(track.find)
        .then((results) => choose(results, track))
        .catch(() => {
          asked.delete(track.find);
          return null;
        }),
    );
  }
  return asked.get(track.find);
}
