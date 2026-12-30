"""All texts of the two magazines. Both layouts read from here, so nothing is written twice.

Language: simple and calm, like the website. Every fact stays. Words of the arts stay, with a
short explanation next to them. Named titles such as "Rasāyana · Material Chemistry" stay too.
"""

SITE = "https://kalaa-kathaa.vercel.app"
SITE_SHORT = "kalaa-kathaa.vercel.app"
APK = SITE + "/kala-katha.apk"
TAGLINE = "Indigenous Indian Art as Living Identity"

ARTS = [
    {
        "key": "warli",
        "name": "Warli",
        "title": "Warli Tribal Art",
        "zone": "West · Maharashtra",
        "place": "The northern Sahyadri hills: Palghar, Thane and Nashik districts",
        "gi": "GI No. 239, certificate No. 208, registered on 31 March 2014 (Adivasi Yuva Seva Sangh, Dahanu)",
        "intro": "With only circles, triangles and straight lines, the Warli people paint weddings, harvests and dances on the red walls of their homes.",
        "text": [
            "Warli painting is the ritual wall painting of the Warli, or Varli, an Adivasi community. They live in the forests of the northern Sahyadri hills in Maharashtra and in the neighbouring parts of Gujarat. The shapes are so simple that people often compare them with the prehistoric rock paintings of Bhimbetka.",
            "For the Warli, the gods live in nature: Hirva is the spirit of plants, Naran Dev guards the fields, Waghya is the sacred tiger, and Dhartari Mata is Mother Earth. The paintings were made by women. Married women (Savasinis), guided by an older priestess (Dhavaleri), painted the Lagna Chawk, the wedding square of the goddess Palghat. Without it, a wedding was not complete. In the 1970s, Jivya Soma Mashe (1934 to 2018), who received the Padma Shri, brought these wall paintings on to paper and canvas.",
        ],
        "hero": "images/warli/lagnachawk.jpg",
        "hero_pos": "center 46%",
        "caption": "Lagna Chawk, the wedding square, on red geru earth",
        "hero2": "images/warli/tarpa.jpg",
        "hero2_pos": "center",
        "caption2": "The Tarpa dance: dancers hold hands around the player of the dried-gourd horn",
        "motifs": [
            ("Tarpa Dance Spiral", "images/warli/celestial.jpg", "50% 50%", "105%",
             "Dancers hold hands around the player of the Tarpa, a horn made of a gourd and bamboo. They never turn their backs on the player (one source describes them moving anti-clockwise; another says the player can lead them both ways). The ring stands for the harvest that comes round every year, and for a village that lives in harmony."),
            ("Dual-Triangle Human Form", "images/warli/harvest.jpg", "38% 20%", "330%",
             "Two triangles meet at one point and make a body. The upper one is the chest, and the lower one is the hips. The point where they touch stands for the balance of the universe, and of the couple."),
        ],
        "motifs_alt": {0: ("images/warli/lagnachawk.jpg", "50% 50%", "210%", "Lagna Chawk",
                           "The wedding square with the goddess Palghat in the middle. Her guardian god Panch Sirya, shown with five heads or no head, stands beside her. Married women paint it before the wedding, and the village, the fields and the animals stand around it.")},
        "colours": [
            ("The colour", "Tandulache peeth: rice, soaked in water and ground on a stone mill (pata-varvanta) into a smooth white paste."),
            ("The background", "Geru, a red earth rich in iron, mixed with fresh cow dung (shend). Palash flowers give a rare touch of orange."),
            ("What holds it", "Tree gum (such as babool, dink). It keeps the rice paste flexible, so it does not harden and flake off the wall."),
            ("Surface and tools", "Walls of woven karvi reeds with clay and cow dung, which keeps mould away. The brush is a kamthi, a green bamboo twig with a chewed tip."),
        ],
        "colours_short": "Rice is soaked in water and ground into white Tandulache peeth. Tree gum (such as babool, dink) keeps it from flaking. It is painted with a chewed bamboo twig (kamthi) on walls of clay and cow dung, washed with red geru.",
        "swatches": [("Tandulache peeth", "rice white", "#F7F5EF"), ("Geru", "red earth", "#8C3E24"), ("Shend and clay", "mud wall", "#593F32"), ("Palash", "forest orange", "#C96A2B")],
        "canvas": "warli",
        "canvas_title": "The Eternal Tarpa Dance Spiral",
        "canvas_text": "Finish the outer ring of dancers. Use only triangles, circles and straight lines, and let them hold hands. Then colour the ground around them red-brown and keep the figures white.",
        "steps_title": "A Dancer of Two Triangles",
        "steps": [
            "Draw a triangle that points down. Draw a second one that points up, so that their tips touch. This is the body.",
            "Draw a small filled circle above it for the head, with a short line for the neck. Add a small bun at the side for a woman.",
            "Add straight arms that reach out to the next dancer, and bent legs that step round the ring.",
        ],
    },
    {
        "key": "kalamkari",
        "name": "Kalamkari",
        "title": "Srikalahasti & Machilipatnam Kalamkari",
        "zone": "South · Andhra Pradesh",
        "place": "The Coromandel Coast: Srikalahasti, Pedana and Machilipatnam",
        "gi": "GI No. 28 (Srikalahasti, certificate No. 29, 12 January 2006) and GI No. 90 (Machilipatnam, certificate No. 71, 10 July 2008)",
        "intro": "A bamboo pen, a river, buffalo milk and patience: Kalamkari tells the great epics on cotton, in colours that come from plants and iron.",
        "text": [
            "The name means “pen work”: kalam is the pen, and kari is the craft. This art of natural dyes from the Coromandel Coast is centuries old. The Vijayanagara rulers supported it in Srikalahasti from the 14th to the 17th century. Families of the Balija community drew large cloths by hand for the temples there and for their chariots (Ther Seelai). One of these cloths, with the Ramayana, is four metres long. The cloths show the Ramayana, the Mahabharata and the Puranas, the same stories that Harikatha singers tell.",
            "In Machilipatnam and Pedana, artists used carved teak blocks together with painting by hand. Their palampores, large cloths with a flowering tree, were sold to Europe and shaped European chintz from the 17th century on. A true Srikalahasti cloth is washed after every colour, up to twenty times. The flowing water of the Swarnamukhi River carries the loose dye away and does not stain the cloth.",
        ],
        "hero": "images/kalamkari/kalpavriksha.jpg",
        "hero_pos": "center 45%",
        "caption": "Kalpavriksha, the Tree of Life, growing from a lotus pond",
        "motifs": [
            ("Kalpavriksha (Tree of Life)", "images/kalamkari/kalpavriksha.jpg", "50% 74%", "300%",
             "A winding trunk with a pattern like scales grows from a rocky hill and a lotus pond (Pushkarini) up to branches full of pomegranates. The tree joins three worlds: the waters below, the earth, and the sky."),
            ("Mayur and Manga Paisley", "images/kalamkari/birds.jpg", "82% 6%", "250%",
             "Peacocks (mayur) with crests, and mango-shaped paisleys (manga) with flowers, drawn in black made from iron. They stand for the coming of the rain, for the wisdom to tell right from wrong (Viveka), and for the rich plants of the coast."),
        ],
        "colours": [
            ("The colours", "Kasim Kaaram, a black from iron and jaggery left for 21 days. Red from manjistha and chay root, yellow from pomegranate peel, and blue from indigo."),
            ("What prepares the cloth", "Crushed myrobalan nut (karakkaya, Terminalia chebula) in raw buffalo milk, and potash alum (phitkari), which fixes the dye."),
            ("How it works", "The fat of the milk fills the gaps between the threads, so the ink does not spread. In the air, iron and myrobalan turn into a black that does not wash out."),
            ("Surface and tools", "Handspun cotton (kora), washed and bleached in the sun. The kalam is a split bamboo pen with a ball of sheep wool that holds the ink."),
        ],
        "colours_short": "Cotton is soaked in myrobalan and raw buffalo milk, whose fat stops the ink from spreading. The bamboo kalam draws with Kasim Kaaram, iron and jaggery left for 21 days. Alum fixes the red of chay root. Blue is indigo, and yellow is pomegranate peel.",
        "swatches": [("Kasim Kaaram", "iron black", "#1F1B18"), ("Manjistha, chay", "madder red", "#A03B31"), ("Neel", "indigo blue", "#495F6C"), ("Pomegranate peel", "warm yellow", "#D58A2D"), ("Plant dyes", "leaf green", "#6B6B51")],
        "canvas": "kalamkari",
        "canvas_title": "The Coromandel Kalpavriksha Palampore",
        "canvas_text": "Colour the wishing tree in madder red, indigo blue and pomegranate yellow. Then finish the empty branches on the right with lotus flowers and pomegranates that match the left side.",
        "steps_title": "Pomegranate and Lotus",
        "steps": [
            "Draw a round fruit like a drop, with a small crown of three points at the tip. Hang it on a stem that bends like an S.",
            "Open a window in the middle of the fruit. Fill it with rows of tiny round seeds and give it a double edge.",
            "Put two leaves with jagged edges and a lotus with five petals behind the stem. Finish with fine black lines.",
        ],
    },
    {
        "key": "madhubani",
        "name": "Madhubani",
        "title": "Madhubani (Mithila) Painting",
        "zone": "East · Bihar",
        "place": "The Mithila region: Madhubani, Darbhanga, Sitamarhi and Jitwarpur",
        "gi": "GI No. 37, certificate No. 31, registered on 16 May 2007 (Department of Industries, Government of Bihar)",
        "intro": "Mothers taught it to their daughters. Every wall of the wedding room was filled with fish, lotus and bamboo, until no empty space was left.",
        "text": [
            "Madhubani painting comes from old Mithila, in the north of Bihar and the Terai next to it. According to tradition, King Janaka asked for paintings at the wedding of Sita and Rama, and that is how the art began. For centuries, women passed it from mother to daughter, together with Maithili songs and family sketchbooks (kagaj). They painted on mud walls (Bhittichitra) and on courtyard floors (Aripana).",
            "The wider world saw it after the earthquake of 1934, when William G. Archer photographed the walls. After the drought of 1966, the women also painted on vasli paper washed with cow dung. There are five styles: Bharni, filled with strong colour; Kachni, made of fine lines; Tantrik; Godna, which comes from Dalit tattoos and was brought to paper by Chano Devi; and Kohbar, the paintings of the wedding room. Sita Devi, Jagdamba Devi, Ganga Devi and Baua Devi all received the Padma Shri.",
        ],
        "hero": "images/madhubani/kohbar.jpg",
        "hero_pos": "center 45%",
        "caption": "Kohbar, the painting of the wedding room: twin fish, lotus and bamboo",
        "motifs": [
            ("Matsya (Paired Fish in Kachni)", "images/madhubani/matsya.jpg", "50% 50%", "200%",
             "Two fish curve around each other. They are drawn with double black lines and filled with crossed lines and scales. They stand for a happy marriage, for children, for plenty, and for the breath of life (Prana)."),
            ("Surya and Kamal", "images/madhubani/surya.jpg", "50% 42%", "230%",
             "The sun with petals of fire. In the Kohbar, the lotus (kamal) is the bride and the bamboo is the family line (Vamsha) of the groom. Flowers fill every gap, because Mithila artists do not like empty spaces."),
        ],
        "colours": [
            ("The colours", "Black from the soot of mustard oil lamps (kajal), red from sindoor and safflower (kusum), yellow from turmeric (haldi), green from bilva leaves, blue from neel, and orange from palash."),
            ("What holds them", "Goat milk and gum from the babool tree. Neem gum (Azadirachta indica) is used in folk painting too."),
            ("How it works", "The soot is mixed with gum and water, so that it sticks to the wall and lasts. Turmeric turns from yellow to deep red when slaked lime (chuna) is added."),
            ("Surface and tools", "Walls of mud and cow dung (Gobar lepan), or vasli paper with a cow dung wash. Bamboo tipped with cotton, matchsticks, and nib pens today."),
        ],
        "colours_short": "Kajal soot, sindoor, safflower, turmeric, bilva leaves, indigo and palash are mixed with goat milk and the gum of babool trees, so that they stick and last. The women paint on paper washed with cow dung, with bamboo tipped in cotton and with matchsticks.",
        "swatches": [("Kajal", "lamp black", "#181510"), ("Sindoor, kusum", "bright red", "#C4372D"), ("Haldi", "turmeric yellow", "#F2BC38"), ("Bilva leaves", "leaf green", "#4C7249"), ("Neel", "indigo blue", "#323D5B"), ("Palash", "flower orange", "#ED7818")],
        "canvas": "madhubani",
        "canvas_title": "Matsya: Twin Fish in Kachni and Bharni",
        "canvas_text": "Fill the upper fish with fine lines, the Kachni way. Fill the lower fish with strong, bright colours, the Bharni way. Leave no empty space in the background.",
        "steps_title": "A Fish With Double Lines",
        "steps": [
            "Draw a curved body like an almond, with an open, forked tail. Draw a second line just inside the first, all the way round.",
            "Divide the body into head, middle and tail with curved bands. Add a big round eye and a curved line for the gill.",
            "Fill the space between the two outlines with small strokes. Fill the middle with slanting lines and round scales.",
        ],
    },
    {
        "key": "gond",
        "name": "Gond",
        "title": "Pardhan Gond Tribal Art",
        "zone": "Central · Madhya Pradesh",
        "place": "The Narmada valley and the Satpura hills: Patangarh, Dindori and Bhopal",
        "gi": "GI No. 701, certificate No. 439, registered on 22 February 2023 (Tejaswani Mekalsuta Mahasangh, Dindori)",
        "intro": "The Pardhan Gonds were singers. When their songs moved on to paper, trees grew out of tigers, and every shape was filled with rhythm.",
        "text": [
            "The Pardhans are the singers and musicians of the Gond people. They played the Bana, a fiddle with three strings, and sang the histories of the families and the old stories. With these songs they called Bara Dev, the creator, who lives in the sacred saja tree. The women painted Digna, patterns in raised mud, on the walls of their homes.",
            "In 1981, the artist J. Swaminathan met the young painter Jangarh Singh Shyam (1962 to 2001) in Patangarh and invited him to Bharat Bhavan in Bhopal. Jangarh brought the songs of the Bana and the Digna patterns on to paper and canvas, and filled his figures with dots and dashes. This style is called Jangarh Kalam. Durgabai Vyam, who received the Padma Shri, Bhajju Shyam, Ram Singh Urveti and Venkat Raman Singh Shyam (a nephew of Jangarh Singh Shyam) carry it on.",
        ],
        "hero": "images/gond/baradev.jpg",
        "hero_pos": "center",
        "caption": "Bara Dev as a tiger, under the sacred tree of the forest",
        "motifs": [
            ("Sacred Tree and Songbirds", "images/gond/songbirds.jpg", "50% 62%", "118%",
             "A painting by Durgabai Vyam. The tree shelters the birds of the forest, and two people gather its berries. Plants, animals and ancestors all share one soul (Jeeva)."),
            ("Bana Signature Infill", "images/gond/mahua.jpg", "50% 84%", "150%",
             "Animals and trees are filled with dots (Bindiya), grains of rice (Chawal) or small curves. Every artist has a pattern of their own. It brings the rhythm of the Bana fiddle into the picture."),
        ],
        "motifs_alt": {0: ("images/gond/mayur.jpg", "60% 88%", "150%", "Shapes That Change",
                           "Leaves turn into feathers, and antlers bloom into branches. Trees, animals and spirits share one soul (Jeeva), so one can become the other.")},
        "colours": [
            ("The colours", "Chui mitti, a white clay from riverbeds; ramraj or pili mitti, a yellow earth; geru, a red earth; charcoal; and the juice of forest leaves."),
            ("What holds them", "Water and tree gum. In other folk paintings of India, such as Cheriyal scrolls, a paste of boiled tamarind seeds does this work."),
            ("How it works", "The long molecules of a gum or a seed paste (1,735 kDa in tamarind) tie the grains of clay together. So the colour does not rub off like chalk."),
            ("Surface and tools", "Mud walls with cow dung and white clay (Digna), and paper and canvas today. The koochi, a brush of tree-bark fibre, sharpened twigs, and very thin brushes today."),
        ],
        "colours_short": "White clay (chui mitti), yellow ramraj, red earth and charcoal are mixed with water and tree gum. On walls they are painted with the koochi, a brush of tree-bark fibre. Sharpened twigs draw the thinnest lines. Today artists use very thin brushes.",
        "swatches": [("Chui mitti", "white clay", "#ECE9E0"), ("Ramraj", "yellow earth", "#E59C2D"), ("Geru", "red earth", "#CE4D38"), ("Charcoal", "deep black", "#2C222A"), ("Leaves", "leaf green", "#147C3F")],
        "canvas": "gond",
        "canvas_title": "Forest Metamorphosis: Signature Infill",
        "canvas_text": "Invent a pattern that is only yours: dots, short curves, seeds or ripples of water. Fill every empty part of the swamp deer (Barasingha) and of the mahua tree with it.",
        "steps_title": "A Leaf Filled With Seeds",
        "steps": [
            "Draw a long mahua leaf, shaped like a flame. A curved line in the middle divides it into two halves.",
            "Divide each half with three slanting lines that run from the middle to the edge.",
            "Fill every second part with small dots (Bindiya), and the others with short curves (Chawal), in a steady rhythm.",
        ],
    },
    {
        "key": "phad",
        "name": "Phad",
        "title": "Phad Scroll Painting",
        "zone": "North · Rajasthan",
        "place": "Shahpura and Bhilwara, in the Mewar region",
        "gi": "GI application No. 1265, filed on 11 June 2024 (Chitran Kala Seva Sansthan). Examination report March 2026, still being examined",
        "intro": "A temple that can be rolled up. By the light of an oil lamp, singers open the scroll and sing of heroes until the sun rises.",
        "text": [
            "Phad is an art of painted scrolls from Bhilwara and Shahpura, kept by the Joshi (Chhipa) family. It is believed to have begun in Shahpura in the 14th century. A scroll for Pabuji, a hero of the 14th century, is fifteen feet long. One for Devnarayan can reach thirty feet. A Phad is a holy temple that can be carried (Chalit Mandir). The first sketch, called kacha, is light yellow. Then one colour follows another, and the black outline comes after them. The eyes of the god come last. With this act, Aankh Kholna, the god is present.",
            "The Bhopa and the Bhopi are priest-singers who serve the Rebari and Gurjar herders. They open the scroll after nightfall and sing until dawn (Phad Vachan), with the Rawanhattha fiddle and a brass lamp (diya). An old scroll is laid to rest in the lake of Pushkar (Thandi Karna). In 1960, Shree Lal Joshi (1931 to 2018), who received the Padma Shri, opened the school Chitrashala, so that people outside the family could learn the art too.",
        ],
        "hero": "images/phad/mare.jpg",
        "hero_pos": "center 45%",
        "caption": "Pabuji on his black mare Kesar Kalmi, with his companions",
        "motifs": [
            ("Pabuji and Kesar Kalmi", "images/phad/mare.jpg", "62% 48%", "210%",
             "Pabuji is drawn larger than everyone else, because he is the most important. Deval Charani gave him the black mare Kesar Kalmi. He protects the herds of the Rebari and keeps his word."),
            ("Eyelines and Battle", "images/phad/battle.jpg", "48% 45%", "200%",
             "The figures face each other. They do not look at the people who watch. The scenes are placed like on a map, by where they happen and not by when."),
        ],
        "colours": [
            ("The colours", "Ground stones and earth: red hinglu (cinnabar), yellow hartal (orpiment), green jangal (verdigris), brown geru, orange kesariya, and black soot. Hartal slowly fades in light, hinglu can darken over time, and both are poisonous."),
            ("What holds them", "Kheriya or babool gum (Acacia nilotica), ground together with the stones in a granite mortar (kharal)."),
            ("How it works", "The khadi is soaked in boiled wheat paste (Kalp) and rubbed smooth with a heavy stone, the mohra (Ghutai). So the paint does not crack when the scroll is rolled up."),
            ("Surface and tools", "Handwoven khadi cotton (khaddar). Fine brushes of squirrel hair (Gilhari ki baal)."),
        ],
        "colours_short": "Khadi is soaked in boiled wheat paste (Kalp) and rubbed smooth with a heavy stone (mohra). Red hinglu, yellow hartal and green jangal are ground and mixed with babool gum. Hartal slowly fades in light, hinglu can darken, and both are poisonous. The fine brushes are of squirrel hair.",
        "swatches": [("Hinglu", "cinnabar red", "#B23C22"), ("Hartal", "orpiment yellow", "#DD9A2F"), ("Jangal", "verdigris green", "#656235"), ("Kesariya", "saffron orange", "#D4741A"), ("Geru", "earth brown", "#84503A"), ("Syahi", "soot black", "#0C0C0C")],
        "canvas": "phad",
        "canvas_title": "The Portable Temple: Heroic Scroll Panel",
        "canvas_text": "In a Phad every colour has its task: orange for skin, yellow for ornaments, red for royal clothes, green for plants, brown for buildings and blue for water. Use them to finish this scene.",
        "steps_title": "A Jharokha Arch and a Vine",
        "steps": [
            "Draw two pillars. Join them with a Rajput arch of five curves, and put a small lotus on top.",
            "Draw two lines next to each other around the picture. Between them, draw a vine that moves like a wave.",
            "Put a leaf or a flower with five petals into every curve of the vine. Finish with a thick dark frame.",
        ],
    },
]

