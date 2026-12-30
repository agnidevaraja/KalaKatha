import { TraditionKey } from '../types';

export interface Source {
  title: string;
  /** Who wrote or published it, and when. */
  by: string;
  url: string;
  /** What on this site rests on it. */
  supports: string;
}

/**
 * Where the facts of each art come from. The list for every single fact is in
 * "information platform/07_Sources_and_Corrections/fact_register.md".
 */
export const ART_SOURCES: Record<TraditionKey, Source[]> = {
  warli: [
    {
      title: 'An Introduction to Indian Art, Part II, Chapter 8: The Living Art Traditions of India',
      by: 'NCERT, reprint 2026-27',
      url: 'https://ncert.nic.in/textbook/pdf/lefa108.pdf',
      supports: 'The wedding square, Palghat, her guardian with five heads, and painting with rice on earth-coloured walls',
    },
    {
      title: 'Warli art: Diversification of traditional painting creating future, hope & happiness',
      by: 'Kavita Patil, International Journal of Home Science 3(3), 2017, 451-456',
      url: 'https://www.homesciencejournal.com/archives/2017/vol3issue3/PartF/3-3-70-220.pdf',
      supports: 'The shapes, the Tarpa dance, the gods, geru, cow dung, rice paste, gum and the chewed bamboo stick',
    },
    {
      title: 'Adivasi Women Are Reclaiming Centuries-Old Warli Art With GI-Tags & Huge Murals',
      by: 'Surekha Kadapa-Bose, The Better India, 2022',
      url: 'https://thebetterindia.com/296974/',
      supports: 'Savasinis and Dhavaleris, Jivya Soma Mashe, and what is known about the age of the art',
    },
    {
      title: 'Warli painting',
      by: 'Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Warli_painting',
      supports: 'The two triangles as chest and hips, and the balance of the world',
    },
    {
      title: 'Tarpa Dance',
      by: 'Indigo Arts Gallery, Philadelphia',
      url: 'https://indigoarts.com/tarpa-dance',
      supports: 'The dancers never turn their backs on the player',
    },
    {
      title: 'Tarpa Dance (Dadra and Nagar Haveli)',
      by: 'BookMyDance',
      url: 'https://bookmydance.in/dadranagarhaveli/tarpa-dance.html',
      supports: 'One source describing the circle as moving anti-clockwise',
    },
    {
      title: 'Folk Art (244), Lesson 4: Traditional and Contemporary Method and Material',
      by: 'National Institute of Open Schooling (NIOS)',
      url: 'https://www.nios.ac.in/media/documents/244_Folk_art/Theory_Folk_Art_L-4.pdf',
      supports: 'Gum from trees such as babool as the binder of folk painters',
    },
    {
      title: 'Physicochemical properties of Indian plant gums',
      by: 'ICAR research institute for resins and gums, Ranchi',
      url: 'https://nisa.icar.gov.in/library/physico/files/basic-html/page9.html',
      supports: 'The size of the babool gum molecule, about 2.3 million Da',
    },
    {
      title: 'GI application No. 239',
      by: 'Geographical Indications Registry of India',
      url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/239',
      supports: 'The GI registration of 31 March 2014',
    },
  ],
  kalamkari: [
    {
      title: 'Kalamkari: An Introduction',
      by: 'Rajarshi Sengupta, Sahapedia',
      url: 'https://www.sahapedia.org/kalamkari-introduction',
      supports: 'The history, Vijayanagara, temple cloths, myrobalan and buffalo milk, iron black left for 21 days, and the river',
    },
    {
      title: 'Craft: the steps of Kalamkari',
      by: 'Sri Kalamkari',
      url: 'https://srikalamkari.com/craft/',
      supports: 'The 23 steps and the bamboo kalam with its ball of wool',
    },
    {
      title: 'Kalamkari Art: The Cultural Heritage of Andhra Pradesh',
      by: 'IJCRT 14(1), January 2026, e618',
      url: 'https://www.ijcrt.org/papers/IJCRT2601576.pdf',
      supports: 'Srikalahasti and Machilipatnam, the plant colours and the trade with Europe',
    },
    {
      title: 'Traditional craftsmanship: Kalahasti paintings',
      by: 'National Virtual Library of India, Ministry of Culture',
      url: 'https://nvli.in/node/2612900',
      supports: 'The Balija families who first practised the art',
    },
    {
      title: 'Protecting the Indian art of kalamkari',
      by: 'SilverKris, Singapore Airlines',
      url: 'https://silverkris.singaporeair.com/inspiration/arts-culture/protecting-the-indian-art-of-kalamkari/',
      supports: 'Up to twenty washes for one cloth',
    },
    {
      title: 'Kalamkari temple cloth depicting scenes from the Ramayana',
      by: 'Google Arts & Culture',
      url: 'https://artsandculture.google.com/asset/kalamkari-temple-cloth-depicting-scenes-from-the-ramayana/EQGH39mhzgMu7w',
      supports: 'A temple cloth four metres long',
    },
    {
      title: 'Bio-mordants: a review',
      by: 'Hüseyin Benli, 2024, PMC10948525',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10948525/',
      supports: 'Myrobalan nuts hold 30 to 55% tannin',
    },
    {
      title: 'Narratives That Speak: Storytelling and the Art of Kalamkari',
      by: 'ShodhKosh',
      url: 'https://granthaalayahpublication.org/Arts-Journal/ShodhKosh/article/view/8602',
      supports: 'Harikatha singers telling the same stories as Kalamkari cloths',
    },
    {
      title: 'GI application No. 28 (Srikalahasti Kalamkari)',
      by: 'Geographical Indications Registry of India',
      url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/28',
      supports: 'The GI registration of 12 January 2006',
    },
    {
      title: 'GI application No. 90 (Machilipatnam Kalamkari)',
      by: 'Geographical Indications Registry of India',
      url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/90',
      supports: 'The GI registration of 10 July 2008',
    },
  ],
  madhubani: [
    {
      title: 'An Introduction to Indian Art, Part II, Chapter 8: The Living Art Traditions of India',
      by: 'NCERT, reprint 2026-27',
      url: 'https://ncert.nic.in/textbook/pdf/lefa108.pdf',
      supports: 'Sita and Rama, the plant colours, the bamboo twig with cotton, and why no space stays empty',
    },
    {
      title: 'The Politics of Mithila Painting',
      by: 'David Szanton, University of California, Berkeley, 2017',
      url: 'https://orias.berkeley.edu/sites/default/files/the_politics_of_mithila_painting_2-2017.pdf',
      supports: 'W. G. Archer in 1934, the drought, and the step from wall to paper',
    },
    {
      title: 'Painting Is My Everything: Art from India’s Mithila Region',
      by: 'Asian Art Museum, San Francisco, 2018',
      url: 'https://exhibitions.asianart.org/wp-content/uploads/sites/7/2019/09/4507_18_Painting_Is_My_Everything_Large_Print_Labels_Final.pdf',
      supports: 'The Kohbar with lotus, bamboo, fish and birds, the first paintings on paper in 1966, and the cow dung wash',
    },
    {
      title: 'The Kohbar Ghar: A study of sacred space and ritualistic paintings in Mithila marriage traditions',
      by: 'Shashi Singh and others, Indian Journal of Traditional Knowledge 25(2), 2026, 190-201',
      url: 'https://doi.org/10.56042/ijtk.v25i2.22384',
      supports: 'The wedding room and its signs: fish, parrots, lotus and bamboo',
    },
    {
      title: 'Divine, Human, Feminine, Feminist: Mithila art and its women',
      by: 'Sarmaya Arts Foundation',
      url: 'https://sarmaya.in/spotlight/divine-human-feminine-feminist-mithila-art-and-its-women/',
      supports: 'What the lotus and the bamboo mean',
    },
    {
      title: 'Straight from the women’s world',
      by: 'Deccan Herald',
      url: 'https://www.deccanherald.com/features/straight-womens-world-2456780',
      supports: 'Colours mixed with goat milk and babool gum, and the meaning of fish and parrots',
    },
    {
      title: 'Folk Art (244), Lesson 4: Traditional and Contemporary Method and Material',
      by: 'National Institute of Open Schooling (NIOS)',
      url: 'https://www.nios.ac.in/media/documents/244_Folk_art/Theory_Folk_Art_L-4.pdf',
      supports: 'Neem and babool as binders, lamp soot with gum, and brushes of bamboo and cotton',
    },
    {
      title: 'Madhubani Art or Mithila Art: A Detailed Study',
      by: 'CMHLP, 2023',
      url: 'https://cmhlp.org/wp-content/uploads/2023/09/MADHUBANI-ART-OR-MITHILA-ART-_-A-DETAILED-STUDY.pdf',
      supports: 'The five styles and Chano Devi bringing Godna painting onto paper',
    },
    {
      title: 'Jitwarpur: A village of Padma Shri decorated shrimatis',
      by: 'Faizan Ahmed, The Pioneer, 2017',
      url: 'https://www.dailypioneer.com/2017/india/jitwarpur-a-village-of-padma-shri-decorated-shrimatis.html',
      supports: 'The Padma Shri of Jagdamba Devi, Sita Devi, Ganga Devi (1984) and Baua Devi',
    },
    {
      title: 'GI application No. 37',
      by: 'Geographical Indications Registry of India',
      url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/37',
      supports: 'The GI registration of 16 May 2007',
    },
  ],
  gond: [
    {
      title: 'Gond Painting',
      by: 'Impart Encyclopedia of Art, Museum of Art & Photography, Bengaluru, 2022',
      url: 'https://imp-art.org/articles/gond-painting/',
      supports: 'The Pardhan singers, the clays and earths, the koochi brush, dots and dashes, and Jangarh Kalam',
    },
    {
      title: 'The Pardhan people of Dindori District',
      by: 'Roderic Knight, Oberlin College',
      url: 'https://www2.oberlin.edu/faculty/rknight/pardhan.htm',
      supports: 'The Bana with three strings and the yearly visits to the patron families',
    },
    {
      title: 'Gond Artists',
      by: 'Indira Gandhi National Centre for the Arts (IGNCA)',
      url: 'https://ignca.gov.in/?p=7427',
      supports: 'Bara Dev under the saja tree and how the Bana came to the Pardhans',
    },
    {
      title: 'Jangarh Singh Shyam',
      by: 'Wikipedia, after John Bowles, Painted Songs and Stories, 2009',
      url: 'https://en.wikipedia.org/wiki/Jangarh_Singh_Shyam',
      supports: 'His life (1962 to 2001) and the visit of the Bharat Bhavan team in October 1981',
    },
    {
      title: 'Signature Patterns in Gond Art',
      by: 'MeMeraki',
      url: 'https://www.memeraki.com/blogs/posts/signature-patterns-in-gond-art',
      supports: 'Every artist has a pattern of their own',
    },
    {
      title: 'Evaluation and Characterization of Tamarind Gum Polysaccharide: The Biopolymer',
      by: 'Malviya and others, Polymers 13(18), 2021, PMC8467713',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8467713/',
      supports: 'The size of the tamarind gum molecule (1,735 kDa) and how much it swells (87%)',
    },
    {
      title: 'Folk Art (244), Lesson 4: Traditional and Contemporary Method and Material',
      by: 'National Institute of Open Schooling (NIOS)',
      url: 'https://www.nios.ac.in/media/documents/244_Folk_art/Theory_Folk_Art_L-4.pdf',
      supports: 'Tree gum binders used in folk painting',
    },
    {
      title: 'How Durgabai Took Gond Iconography To The World',
      by: 'The Better India',
      url: 'https://www.thebetterindia.com/334085/bhopal-durgabai-vyam-padma-shri-gond-artist-inspiring-story/',
      supports: 'Durgabai Vyam and the Padma Shri award (2022)',
    },
    {
      title: 'Venkat Shyam',
      by: 'Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Venkat_Shyam',
      supports: 'Venkat Raman Singh Shyam as a nephew of Jangarh Singh Shyam',
    },
    {
      title: 'GI application No. 701',
      by: 'Geographical Indications Registry of India',
      url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/701',
      supports: 'The GI registration of 22 February 2023',
    },
  ],
  phad: [
    {
      title: 'The Epic of Pābūjī: a study, transcription and translation',
      by: 'John D. Smith, Cambridge University Press, 1991, free second edition online',
      url: 'https://bombay.indology.info/pabuji/statement.html',
      supports: 'Pabuji, the night performance, the Bhopa and Bhopi, the scroll as a temple of about 15 feet, and the Joshi painters',
    },
    {
      title: 'Phad painting of Bhilwara, Rajasthan',
      by: 'Rupali Rajvanshi and Meenu Srivastava, Asian Journal of Home Science 8(2), 2013, 746-749',
      url: 'http://researchjournal.co.in/upload/assignments/8_746-749.pdf',
      supports: 'The stone colours, the first yellow sketch, the eyes painted last, Deval’s mare and Thandi Karna',
    },
    {
      title: 'Phad Painting',
      by: 'Impart Encyclopedia of Art, Museum of Art & Photography, Bengaluru, 2022',
      url: 'https://imp-art.org/articles/phad-painting/',
      supports: 'Shahpura in the 14th century, khadi with flour paste, the stone polish, kheriya gum and the school of 1960',
    },
    {
      title: 'Pabuji Ki Phad',
      by: 'Impart Encyclopedia of Art, Museum of Art & Photography, Bengaluru, 2022',
      url: 'https://imp-art.org/articles/pabuji-ki-phad/',
      supports: 'Size by importance, figures that face each other, the use of each colour, and scenes placed like a map',
    },
    {
      title: 'Shree Lal Joshi',
      by: 'Chitrashala, the family’s own website',
      url: 'https://www.phadchitra.com/shree-lal-joshi',
      supports: 'His life, the Padma Shri of 2006 and the Shilp Guru award',
    },
    {
      title: 'Shree Lal Joshi',
      by: 'Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Shree_Lal_Joshi',
      supports: 'Dates 1931 to 2018',
    },
    {
      title: 'Orpiment',
      by: 'CAMEO, Museum of Fine Arts, Boston',
      url: 'https://cameo.mfa.org/wiki/Orpiment',
      supports: 'Orpiment is poisonous and fades in light',
    },
    {
      title: 'Light-induced colour changes of vermilion (cinnabar)',
      by: 'David Saunders and Jo Kirby, National Gallery Technical Bulletin, 2004',
      url: 'https://www.nationalgallery.org.uk/research/research-resources/technical-bulletin/',
      supports: 'Cinnabar (hinglu) can darken over time',
    },
    {
      title: 'GI application No. 1265',
      by: 'Geographical Indications Registry of India',
      url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1265',
      supports: 'The GI application of 11 June 2024',
    },
  ],
};
