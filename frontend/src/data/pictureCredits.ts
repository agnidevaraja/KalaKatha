export interface PictureCredit {
  /** Path of the picture on this site. */
  image: string;
  title: string;
  /** Who took the photo or uploaded the picture to Wikimedia Commons. Null where nobody knows. */
  photographer: string | null;
  /** Licence short name, or null where the reader should check the file page. */
  licence: string | null;
  /** File name on Wikimedia Commons. Null where the picture has no known file page. */
  commonsFile: string | null;
}

/** Pictures on this site that come from Wikimedia Commons. Some are cropped or made smaller. */
const PICTURE_CREDITS: PictureCredit[] = [
  // The home page and Parallel Canvases
  {
    image: '/art/warli-house.jpg',
    title: 'House at Sanjay Gandhi National Park',
    photographer: 'Blackstardust',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Warli_art_on_a_house_wall_at_Sanjay_Gandhi_National_Park.jpg',
  },
  {
    image: '/art/warli-farming.jpg',
    title: 'Warli painting in four parts',
    photographer: 'Sumukhi Umesh',
    licence: 'Free Art License',
    commonsFile: 'Warli_art.jpg',
  },
  {
    image: '/art/warli-spiral.jpg',
    title: 'Painting by Jivya Soma Mashe, 2003',
    photographer: 'Jean-Pierre Dalbéra',
    licence: 'CC BY 2.0',
    commonsFile: 'A_Warli_painting_by_Jivya_Soma_Mashe,_Thane_district.jpg',
  },
  {
    image: '/art/warli-chauk.jpg',
    title: 'Warli wall at Sabarmati Ashram, Ahmedabad',
    photographer: 'Nichalp',
    licence: 'CC BY-SA 2.5',
    commonsFile: 'Warli-art-2.jpg',
  },
  {
    image: '/art/warli-circle.jpg',
    title: 'Warli dance circle',
    photographer: 'Omrmankar',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Warli_painting.jpg',
  },
  {
    image: '/art/kalamkari-hanging.jpg',
    title: 'Kalamkari hanging',
    photographer: 'Anilbhardwajnoida',
    licence: 'CC BY-SA 3.0',
    commonsFile: 'Kalamkari_Painting.JPG',
  },
  {
    image: '/art/kalamkari-peacock.jpg',
    title: 'Hand-painted cloth from Srikalahasti',
    photographer: 'rajaraman sundaram',
    licence: 'CC BY 3.0',
    commonsFile: 'KALAMKARI_HAND_PAINTED_CLOTH_SRIKALAHASTI_AP_-_panoramio.jpg',
  },
  {
    image: '/art/kalamkari-chintz.jpg',
    title: 'Antique palampore',
    photographer: 'Jainamishra',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Antique_Palampore_Chintz_Indian_Textile.jpg',
  },
  {
    image: '/art/kalamkari-gita.jpg',
    title: 'Gita Kalamkari painting',
    photographer: 'కాసుబాబు',
    licence: 'CC BY-SA 3.0',
    commonsFile: 'Gita-kalamkari-painting.JPG',
  },
  {
    image: '/art/kalamkari-vishnu.jpg',
    title: 'Vishnu on Ananta',
    photographer: 'The British Museum',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Kalamkari_painting_of_Lord_Vishnu_on_serpent_Ananta.jpg',
  },
  {
    image: '/art/phad-old.jpg',
    title: 'Pabuji ka phad',
    photographer: 'Nomu420',
    licence: 'CC BY-SA 3.0',
    commonsFile: 'Pabuji_ka_phad_01.jpg',
  },
  {
    image: '/art/phad-court.jpg',
    title: 'Pabuji scroll by Jaravcand Josi, 1938, Tropenmuseum, Amsterdam (No. 4669-1, detail)',
    photographer: 'Niels from Amsterdam, NL',
    licence: 'CC BY-SA 2.0',
    commonsFile: 'WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_(panorama).jpg',
  },
  {
    image: '/art/phad-mare.jpg',
    title: 'Pabuji scroll by Jaravcand Josi, 1938, Tropenmuseum, Amsterdam (No. 4669-1, detail)',
    photographer: 'Niels from Amsterdam, NL',
    licence: 'CC BY-SA 2.0',
    commonsFile: 'WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_(panorama).jpg',
  },
  {
    image: '/art/phad-pabuji.jpg',
    title: 'Pabuji scroll by Jaravcand Josi, 1938, Tropenmuseum, Amsterdam (No. 4669-1, detail)',
    photographer: 'Niels from Amsterdam, NL',
    licence: 'CC BY-SA 2.0',
    commonsFile: 'WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_(panorama).jpg',
  },
  {
    image: '/art/phad-decoder.jpg',
    title: 'Pabuji scroll by Jaravcand Josi, 1938, Tropenmuseum, Amsterdam (No. 4669-1, detail)',
    photographer: 'Niels from Amsterdam, NL',
    licence: 'CC BY-SA 2.0',
    commonsFile: 'WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_(panorama).jpg',
  },
  {
    image: '/art/gond-durgabai.jpg',
    title: 'Painting by Durgabai Vyam',
    photographer: 'Durgabai Vyam',
    licence: 'CC BY 4.0',
    commonsFile: '2015.2.24_Durga_Bai_Gond.jpg',
  },
  {
    image: '/art/gond-artist.jpg',
    title: 'Gond artist at work, Madhya Pradesh',
    photographer: 'Roboture',
    licence: 'CC BY-SA 3.0',
    commonsFile: 'Gond_Painting_of_MP1.JPG',
  },
  {
    image: '/art/gond-bird.jpg',
    title: 'Gond painting of a bird',
    photographer: 'Bhaiyaji Smile 123',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_Art_of_a_bird.jpg',
  },
  {
    image: '/art/gond-elephant.jpg',
    title: 'Gond art of an elephant with a tree',
    photographer: 'Bhaiyaji Smile 123',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_art_of_an_elephant_with_tree.jpg',
  },
  {
    image: '/art/gond-tiger.jpg',
    title: 'Gond art of a tiger',
    photographer: 'Bhaiyaji Smile 123',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_art_of_a_tiger.jpg',
  },
  {
    image: '/art/madhubani-stack.jpg',
    title: 'Detail of a Madhubani painting stall',
    photographer: 'Raj Gopal Singh Verma राजगोपाल सिंह वर्मा',
    licence: 'CC BY 2.0',
    commonsFile: 'Madhubani_paintings_or_Milithila_Painting_-IMG_0028.jpg',
  },
  {
    image: '/art/madhubani-exhibition.jpg',
    title: 'Madhubani painting exhibition',
    photographer: 'Mithiart.com',
    licence: 'CC BY-SA 3.0',
    commonsFile: 'Madhubani_Painting_Exhibition.jpg',
  },
  {
    image: '/art/madhubani-stall.jpg',
    title: 'Madhubani painting stall',
    photographer: 'Raj Gopal Singh Verma राजगोपाल सिंह वर्मा',
    licence: 'CC BY 2.0',
    commonsFile: 'Madhubani_paintings_or_Milithila_Painting_-IMG_0028.jpg',
  },
  {
    image: '/art/madhubani-krishna.jpg',
    title: 'Krishna and Radha, Little World museum',
    photographer: 'Yanajin33',
    licence: 'CC BY-SA 3.0',
    commonsFile: 'Little_world,_Aichi_prefecture_-_Main_exhibition_hall_-_Mithila_Painting,_India_-_Krishna_and_Radha.jpg',
  },
  {
    image: '/art/madhubani-decoder.jpg',
    title: 'Painting by Bhuvana Meenakshi',
    photographer: 'Bhuvana Meenakshi',
    licence: 'CC BY-SA 3.0',
    commonsFile: 'Madhubani_painting_by_Bhuvana_Meenakshi.jpg',
  },

  // Pictures on the art pages
  {
    image: '/images/warli/tarpa.jpg',
    title: 'Painting by Jivya Soma Mashe, 2003',
    photographer: 'Jean-Pierre Dalbéra',
    licence: 'CC BY 2.0',
    commonsFile: 'A_Warli_painting_by_Jivya_Soma_Mashe,_Thane_district.jpg',
  },
  {
    image: '/images/warli/decoder.jpg',
    title: 'Painting by Jivya Soma Mashe, 2003',
    photographer: 'Jean-Pierre Dalbéra',
    licence: 'CC BY 2.0',
    commonsFile: 'A_Warli_painting_by_Jivya_Soma_Mashe,_Thane_district.jpg',
  },
  {
    image: '/images/warli/celestial.jpg',
    title: 'Warli dance circle',
    photographer: 'Omrmankar',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Warli_painting.jpg',
  },
  {
    image: '/images/gond/baradev.jpg',
    title: 'Gond art of a tiger',
    photographer: 'Bhaiyaji Smile 123',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_art_of_a_tiger.jpg',
  },
  {
    image: '/images/gond/decoder.jpg',
    title: 'Gond art of a tiger',
    photographer: 'Bhaiyaji Smile 123',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_art_of_a_tiger.jpg',
  },
  {
    image: '/images/gond/mahua.jpg',
    title: 'Gond art of an elephant with a tree',
    photographer: 'Bhaiyaji Smile 123',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_art_of_an_elephant_with_tree.jpg',
  },
  {
    image: '/images/gond/mayur.jpg',
    title: 'Gond art of a peacock family',
    photographer: 'Bhaiyaji Smile 123',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_art_of_a_peacock_family.jpg',
  },
  {
    image: '/images/gond/banyan.jpg',
    title: 'Gond painting of a bird',
    photographer: 'Bhaiyaji Smile 123',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_Art_of_a_bird.jpg',
  },
  {
    image: '/images/gond/songbirds.jpg',
    title: 'Painting by Durgabai Vyam',
    photographer: 'Durgabai Vyam',
    licence: 'CC BY 4.0',
    commonsFile: '2015.2.24_Durga_Bai_Gond.jpg',
  },
  {
    image: '/images/gond/night.jpg',
    title: 'Gond painting of a green bird (IMG 8700)',
    photographer: 'Sumita Roy Dutta',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Gond_Art_IMG_8700.jpg',
  },
  {
    image: '/images/warli/forest.jpg',
    title: 'Warli painting on paper, 64 x 86 cm, artist not known',
    photographer: null,
    licence: 'Public domain',
    commonsFile: 'Anonymous_Warli_painting_on_paper,_64_x_86_cm.jpg',
  },
  {
    image: '/images/phad/bhopa.jpg',
    title: 'Pabuji ki phad, 2023',
    photographer: 'Ashoksaranbmr',
    licence: 'CC BY-SA 4.0',
    commonsFile: 'Pabuji_ki_phad.jpg',
  },
  {
    image: '/images/phad/pabuji-court.jpg',
    title: 'Pabuji scroll, National Museum, New Delhi (cropped, brightened)',
    photographer: 'Nomu420',
    licence: 'CC BY-SA 3.0',
    commonsFile: 'Pabuji_ka_phad_03.JPG',
  },
  {
    image: '/images/phad/elephant-horse.jpg',
    title: 'Pabuji scroll by Jaravcand Josi, 1938, Tropenmuseum, Amsterdam (cropped, enlarged, brightened)',
    photographer: 'Niels from Amsterdam, NL',
    licence: 'CC BY-SA 2.0',
    commonsFile: 'WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_(panorama).jpg',
  },
];

export const commonsUrl = (credit: PictureCredit): string | null =>
  credit.commonsFile && `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(credit.commonsFile)}`;

export const findPictureCredit = (image: string): PictureCredit | undefined =>
  PICTURE_CREDITS.find((credit) => credit.image === image);