WELCOME = [
    "KalāKathā is about five folk arts of India that are still alive today: Warli, Kalamkari from Srikalahasti and Machilipatnam, Madhubani, Pardhan Gond, and Phad. They were never made only to decorate a wall. They are prayers in the home, temples that can be carried, songs that can be seen, and pictures of the land. Families and communities in five different regions have kept them alive.",
    "Behind each art there is close watching of nature: which gum holds a colour, which root gives a red, which river washes a cloth clean. On a mud wall in the Sahyadri hills, gum from the babool tree holds the rice paste. By the Swarnamukhi River, iron that has rested for twenty-one days turns black on cotton soaked in milk.",
]
WELCOME_PRINT = "This magazine brings all of that from the screen to paper. Read, look closely, draw on the pages, test the colours, and take your time."
QUOTE = "Every brushstroke begins in the soil, the river, the resin of a tree, and the song of the community that keeps it alive."

HOW_TO = [
    ("Read", "4", "Pages 4 to 13", "Two pages for each art: its story, its motifs, and how its colours are made."),
    ("Draw", "5", "Pages 5 to 13", "On the right pages, finish the drawing with pencil, ink or colour, and match the natural colours."),
    ("Compare", "14", "Pages 14 to 16", "See all five arts side by side. Then try the riddles and the quiz."),
    ("Share", "17", "Pages 17 and 18", "Write your story, draw your own artwork, and put both on KalāKathā."),
]

