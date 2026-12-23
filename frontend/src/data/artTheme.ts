import { TraditionKey } from '../types';

export interface ArtTheme {
  shortName: string;
  /** The name in the script used where the art comes from. */
  nativeName: string;
  lang: string;
  homeState: string;
  line: string;
  /** Wall colour of this art, and the text colour that is readable on it. */
  wall: string;
  text: string;
  doorImage: string;
  /** background-position for the tall door on the home page. */
  doorPosition: string;
}

export const ART_ORDER: TraditionKey[] = ['warli', 'madhubani', 'gond', 'kalamkari', 'phad'];

export const ART_THEME: Record<TraditionKey, ArtTheme> = {
  warli: {
    shortName: 'Warli',
    nativeName: 'वारली',
    lang: 'mr',
    homeState: 'Maharashtra',
    line: 'White rice paste on red earth walls',
    wall: '#6E2A17',
    text: '#FAF6EE',
    doorImage: '/art/warli-spiral.jpg',
    doorPosition: '50% 50%',
  },
  madhubani: {
    shortName: 'Madhubani',
    nativeName: 'मधुबनी',
    lang: 'hi',
    homeState: 'Bihar',
    line: 'Painted by women on the walls of their homes',
    wall: '#E5A93B',
    text: '#181513',
    doorImage: '/art/madhubani-decoder.jpg',
    doorPosition: '48% 46%',
  },
  gond: {
    shortName: 'Gond',
    nativeName: 'गोंड',
    lang: 'hi',
    homeState: 'Madhya Pradesh',
    line: 'Animals and trees filled with fine lines and dots',
    wall: '#2F5A3C',
    text: '#FAF6EE',
    doorImage: '/art/gond-tiger.jpg',
    doorPosition: '22% 92%',
  },
  kalamkari: {
    shortName: 'Kalamkari',
    nativeName: 'కలంకారీ',
    lang: 'te',
    homeState: 'Andhra Pradesh',
    line: 'Cloth drawn with a bamboo pen and plant dyes',
    wall: '#24304D',
    text: '#FAF6EE',
    doorImage: '/art/kalamkari-peacock.jpg',
    doorPosition: '47% 50%',
  },
  phad: {
    shortName: 'Phad',
    nativeName: 'फड़',
    lang: 'hi',
    homeState: 'Rajasthan',
    line: 'A long painted scroll, sung aloud through the night',
    wall: '#A12F1E',
    text: '#FAF6EE',
    doorImage: '/art/phad-court.jpg',
    doorPosition: '20% 50%',
  },
};
