import { describe, expect, it } from 'vitest';
import { choose } from './previews.js';

const song = (trackName, collectionName, previewUrl = `${trackName}.m4a`) => ({ trackName, collectionName, previewUrl, trackViewUrl: 'page' });
const munbeVaa = { title: 'munbe vaa', album: 'Sillunu Oru Kaadhal' };

describe('choosing a clip', () => {
  it('takes the one from the film', () => {
    const results = [song('Munbe Vaa', 'Wedding Hits'), song('Munbe Vaa', 'Sillunu Oru Kaadhal (Original Motion Picture Soundtrack)', 'right')];
    expect(choose(results, munbeVaa).url).toBe('right');
  });
  it('would rather have the song from a collection than a cover of it', () => {
    const results = [song('Munbe Vaa (Cover)', 'Covers'), song('Munbe Vaa (From "Sillunu Oru Kaadhal")', 'Best of 2006', 'right')];
    expect(choose(results, munbeVaa).url).toBe('right');
  });
  it('does not play another song from the same film', () => {
    expect(choose([song('New York Nagaram', 'Sillunu Oru Kaadhal')], munbeVaa)).toBeNull();
  });
  it('skips songs without a clip', () => {
    expect(choose([{ ...song('Munbe Vaa', 'Sillunu Oru Kaadhal'), previewUrl: undefined }], munbeVaa)).toBeNull();
  });
});