COMPARE_ROWS = [
    ("What it is painted on", [
        "Walls of karvi reeds with clay and cow dung (shend), washed with red geru.",
        "Unbleached handwoven cotton (kora), washed in the river, dried in the sun, and soaked in myrobalan and raw buffalo milk.",
        "Wedding room walls of pond clay and cow dung (Gobar lepan), courtyard floors (Aripana), and paper with a cow dung wash (vasli).",
        "Mud walls and hearths with cow dung and white river clay (chui mitti). Canvas and paper today.",
        "Rough handwoven khadi (khaddar), made stiff with boiled wheat paste (Kalp) and rubbed smooth with a stone (mohra).",
    ]),
    ("The tools", [
        "Green bamboo twigs (kamthi) or dry grass stalks, chewed at the tip until they work like a brush.",
        "A pen of split bamboo (kalam) with a ball of sheep wool for the ink. Carved teak blocks in Machilipatnam.",
        "Split bamboo wrapped in cotton, matchsticks for fine Kachni lines, fingertips, and nib pens today.",
        "The koochi, a brush of tree-bark fibre, and sharpened twigs. Very fine brushes (000 to 1) in Jangarh Kalam today.",
        "Fine brushes of squirrel hair (Gilhari ki baal).",
    ]),
    ("The colours", [
        "Only white, from ground rice (Tandulache peeth), on red geru. Sometimes a little orange from palash flowers.",
        "Black from iron and jaggery (Kasim Kaaram), red from chay and madder root, blue from indigo, yellow from pomegranate peel.",
        "Black from lamp soot (kajal), red from sindoor and safflower (kusum), yellow from turmeric (haldi), bilva green, indigo, and palash orange.",
        "White clay (chui mitti), yellow earth (ramraj), red earth (geru), charcoal, and juice of leaves.",
        "Ground stones: red cinnabar (hinglu), yellow orpiment (hartal), green verdigris (jangal), geru, kesariya and black soot.",
    ]),
    ("What holds the colours", [
        "Gum of the babool tree (dink) keeps the rice paste flexible, so it does not flake off the wall.",
        "The fat of buffalo milk stops the ink from spreading. Myrobalan and iron turn into a black that stays.",
        "Goat milk and babool gum make the colours stick and last. Turmeric turns red when lime is added.",
        "Tree gum and water tie the clay together, so it does not rub off.",
        "Babool gum (kheriya) carries the heavy stone colours. The wheat paste and the polishing stop cracks.",
    ]),
    ("Lines and shapes", [
        "Only circles, triangles and straight lines. Two triangles make a body, and a spiral makes a dance.",
        "Rows of pictures (pattis) between borders of vines (bel). The Tree of Life has three levels, the same on both sides.",
        "No empty space. Double outlines with small strokes between them, and large eyes seen from the side.",
        "Figures float without a horizon. Antlers grow into trees, and each artist has a pattern like a signature.",
        "The most important figure is the largest. Faces from the side, with almond eyes. The figures face each other.",
    ]),
    ("What it is for", [
        "The wedding square (Lagna Chawk), painted by married women under a Dhavaleri. The Tarpa dance thanks Mother Earth for the harvest.",
        "Large cloths behind the gods and on temple chariots (Ther Seelai), with the stories that Harikatha singers tell.",
        "The great days of life: weddings in the Kohbar Ghar, and Aripana for Chhath, with Maithili songs.",
        "The Pardhans turn the songs of the Bana into pictures that bless the home and honour Bara Dev, the creator.",
        "A temple that can be carried (Chalit Mandir). Bhopa singers open it from dusk to dawn. It is laid to rest at Pushkar.",
    ]),
]
COMPARE_NOTES = [
    ("Warli and Madhubani", "Warli shows the spirits of the Sahyadri with very few shapes, and its faces have no features. Madhubani blesses the home with plant colours, double lines and no empty space at all."),
    ("Kalamkari and Phad", "Both tell long stories on large cotton cloths. Kalamkari uses plant dyes and a bamboo pen for temple hangings. Phad uses ground stones and squirrel hair brushes for songs about heroes."),
    ("Gond and Warli", "Both honour the forest. Warli keeps to white triangles on mud walls. In Gond, one creature flows into the next, filled with patterns from the music of the Bana."),
]

RIDDLES = [
    ("The Kitchen and the Stone", "My cotton cloth can be thirty feet long. Cooked wheat flour makes it stiff, and a heavy stone rubs it smooth, so that colours made of crushed stone never crack on the way through the desert. Which art am I?",
     "Phad. The cloth gets wheat paste (Kalp) and is polished with a mohra."),
    ("The Milk Barrier", "Before the first black line is drawn, my cloth drinks raw buffalo milk and crushed sour nuts. That is why ink made of iron, left for twenty-one days, never spreads. Which art am I?",
     "Srikalahasti Kalamkari. Milk and myrobalan stop the Kasimi ink from spreading."),
    ("The Brush You Chew", "I use no curved lines for a human body. My only colour is a white grain, ground on a stone mill, and my painters chew a green twig to make a brush. Which art am I?",
     "Warli. Rice paste, painted with a chewed bamboo twig (kamthi)."),
    ("The Fear of Empty Space", "My painters do not like empty spaces. So they fill every bit of the paper with double lines, scales and flowers, in ink of lamp soot and gum. Which art am I?",
     "Madhubani. Kajal soot in tree gum, on paper with a cow dung wash."),
]

QUIZ = [
    ("Warli", "What do the two triangles in the body of a Warli figure stand for?",
     ["The throne of a king above, and his council below", "The open sea above, and the safe harbour below", "The chest above, and the hips below, in balance", "A shrine on a hill above, and the village below"],
     2, "The body balances where the two points touch, like the universe and like a couple."),
    ("Kalamkari", "Why is the cotton treated with raw buffalo milk before painting?",
     ["The fat in the milk stops the ink from spreading", "The milk gives the cotton a strong white shine", "The smell of the milk keeps insects off the cloth", "The milk makes the cloth safe from heavy rain"],
     0, "Fat and protein cover the threads, so the lines stay sharp."),
    ("Madhubani", "What is the difference between Kachni and Bharni?",
     ["Kachni is painted on wood, and Bharni on silk", "Kachni is made of fine lines, and Bharni of filled colour", "Kachni is for temples, and Bharni is for clothes", "Kachni is painted by men, and Bharni by children"],
     1, "Kachni means line. Bharni means filling."),
    ("Gond", "What is the Bana, and what does it have to do with the paintings?",
     ["A bamboo hat, whose weave is copied as a pattern", "A red berry, whose juice makes the round spots", "A stone mortar, whose marks become the spirals", "A fiddle, whose rhythm lives on in the dots and lines"],
     3, "The Bana has three strings. Artists say they play its music on paper."),
    ("Phad", "What happens in the ritual Aankh Kholna?",
     ["The cloth is sprinkled with holy water at the start", "The painter prays at night, before mixing the colours", "The eyes of the god are painted last, and the cloth becomes a temple", "The scroll is opened for the king, who pays for it"],
     2, "Before the eyes are painted, the scroll is only cloth and colour."),
]

STORY_PROMPTS = [
    ("Has something changed for you?", "Has a story or a technique in this magazine changed how you see a pattern, a cloth or an object at home? What did you not notice before?"),
    ("Living arts around you", "How do people make, celebrate or remember traditional art in your home, your neighbourhood or your family? Think of floor drawings, natural dyes or folk crafts."),
    ("Something similar elsewhere", "Does one of the five arts remind you of an art, a song or a textile from another region or country? What do they have in common?"),
]

ARCHIVES = [
    ("Paramparik Karigar", "All over India", "Kalamkari, Gond, pottery and other crafts",
     "A group of craftspeople, registered in 1996. It helps them directly: it sells their work, holds workshops, and organises exhibitions across India.", []),
    ("Dwaraka", "Srikalahasti, Andhra Pradesh", "Hand-painted Srikalahasti Kalamkari (GI registered)",
     "Development of Women and Rural Artisans for Knowledge and Action. Since 1998 this non-profit group supports women who draw by hand with natural dyes, so that screen-printed copies do not push the art aside.", ["dwarakacommunity.org"]),
    ("Chitrashala by Kalyan Joshi", "Bhilwara, Rajasthan", "Phad painting and storytelling with scrolls",
     "Shree Lal Joshi, who received the Padma Shri, opened it in 1960 as Joshi Kala Kunj. It is one of the best-known schools for Phad. Today the master artist Kalyan Joshi leads it.", ["www.phadchitra.com"]),
    ("National Institute of Mithila Art (NIMA)", "Madhubani, Bihar", "Mithila, or Madhubani, painting (GI registered)",
     "A school with certificate courses, opened in 2019. Students learn the true styles, the motifs and the traditional methods, so that the next generation can carry them on unchanged.", ["mithila-art.com"]),
    ("Tribes India (TRIFED)", "New Delhi and all over India", "Tribal arts: Gond, Warli, Saura and Pithora",
     "The Tribal Cooperative Marketing Development Federation of India belongs to the Ministry of Tribal Affairs. It sells genuine tribal products, so that artists get a fair price and are protected.", ["tribesindia.com", "trifed.tribal.gov.in"]),
    ("Dastkari Haat Samiti", "New Delhi and all over India", "Handicrafts and handlooms from all over India",
     "An association with about 1,500 members, started by Jaya Jaitly in 1986. It stands for respect and fair pay, and for selling at bazaars (haats) with no middlemen.", ["dastkarihaat.com"]),
]

THANKS = "The Warli Savasinis and Dhavaleris of Palghar; the Kalamkari artists of Srikalahasti and Machilipatnam; the women artists of Mithila in Bihar; the Pardhan Gond singers and painters of Patangarh and Dindori; and the Joshi Phad painters and the Bhopa and Bhopi singers of Rajasthan."
SOURCES = "The Geographical Indications Registry of India; the school books of NCERT and NIOS; IGNCA, New Delhi; Sahapedia; the Impart Encyclopedia of Art (MAP, Bengaluru); the Asian Art Museum, San Francisco; John D. Smith, The Epic of Pabuji; and research papers on natural colours. The full list with links is on the website, on the page of each art. These are sources, not partners."

# Only pictures that need a credit. The details are the same as in frontend/src/data/pictureCredits.ts
CREDITS = {
    "images/warli/tarpa.jpg": "Tarpa spiral: painting by Jivya Soma Mashe, 2003. Photo: Jean-Pierre Dalbéra, CC BY 2.0",
    "images/warli/celestial.jpg": "Warli dance circle: Omrmankar, CC BY-SA 4.0",
    "images/gond/baradev.jpg": "Gond tiger: Bhaiyaji Smile 123, CC BY-SA 4.0",
    "images/gond/mahua.jpg": "Gond elephant: Bhaiyaji Smile 123, CC BY-SA 4.0",
    "images/gond/mayur.jpg": "Gond peacock family: Bhaiyaji Smile 123, CC BY-SA 4.0",
    "images/gond/songbirds.jpg": "Gond tree and songbirds: painting by Durgabai Vyam, CC BY 4.0",
    "map": "Map of India: @svg-maps/india by Victor Cazanave, CC BY 4.0",
}
CREDIT_NOTE = "All from Wikimedia Commons except the map. Some pictures are cropped."

FEEDBACK = "Did a motif make you curious? Did you draw something you like? Tell us what you think, so that we can make KalāKathā better. Open your profile at the top of the website and choose Give feedback."

# Short texts for the 8-page version: painted on, tools, colours, what holds them
SHORT_COMPARE = [
    ("Mud walls with cow dung and red geru", "Chewed bamboo twigs (kamthi) or dry grass", "White rice paste on red earth", "Babool gum (dink) stops it from flaking"),
    ("Handspun cotton soaked in myrobalan and buffalo milk", "Bamboo kalam with a ball of wool; teak blocks", "Iron black, chay red, indigo, pomegranate yellow", "Milk and myrobalan; alum fixes the red"),
    ("Mud walls, and vasli paper with a cow dung wash", "Bamboo tipped with cotton, matchsticks", "Lamp soot, sindoor, turmeric, bilva green", "Goat milk and babool gum"),
    ("Mud walls with white clay; canvas and paper today", "Brushes of bark fibre (koochi), very fine brushes", "White clay, yellow ramraj, red earth, charcoal", "Tree gum and water"),
    ("Khadi stiffened with wheat paste (Kalp), rubbed smooth", "Fine squirrel hair brushes", "Ground stones: hinglu, hartal, jangal", "Babool gum; polishing with a stone (mohra) stops cracks"),
]
SHORT_ARCHIVES = [
    ("Paramparik Karigar", "Craftspeople from all over India", ""),
    ("Dwaraka", "Kalamkari, Srikalahasti", "dwarakacommunity.org"),
    ("Chitrashala", "Phad, Bhilwara in Rajasthan", "www.phadchitra.com"),
    ("NIMA", "Mithila painting, Madhubani in Bihar", "mithila-art.com"),
    ("Tribes India (TRIFED)", "Ministry of Tribal Affairs", "tribesindia.com"),
    ("Dastkari Haat Samiti", "Crafts association for all of India", "dastkarihaat.com"),
]

# The 8-page version: page of each art. Page 4 is the hands-on page.
COMPACT_ORDER = ["warli", "madhubani", "gond", "kalamkari", "phad"]
COMPACT_PAGE = {"warli": 3, "madhubani": 5, "gond": 6, "kalamkari": 7, "phad": 7}
COMPACT_DRAW_PAGE = 4
# Kalamkari and Phad share page 7, so their texts are shorter there: text, name of the motif, motif
CLOTH_TEXTS = {
    "kalamkari": (
        "The name means “pen work”: kalam is the pen, and kari is the craft. The art is centuries old. The Vijayanagara rulers supported it in Srikalahasti, where artists drew large cloths for the temples. They show the Ramayana, the Mahabharata and the Puranas, the stories that Harikatha singers tell. In Machilipatnam, artists used carved teak blocks together with painting by hand. Their palampores, cloths with a flowering tree, were sold to Europe. A true Srikalahasti cloth is washed up to twenty times.",
        "Kalpavriksha (Tree of Life)",
        "It grows from a lotus pond and joins three worlds: the waters below, the earth, and the sky.",
    ),
    "phad": (
        "The Joshi (Chhipa) family paints these scrolls in Bhilwara and Shahpura. The art is believed to have begun in the 14th century. The scrolls are fifteen to thirty feet long. The eyes of the god are painted last (Aankh Kholna), and then the scroll is a temple that can be carried. The Bhopa and the Bhopi open it in the evening and sing until dawn, with the Rawanhattha fiddle and a brass lamp. Shree Lal Joshi (1931 to 2018), who received the Padma Shri, opened the school Chitrashala in 1960.",
        "Pabuji and Kesar Kalmi",
        "The hero is the largest figure, because he is the most important. His black mare was a gift from Deval Charani.",
    ),
}
COMPACT_STORY = ("Tell Your Own Story", "How do people make, celebrate or remember traditional art in your home, your neighbourhood or your family?")
