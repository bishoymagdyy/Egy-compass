const Landmark = require('../modules/landmark/landmark.model');
const slugify = require('slugify');

const landmarks = [
  {
    name: 'Great Pyramid of Giza',
    description: 'The Great Pyramid of Giza is the largest of the Egyptian pyramids and the most famous landmark of the Giza pyramid complex in Giza, Egypt. It is the oldest of the Seven Wonders of the Ancient World, and the only wonder that has remained largely intact. The Great Pyramid served as the tomb of Egyptian Pharaoh Khufu ("Cheops"), who ruled during the Fourth Dynasty of the Old Kingdom. It was built c. 2600 BC over a period of about 26 years.\nInitially standing at 146.6 metres (481 feet), the Great Pyramid was the world\'s tallest human-made structure for more than 3,700 years. Over time, most of the smooth white limestone casing was removed, which lowered the pyramid\'s height to the current 138.5 metres (454.4 ft); what is seen today is the underlying core structure. Each side of the base was measured to be about 230.3 metres (755.6 ft) in length, giving a volume of roughly 2.6 million cubic metres (92 million cubic feet), which includes an internal hillock. The dimensions of the pyramid were 280 royal cubits (146.7 m; 481.4 ft) high, a base length of 440 cubits (230.6 m; 756.4 ft), with a seked of ⁠5+1/2⁠ palms (a slope of 51°50\'40").\nThe Great Pyramid was built by quarrying an estimated 2.3 million large blocks, weighing 6 million tonnes in total. The majority of the stones are not uniform in size or shape, and are only roughly dressed. The outside layers were bound together by mortar, primarily local limestone from the Giza Plateau was used for its construction. Other blocks were imported by boat on the Nile: white limestone from Tura for the casing, and blocks of granite from Aswan, weighing up to 80 tonnes, for the "King\'s Chamber" structure.\nThere are three known chambers inside of the Great Pyramid. The lowest was cut into the bedrock, upon which the pyramid was built, but remained unfinished. The so-called Queen\'s Chamber and King\'s Chamber, which contain a granite sarcophagus, are above ground within the pyramid structure. Hemiunu, Khufu\'s vizier, is believed by some to be the architect of the Great Pyramid. Many varying scientific and alternative hypotheses attempt to explain the exact construction techniques, but, as is the case for other such structures, there is no definite consensus.\nThe funerary complex around the pyramid consisted of two mortuary temples connected by a causeway (one close to the pyramid and one near the Nile); tombs for the immediate family and court of Khufu, including three smaller pyramids for Khufu\'s wives; an even smaller "satellite pyramid"; and five buried solar barques. It is part of the UNESCO World Heritage Site "Memphis and its Necropolis".\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Great_Pyramid_of_Giza_-_Pyramid_of_Khufu.jpg/1280px-Great_Pyramid_of_Giza_-_Pyramid_of_Khufu.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1675371386171-d17c2cddfae1?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1652150055994-2ca33da6fed6?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1582729704907-f07a96126069?w=1200&q=80&fit=crop"],
    location: { lat: 29.9792, lng: 31.1342, address: 'Al Haram, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 850,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'الهرم الأكبر', localizedDescription: 'أكبر أهرامات الجيزة وإحدى عجائب الدنيا السبع.' },
      { languageCode: 'FR', localizedName: 'Grande Pyramide de Gizeh', localizedDescription: 'La plus grande des pyramides égyptiennes.' }
    ]
  },
  {
    name: 'Great Sphinx of Giza',
    description: 'The Great Sphinx of Giza is a limestone statue of a reclining sphinx, a mythical creature with the head of a human and the body of a lion. The monument was sculpted from the limestone bedrock of the Eocene-aged Mokattam Formation and faces east on the Giza Plateau, on the west bank of the Nile in Giza, Egypt. The oldest known monumental sculpture in Egypt, the Sphinx is part of the Memphite Necropolis and is a UNESCO World Heritage Site.\nArchaeological evidence suggests the Sphinx was created by Egyptians of the Old Kingdom during the reign of Khufu (c. 2590–2566 BC) or Khafre (c. 2558–2532 BC). Scholars and Egyptologists believe the face of the Sphinx was carved to represent either the pharaoh Khufu or one of his sons, pharaohs Djedefre and Khafre, but a consensus has not been reached and the person(s) in whose likeness the Sphinx was carved remains in dispute.\nThe Sphinx has undergone multiple restorations, the most recent of which involved  replacing layers of limestone blocks around the base. The monument is 73 m (240 ft) long from paw to tail, 20 m (66 ft) high from the base to the top of the head, and 19 m (62 ft) wide at its rear haunches.\nThe circumstances of the destruction of the Sphinx\'s nose are unknown, but examinations of the face have shown evidence of a deliberate act with rods or chisels. Contrary to a popular myth, the nose was not destroyed by cannonfire from Napoleon\'s troops during his 1798 Egyptian campaign.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Sphinx_with_the_third_pyramid.jpg/1280px-Sphinx_with_the_third_pyramid.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1668647027251-2ad6c4166e13?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1723284618194-e088ba54f60a?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1630776212743-6d31601fd616?w=1200&q=80&fit=crop"],
    location: { lat: 29.9753, lng: 31.1376, address: 'Al Haram, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 850,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'أبو الهول', localizedDescription: 'تمثال ضخم لمخلوق أسطوري بجسم أسد ورأس إنسان.' },
      { languageCode: 'FR', localizedName: 'Grand Sphinx de Gizeh', localizedDescription: 'Statue colossale mythique à tête d\'homme et corps de lion.' }
    ]
  },
  {
    name: 'Grand Egyptian Museum',
    description: 'The Grand Egyptian Museum (GEM; Egyptian Arabic: المتحف المصري الكبير el-Matḥaf el-Miṣriyy el-Kebir) is a national archaeological museum in Giza, Egypt. Dedicated to Ancient Egypt and its culture, society, and artifacts, the GEM is the largest museum in the world for a single civilization.\nLocated about 2 kilometres (1.2 mi) from the Giza Pyramid Complex, the museum houses a collection of Egyptian artifacts from various periods of Egyptian civilization, from the Predynastic Period to Roman Egypt. There are an estimated total of over 100,000 artifacts, including at least 20,000 that were displayed for the first time ever, such as the complete King Tutankhamun collection comprising 5,398 pieces, on display in a 7,500 m2 (81,000 ft2) section of the museum. Some newly-restored pieces will be displayed for the first time, such as the second solar ship of Khufu, the collection of Queen Hetepheres (mother of King Khufu), and the collection of Yuya and Thuya (parents of Queen Tiye).\nThe museum covers a total area of 500,000 m2 (5,400,000 ft2), with a built-up area of 167,000 m2 (1,800,000 ft2) and floor area of 81,000 m2 (870,000 ft2). It will also host permanent exhibition galleries, temporary exhibitions, special exhibitions, a children\'s museum, and virtual and large-format screens with a total floor area of 32,000 m2 (340,000 ft2). The GEM was first announced in 1992, actual construction began in 2005, and it was fully completed in 2023 at a cost of $1.2 billion. Trial opening began in October 2024, and the official opening took place on 1 November 2025. The museum was built by a joint venture of Egyptian Orascom Construction and the Belgian BESIX Group.',
    heroImageUrl: 'https://ik.imagekit.io/7cfi5nat0/egy-compass/landmarks/gem-exterior_zV_uxrlnI.jpeg',
    galleryUrls: ["https://ik.imagekit.io/7cfi5nat0/egy-compass/landmarks/gem-interior-upscaled_UccTYft1u.jpeg"],
    location: { lat: 29.9945, lng: 31.1189, address: 'Alexandria Desert Rd, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 1700,
    openingHours: '9:00 AM - 6:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'المتحف المصري الكبير', localizedDescription: 'أكبر متحف أثري في العالم مخصص لحضارة واحدة.' },
      { languageCode: 'FR', localizedName: 'Grand Musée Égyptien', localizedDescription: 'Le plus grand musée archéologique du monde dédié à une seule civilisation.' }
    ]
  },
  {
    name: 'Valley of the Kings',
    description: 'The Valley of the Kings, also known as the Valley of the Gates of the Kings, is an area in Egypt where, for a period of nearly 500 years from the Eighteenth Dynasty to the Twentieth Dynasty, rock-cut tombs were excavated for pharaohs and powerful nobles under the New Kingdom of ancient Egypt.\nIt is a wadi sitting on the west bank of the Nile, opposite Thebes (modern-day Luxor) and within the heart of the Theban Necropolis. There are two main sections: the East Valley, where the majority of the royal tombs are situated; and the West Valley, otherwise known as the Valley of the Monkeys.\nWith the 2005 discovery of a new chamber and the 2008 discovery of two further tomb entrances, the Valley of the Kings is known to contain 65 tombs and chambers, ranging in size from the simple pit that is KV54 to the complex tomb that is KV5, which alone has over 120 chambers for the sons of Ramesses II. It was the principal burial place for the New Kingdom\'s major royal figures as well as a number of privileged nobles. The royal tombs are decorated with traditional scenes from Egyptian mythology and reveal clues to the period\'s funerary practices and afterlife beliefs. Almost all of the tombs seem to have been opened and robbed in antiquity, but they still give an idea of the opulence and power of Egypt\'s pharaohs.\nThis area has been a focus for Egyptologists and archaeological exploration since the end of the 18th century, and its tombs and burials continue to stimulate research and interest. The Valley of the Kings garnered significant attention following the discovery of the tomb of Tutankhamun in 1922, and is one of the most famous archaeological sites in the world. In 1979, it became a UNESCO World Heritage Site alongside the rest of the Theban Necropolis. Exploration, excavation, and conservation continues in the area and a new tourist centre has recently been opened.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Luxor%2C_Tal_der_K%C3%B6nige_%281995%2C_860x605%29.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1769185029328-c5862f4aa7d2?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1632944511358-0753f3f61283?w=1200&q=80&fit=crop"],
    location: { lat: 25.7402, lng: 32.6014, address: 'West Bank, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 1000,
    openingHours: '6:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'وادي الملوك', localizedDescription: 'وادي يحتوي على مقابر الفراعنة والنبلاء من الدولة الحديثة.' },
      { languageCode: 'FR', localizedName: 'Vallée des Rois', localizedDescription: 'Vallée contenant les tombes des pharaons du Nouvel Empire.' }
    ]
  },
  {
    name: 'Karnak Temple',
    description: 'The Karnak Temple Complex, commonly known as Karnak (), comprises a vast mix of temples, pylons, chapels, and other buildings near Luxor, Egypt. Construction at the complex began during the reign of Senusret I (reigned 1971–1926 BC) in the Middle Kingdom (c. 2000–1700 BC) and continued into the Ptolemaic Kingdom (305–30 BC), although most of the extant buildings date from the New Kingdom. The area around Karnak was the ancient Egyptian Ipet-isut ("The Most Selected of Places") and the main place of worship of the 18th Dynastic Theban Triad, with the god Amun as its head. \nIt is part of the monumental city of Thebes, and in 1979 it was added to the UNESCO World Heritage List along with the rest of the city. Karnak gets its name from the nearby, and partly surrounded, modern village of El-Karnak, 2.5 kilometres (1.6 miles) north of Luxor.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Temple_de_Louxor_68.jpg/1280px-Temple_de_Louxor_68.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1662552445893-2b7d2ea91085?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1662552445716-bb5cb3331239?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1627999036370-92aa2b399b4e?w=1200&q=80&fit=crop"],
    location: { lat: 25.7188, lng: 32.6573, address: 'Karnak, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 750,
    openingHours: '6:00 AM - 5:30 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'معبد الكرنك', localizedDescription: 'أكبر مجمع ديني في العالم القديم.' },
      { languageCode: 'FR', localizedName: 'Karnak', localizedDescription: 'Le plus grand complexe religieux de l\'Antiquité.' }
    ]
  },
  {
    name: 'Luxor Temple',
    description: 'The Luxor Temple (Arabic: معبد الأقصر) is a large Ancient Egyptian temple complex located on the east bank of the Nile River in the city today known as Luxor (ancient Thebes) and was constructed approximately 1400 BCE. In the Egyptian language it was known as ipet resyt, "the southern sanctuary". It was one of the two primary temples on the east bank, the other being Karnak. Unlike the other temples in Thebes, Luxor temple is not dedicated to a cult god or a deified version of the pharaoh in death.  Instead, Luxor temple is dedicated to the rejuvenation of kingship; it may have been where many of the pharaohs of Egypt were crowned in reality or conceptually (as in the case of Alexander the Great, who claimed he was crowned at Luxor but may never have traveled south of Memphis, near modern Cairo).\nTo the rear of the temple are chapels built by Amenhotep III of the 18th Dynasty, and Alexander. Other parts of the temple were built by Tutankhamun and Ramesses II. During the Roman era, the temple and its surroundings were a legionary fortress and the home of the Roman government in the area. During the Roman period a chapel inside the Luxor Temple originally dedicated to the goddess Mut was transformed into a Tetrarchy cult chapel and later into a church.\nAlong with the other archeological sites in Thebes, the Luxor Temple was inscribed on the UNESCO World Heritage List in 1979.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Templo_de_Luxor%2C_Luxor%2C_Egipto%2C_2022-04-01%2C_DD_01.jpg/1280px-Templo_de_Luxor%2C_Luxor%2C_Egipto%2C_2022-04-01%2C_DD_01.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1675372802255-1dea0a7add1a?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1689876405589-666038511bf9?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1662552445640-58eaf9f8914f?w=1200&q=80&fit=crop"],
    location: { lat: 25.6997, lng: 32.6392, address: 'Corniche, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 650,
    openingHours: '6:00 AM - 10:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'معبد الأقصر', localizedDescription: 'معبد مصري قديم كبير يقع على الضفة الشرقية للنيل.' },
      { languageCode: 'FR', localizedName: 'Temple de Louxor', localizedDescription: 'Grand temple égyptien antique sur la rive est du Nil.' }
    ]
  },
  {
    name: 'Abu Simbel temple',
    description: 'The Abu Simbel temples are two massive rock-cut temples in the village of Abu Simbel, Aswan Governorate, Upper Egypt, near the border with Sudan. They are situated on the western bank of Lake Nasser, about 230 km southwest of Aswan. The complex is part of the UNESCO World Heritage Site known as the Nubian Monuments. The twin temples were originally carved out of the mountainside in the 13th century BC, during the 19th Dynasty reign of the Pharaoh Ramesses II. They serve as a lasting monument to the king and his queen Nefertari.',
    heroImageUrl: 'https://images.unsplash.com/photo-1633163893862-4cdc62de7d82?w=1200&q=80&fit=crop',
    galleryUrls: ["https://images.unsplash.com/photo-1649775827146-1d67524b9465?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1696514023600-b6b7e3d170d8?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1633163940265-e0e82292e290?w=1200&q=80&fit=crop"],
    location: { lat: 22.3372, lng: 31.6258, address: 'Abu Simbel, Aswan', city: 'Aswan', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 975,
    openingHours: '5:00 AM - 6:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'معبد أبو سمبل', localizedDescription: 'معبدان صخريان ضخمان بناهما رمسيس الثاني.' },
      { languageCode: 'FR', localizedName: 'Temples d\'Abou Simbel', localizedDescription: 'Deux immenses temples rupestres construits par Ramsès II.' }
    ]
  },
  {
    name: 'Philae temple',
    description: 'Philae is an island in the reservoir of the Aswan Low Dam, downstream of the Aswan Dam and Lake Nasser, Egypt. Philae was originally located near the expansive First Cataract of the Nile in Upper Egypt and was the site of an Egyptian temple complex. The temple complex was dismantled and relocated to nearby Agilkia Island as part of the UNESCO Nubia Campaign project, protecting this and other complexes before the 1970 completion of the Aswan High Dam. It was dedicated primarily to the goddess Isis.',
    heroImageUrl: 'https://images.unsplash.com/photo-1633033254409-bd538e785f51?w=1200&q=80&fit=crop',
    galleryUrls: ["https://images.unsplash.com/photo-1559527025-5ce7e1956c34?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1696579179745-a6b15f022e26?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1738580427277-a38e44363c79?w=1200&q=80&fit=crop"],
    location: { lat: 24.0255, lng: 32.8845, address: 'Agilkia Island, Aswan', city: 'Aswan', country: 'Egypt' },
    tags: ['history', 'culture', 'ancient'],
    ticketPrice: 700,
    openingHours: '7:00 AM - 4:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'معبد فيلة', localizedDescription: 'معبد جزيرة فيلة المكرس للإلهة إيزيس.' },
      { languageCode: 'FR', localizedName: 'Philæ', localizedDescription: 'Temple insulaire dédié à la déesse Isis.' }
    ]
  },
  {
    name: 'Egyptian Museum',
    description: 'The Museum of Egyptian Antiquities, commonly known as the Egyptian Museum (Egyptian Arabic: المتحف المصرى, romanized: al-Matḥaf al-Miṣrī, Egyptian Arabic pronunciation: [elˈmætħæf elˈmɑsˤɾi]) and also called the Cairo Museum or the Egyptian Museum in Cairo (EMC), is a national history museum in Cairo, Egypt.\nAn Egyptological museum, it houses the largest collection of Egyptian antiquities in the world, including over 170,000 items. The Egyptian Museum occupies a building constructed in 1901 on Tahrir Square in Cairo, Egypt, and is one of the largest museums in Africa as well as the first national museum of the Middle East.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/1897_bis_1902_wurde_das_%C3%84gyptische_Museum_in_Kairo_gebaut._04.jpg/1280px-1897_bis_1902_wurde_das_%C3%84gyptische_Museum_in_Kairo_gebaut._04.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1553835569-40485611296c?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1608546043931-6c9678ea9feb?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1710659077496-56e21148f7fb?w=1200&q=80&fit=crop"],
    location: { lat: 30.0478, lng: 31.2336, address: 'Tahrir Square, Cairo', city: 'Cairo', country: 'Egypt' },
    tags: ['museum', 'culture', 'history', 'ancient'],
    ticketPrice: 700,
    openingHours: '9:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'المتحف المصري', localizedDescription: 'يضم أكبر مجموعة من الآثار المصرية القديمة في العالم.' },
      { languageCode: 'FR', localizedName: 'Musée Égyptien', localizedDescription: 'Abrite la plus grande collection d\'antiquités égyptiennes au monde.' }
    ]
  },
  {
    name: 'Valley of the Queens',
    description: 'The Valley of the Queens is a site in Egypt, in which queens, princes, princesses, and other high-ranking officials were buried from roughly 1560 BC to 1130 BC. Pharaohs were buried in the Valley of the Kings. The Valley of the Queens was known anciently as Ta-Set-Neferu, which has a double meaning of "The Place of Beauty" and/or "the Place of the Royal Children". Excavation of the tombs at the Valley of the Queens was pioneered by Ernesto Schiaparelli and Francesco Ballerini in the early 1900s.\nThe Valley of the Queens consists of the main wadi, which contains most of the tombs, along with the Valley of Prince Ahmose, the Valley of the Rope, the Valley of the Three Pits, and the Valley of the Dolmen. The main wadi contains 91 tombs and the subsidiary valleys add another 19 tombs. The burials in the subsidiary valleys all date to the 18th Dynasty.\nThe reason for choosing the Valley of the Queens as a burial site is not known. The close proximity to the workers\' village of Deir el-Medina and the Valley of the Kings may have been a factor. Another consideration could have been the existence of a sacred grotto dedicated to Hathor at the entrance of the Valley. This grotto may have been associated with rejuvenation of the dead.\nAlong with the Valley of the Kings and nearby Thebes, the Valley of the Queens was inscribed on the UNESCO World Heritage List in 1979.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Valley_of_the_Queens_by_Zureks.jpg/1280px-Valley_of_the_Queens_by_Zureks.jpg',
    // galleryUrls: ["https://images.unsplash.com/photo-1706720735985-fc4c2d941023?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1706720735972-d8bed4077aeb?w=1200&q=80&fit=crop"],
    location: { lat: 25.7282, lng: 32.5936, address: 'West Bank, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 370,
    openingHours: '6:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'وادي الملكات', localizedDescription: 'مكان دفن زوجات الفراعنة والأمراء.' },
      { languageCode: 'FR', localizedName: 'Vallée des Reines', localizedDescription: 'Lieu de sépulture des épouses des pharaons.' }
    ]
  },
  {
    name: 'Hatshepsut Temple',
    description: 'The Mortuary Temple of Hatshepsut, also known as Djeser-Djeseru, is a masterpiece of ancient Egyptian architecture located at Deir el-Bahari, on the west bank of the Nile opposite the city of Luxor. Built for the Eighteenth Dynasty pharaoh Hatshepsut, it is situated beneath the cliffs at Deir el-Bahari. The temple is dedicated to the sun god Amun and is situated next to the mortuary temple of Mentuhotep II. Its unique multi-tiered colonnades make it one of the most distinctive and widely recognized monuments in Egypt.',
    heroImageUrl: 'https://images.unsplash.com/photo-1623417765161-c71d6c83cfee?w=1200&q=80&fit=crop',
    galleryUrls: ["https://images.unsplash.com/photo-1623417765161-c71d6c83cfee?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1704389847993-d5a195e1c7f5?w=1200&q=80&fit=crop"],
    location: { lat: 25.7381, lng: 32.6063, address: 'Deir el-Bahari, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 590,
    openingHours: '6:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'معبد حتشبسوت', localizedDescription: 'تحفة معمارية بنيت في الدير البحري.' },
      { languageCode: 'FR', localizedName: 'Temple de la reine Hatchepsout', localizedDescription: 'Chef-d\'œuvre architectural à Deir el-Bahari.' }
    ]
  },
  {
    name: 'Colossi of Memnon',
    description: 'The Colossi of Memnon (Arabic: el-Colossat or es-Salamat) are two large stone statues of the Pharaoh Amenhotep III, which stand at the front of the ruined Mortuary Temple of Amenhotep III, the largest temple in the Theban Necropolis. They have stood since 1350 BC, and were well known to ancient Greeks and Romans, as well as early modern travelers and Egyptologists. The statues contain 107 Roman-era inscriptions in Greek and Latin, dated to between AD 20 and 250; many of these inscriptions on the northernmost statue make reference to the Greek mythological king Memnon, whom the statue was then erroneously thought to represent.\nScholars have debated how the identification of the northern colossus as "Memnon" is connected to the Greek name for the entire Theban Necropolis as the Memnonium.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Colossi_of_Memnon_May_2015_2.JPG/1280px-Colossi_of_Memnon_May_2015_2.JPG',
    galleryUrls: ["https://images.unsplash.com/photo-1764686619445-88e2cac11025?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1663601896524-88ef60c24672?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1662994314594-e8e78872b0bf?w=1200&q=80&fit=crop"],
    location: { lat: 25.7204, lng: 32.6104, address: 'West Bank, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 350,
    openingHours: 'Open 24 hours',
    translations: [
      { languageCode: 'AR', localizedName: 'تمثالا ممنون', localizedDescription: 'تمثالان ضخمان لفرعون مصر أمنحتب الثالث.' },
      { languageCode: 'FR', localizedName: 'Colosses de Memnon', localizedDescription: 'Deux immenses statues du pharaon Amenhotep III.' }
    ]
  },
  {
    name: 'Pyramid of Djoser',
    description: 'The Pyramid of Djoser, sometimes called the Step Pyramid of Djoser or Step Pyramid of Horus Netjerikhet, is an archaeological site in the Saqqara necropolis, Egypt, northwest of the ruins of Memphis. It was the first Egyptian pyramid to be built. The six-tier, four-sided structure is the earliest colossal stone building in Egypt. It was built in the 27th century BC during the Third Dynasty for the burial of Pharaoh Djoser. The pyramid is the central feature of a vast mortuary complex in an enormous courtyard surrounded by ceremonial structures and decoration.\nThe pyramid went through several revisions and redevelopments of the original plan. The pyramid originally stood 62.5 m (205 ft) tall, with a base of 109 m × 121 m (358 ft × 397 ft) and was clad in polished white limestone.  As of 1997 the step pyramid (or proto-pyramid) was considered to be the earliest large-scale cut stone construction made by man, although the nearby enclosure wall "Gisr el-Mudir" is suggested by some Egyptologists to predate the complex, and the South American pyramids at Caral are contemporary.\nIn March 2020, the pyramid was reopened for visitors after a 14-year restoration.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Saqqara_pyramid_ver_2.jpg/1280px-Saqqara_pyramid_ver_2.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1632836452136-3b750a1dbbaa?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1634464905162-68ba20cb9a06?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1559923181-31b5c565915e?w=1200&q=80&fit=crop"],
    location: { lat: 29.8712, lng: 31.2161, address: 'Saqqara, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 750,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'هرم زوسر', localizedDescription: 'أول هرم بني في مصر ويعرف بالهرم المدرج.' },
      { languageCode: 'FR', localizedName: 'Pyramide de Djéser', localizedDescription: 'La première pyramide construite en Égypte, une pyramide à degrés.' }
    ]
  },
  {
    name: 'Saqqara',
    description: 'Saqqara (Arabic: سقارة : saqqāra[t], Egyptian Arabic pronunciation: [sɑʔːɑːɾɑ]), also spelled Sakkara or Saccara in English , is an Egyptian village in the markaz (county) of Badrashin in the Giza Governorate, that contains ancient mausoleum crypts of Egyptian royalty, serving as the necropolis for the ancient Egyptian capital, Memphis. Saqqara contains numerous pyramids, including the Pyramid of Djoser, sometimes referred to as the Step Pyramid, and a number of mastaba tombs. Located some 30 km (19 mi) south of modern-day Cairo, Saqqara covers an area of around 7 by 1.5 km (4.3 by 0.9 mi).\nSaqqara contains the oldest complete stone building complex known in history, the Pyramid of Djoser, built during the Third Dynasty. Another sixteen Egyptian kings built pyramids at Saqqara, which are now in various states of preservation. High officials added private funeral monuments to this necropolis during the entire Pharaonic period. It remained an important complex for non-royal burials and cult ceremonies for more than 3,000 years, well into Ptolemaic and Roman times.\nNorth of the Saqqara site lies the Abusir pyramid complex, and to its south lies the Dahshur pyramid complex, which together with the Giza Pyramid complex to the far north comprise the Pyramid Fields of Memphis, or the Memphite Necropolis, which was designated as a World Heritage Site by UNESCO in 1979.\nSome scholars believe that the name Saqqara is not derived from the ancient Egyptian funerary deity, Sokar, but from a local Berber tribe called the Beni Saqqar, even though a tribe of this name is not documented anywhere. Medieval authors also refer to the village as Ard as-Sadr (Arabic: ارض السدر, lit. \'land of the buckthorn\').\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Saqqara_pyramid_ver_2.jpg/1280px-Saqqara_pyramid_ver_2.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1708785033429-ad8c8dc7d6c9?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1632836452136-3b750a1dbbaa?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1708785033120-bb1008c53b47?w=1200&q=80&fit=crop"],
    location: { lat: 29.8712, lng: 31.2161, address: 'Saqqara, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 750,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'سقارة', localizedDescription: 'مقبرة مصرية قديمة واسعة تخدم مدينة ممفيس.' },
      { languageCode: 'FR', localizedName: 'Saqqarah', localizedDescription: 'Vaste nécropole égyptienne antique servant Memphis.' }
    ]
  },
  {
    name: 'Memphis, Egypt',
    description: 'Memphis (Egyptian Arabic: منف, romanized: Manf, pronounced [mænf]; Bohairic Coptic: ⲙⲉⲙϥⲓ; Greek: Μέμφις), or Men-nefer, was the ancient capital of Inebu-hedj, the first nome of Lower Egypt that was known as mḥw ("North"). Its ruins are located in the vicinity of the present-day village of Mit Rahina (Arabic: ميت رهينة), in Badrashin markaz (county), Giza Governorate, Egypt.\nAlong with the pyramid fields that stretch across a desert plateau for more than 30 kilometres (19 mi) on its west, including the famous Pyramids of Giza, Memphis and its necropolis have been listed as a World Heritage Site. The site is open to the public as an open-air museum.\nAccording to legends related in the early third century BC by Manetho, a priest and historian who lived in the Ptolemaic Kingdom during the Hellenistic period of Egyptian history, the city was founded by King Menes. It was the capital of ancient Egypt (Kemet or Kumat) during both the Early Dynastic Period and Old Kingdom and remained an important city throughout ancient Egyptian history. It occupied a strategic position at the mouth of the Nile Delta, and was a hub of bustling activity. Its principal port, Peru-nefer (not to be confused with Peru-nefer at Avaris), featured a high density of workshops, factories, and warehouses that distributed food and merchandise throughout the ancient kingdom. During its golden age, Memphis thrived as a regional centre for commerce, trade, and religion.\nMemphis was believed to be under the protection of the god Ptah, the patron of craftsmen. Its great temple, Hut-ka-Ptah (meaning "Enclosure of the ka of Ptah"), was one of the most prominent structures in the city. The name of this temple, rendered in Greek as Aἴγυπτoς (Ai-gy-ptos) by Manetho, is believed to be the etymological origin of the modern English name Egypt.\nThe history of Memphis is closely linked to that of the country itself. Its eventual downfall is believed to have been due to the loss of its economic significance in late antiquity, following the rise of coastal Alexandria. Its religious significance was diminished after the abandonment of the ancient religion following the Edict of Thessalonica (380 AD), which made Nicene Christianity the sole religion of the Roman empire. By the Middle Ages, nearby Cairo had emerged as a major political and economic center.\nToday, the ruins of the former capital offer fragmented evidence of its past. Many of its remains have become significant tourist destinations.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Memphis200401.JPG/1280px-Memphis200401.JPG',
    galleryUrls: ["https://images.unsplash.com/photo-1723282164805-8d7fa76d38cb?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1622962522206-7b7aa3dc5067?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1704643764232-dc7441b811d1?w=1200&q=80&fit=crop"],
    location: { lat: 29.8497, lng: 31.2541, address: 'Mit Rahina, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 300,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'ممفيس', localizedDescription: 'العاصمة القديمة لمصر الفرعونية.' },
      { languageCode: 'FR', localizedName: 'Memphis', localizedDescription: 'L\'ancienne capitale de l\'Égypte pharaonique.' }
    ]
  },
  {
    name: 'Red Pyramid',
    description: 'The Red Pyramid, also called the North Pyramid, is the largest of the pyramids located at the Dahshur necropolis in Cairo, Egypt.  It is the third largest Egyptian pyramid, after those of Khufu and Khafre at Giza. It is believed to be Egypt\'s first successful attempt at constructing a "true" smooth-sided pyramid. \nThe pyramid is named for the rusty reddish hue of its limestone, but it was not originally red – it was clad in white Tura limestone. During the Middle Ages, much of the cladding was taken for buildings in Cairo, exposing the red limestone. Only a few white blocks remain, at the pyramid\'s base.\nLocal residents refer to the Red Pyramid as el-heram el-watwaat, meaning the Bat Pyramid.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Rote_Pyramide_%28Dahschur%29_04.jpg/1280px-Rote_Pyramide_%28Dahschur%29_04.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1729815748246-d502c1358e5a?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1734461256323-25ddd281cd1e?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1566288592686-d91a0b04e0e0?w=1200&q=80&fit=crop"],
    location: { lat: 29.8086, lng: 31.2062, address: 'Dahshur, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 300,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'الهرم الأحمر', localizedDescription: 'أكبر أهرامات دهشور وأول هرم حقيقي.' },
      { languageCode: 'FR', localizedName: 'Pyramide Rouge', localizedDescription: 'La plus grande pyramide de Dahchour et la première vraie pyramide.' }
    ]
  },
  {
    name: 'Bent Pyramid',
    description: 'The Bent Pyramid is an ancient Egyptian pyramid located at the royal necropolis of Dahshur, approximately 40 kilometres (25 mi) south of Cairo, built under the Old Kingdom Pharaoh Sneferu. A unique example of early pyramid development in Egypt, this was the second of four pyramids built by Sneferu.\nThe Bent Pyramid rises from the desert at a 54-degree inclination, but the top section (above 47 metres [154 ft]) is built at the shallower angle of 43 degrees, lending the pyramid a visibly "bent" appearance.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Bent_Pyramid_%E6%9B%B2%E6%8A%98%E9%87%91%E5%AD%97%E5%A1%94_-_panoramio.jpg/1280px-Bent_Pyramid_%E6%9B%B2%E6%8A%98%E9%87%91%E5%AD%97%E5%A1%94_-_panoramio.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1632836471674-28a2d2b132a2?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1777189979504-ed2e4aa2710e?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1706651785622-5500a55197ed?w=1200&q=80&fit=crop"],
    location: { lat: 29.7902, lng: 31.2091, address: 'Dahshur, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 350,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'الهرم المائل', localizedDescription: 'هرم فريد من نوعه ذو زاوية انحناء متغيرة.' },
      { languageCode: 'FR', localizedName: 'Pyramide rhomboïdale', localizedDescription: 'Pyramide unique avec un angle de courbure variable.' }
    ]
  },
  {
    name: 'Temple of Edfu',
    description: 'The Temple of Edfu is an Egyptian temple located on the west bank of the Nile in Edfu, Upper Egypt. The city was known in the Hellenistic period in Koine Greek as Ἀπόλλωνος πόλις and in Latin as Apollonopolis Magna, after the chief god Horus, who was identified as Apollo under the interpretatio graeca. It is one of the best preserved shrines in Egypt. The temple was built in the Ptolemaic Kingdom between 237 and 57 BC. The inscriptions on its walls provide important information on language, myth and religion during the Hellenistic period in Egypt. In particular, the Temple\'s inscribed building texts "provide details of its construction, and also preserve information about the mythical interpretation of this and all other temples as the Island of Creation." There are also "important scenes and inscriptions of the Sacred Drama which related the age-old conflict between Horus and Seth." They are translated by the Edfu-Project.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Temple_Edfou_Egypte.jpg/1280px-Temple_Edfou_Egypte.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1633163893862-4cdc62de7d82?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1703173791129-c1f68b9dd639?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1774223146474-4efa048c541f?w=1200&q=80&fit=crop"],
    location: { lat: 24.9781, lng: 32.8735, address: 'Edfu, Aswan', city: 'Aswan', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 700,
    openingHours: '7:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'معبد إدفو', localizedDescription: 'أحد أفضل المعابد حفظا في مصر، مكرس للإله حورس.' },
      { languageCode: 'FR', localizedName: 'Temple d\'Edfou', localizedDescription: 'L\'un des temples les mieux préservés d\'Égypte, dédié à Horus.' }
    ]
  },
  {
    name: 'Temple of Kom Ombo',
    description: 'The Temple of Kom Ombo is an unusual double temple in the town of Kom Ombo in Aswan Governorate, Upper Egypt. It was constructed during the Ptolemaic dynasty, 180–47 BC. Some additions to it were later made during the Roman period.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Kom_Ombo_Portal_04.jpg/1280px-Kom_Ombo_Portal_04.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1557640047-75c97a5f1ea4?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1696505345203-a5e696e65e4b?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1720378221466-c05085e7d8d2?w=1200&q=80&fit=crop"],
    location: { lat: 24.4522, lng: 32.9284, address: 'Kom Ombo, Aswan', city: 'Aswan', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 650,
    openingHours: '7:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'معبد كوم أمبو', localizedDescription: 'معبد مزدوج غير عادي مكرس لسوبيك وحورس.' },
      { languageCode: 'FR', localizedName: 'Temple de Kôm Ombo', localizedDescription: 'Temple double atypique dédié à Sobek et Horus.' }
    ]
  },
  {
    name: 'Medinet Habu (temple)',
    description: 'Medinet Habu is an archaeological locality situated near the foot of the Theban Hills on the West Bank of the River Nile opposite the modern city of Luxor, Egypt. Although other structures are located within the area, the location is today associated almost exclusively with the Mortuary Temple of Ramesses III. The temple is best known as the source of inscribed reliefs depicting the advent and defeat of the Sea Peoples during the reign of Ramesses III. The temple is well-preserved and heavily fortified.',
    heroImageUrl: 'https://images.unsplash.com/photo-1761143563470-f819edeb5ba0?w=1200&q=80&fit=crop',
    galleryUrls: ["https://images.unsplash.com/photo-1762858279425-ed77c08d7a1c?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1718723442034-f2d19c04eec1?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1648139210599-aa27a54177a4?w=1200&q=80&fit=crop"],
    location: { lat: 25.7196, lng: 32.6006, address: 'West Bank, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['ancient', 'pharaonic', 'history'],
    ticketPrice: 370,
    openingHours: '6:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'مدينة هابو', localizedDescription: 'معبد مدينة هابو الجنائزي لرمسيس الثالث.' },
      { languageCode: 'FR', localizedName: 'Médinet Habou', localizedDescription: 'Le temple mortuaire de Ramsès III à Médinet Habou.' }
    ]
  },
  {
    name: 'Cairo Citadel (salah el din citadel)',
    description: 'The Citadel of Cairo or Citadel of Saladin (Arabic: قلعة صلاح الدين, romanized: Qalaʿat Salāḥ ad-Dīn) is a medieval Islamic-era fortification in Cairo, Egypt. Its construction was begun by Salah ad-Din (Saladin) in 1176 and continued by subsequent Egyptian rulers. It was the seat of government in Egypt and the residence of its rulers for nearly 700 years from the 13th century until the construction of Abdeen Palace in the 19th century. Its location on a promontory of the Mokattam hills near the center of Cairo commands a strategic position overlooking the city and dominating its skyline. When it was constructed it was among the most impressive and ambitious military fortification projects of its time. It is now a preserved historic site, including mosques and museums.\nIn addition to the initial Ayyubid-era construction begun by Saladin, the Citadel underwent major development during the Mamluk Sultanate that followed, culminating with the construction projects of Sultan al-Nasir Muhammad in the 14th century. In the first half of the 19th century Muhammad Ali Pasha demolished many of the older buildings and built new palaces and monuments all across the site, giving it much of its present form. In the 20th century it was used as a military garrison by the British occupation and then by the Egyptian Army until being opened to the public in 1983. In 1979, it was proclaimed by UNESCO as a part of the World Heritage Site Historic Cairo (Islamic Cairo) which was "the new centre of the Islamic world, reaching its golden age in the 14th century."\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Flickr_-_HuTect_ShOts_-_Citadel_of_Salah_El.Din_and_Masjid_Muhammad_Ali_%D9%82%D9%84%D8%B9%D8%A9_%D8%B5%D9%84%D8%A7%D8%AD_%D8%A7%D9%84%D8%AF%D9%8A%D9%86_%D8%A7%D9%84%D8%A3%D9%8A%D9%88%D8%A8%D9%8A_%D9%88%D9%85%D8%B3%D8%AC%D8%AF_%D9%85%D8%AD%D9%85%D8%AF_%D8%B9%D9%84%D9%8A_-_Cairo_-_Egypt_-_17_04_2010_%284%29.jpg/1280px-thumbnail.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1599683953101-e03b0a9dc628?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1599837381221-f4684e31f8b2?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1679245352194-106f592012ae?w=1200&q=80&fit=crop"],
    location: { lat: 30.0286, lng: 31.2598, address: 'El-Darb El-Ahmar, Cairo', city: 'Cairo', country: 'Egypt' },
    tags: ['museum', 'culture', 'history', 'islamic'],
    ticketPrice: 700,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'قلعة صلاح الدين', localizedDescription: 'تحصين إسلامي من العصور الوسطى في القاهرة.' },
      { languageCode: 'FR', localizedName: 'Citadelle de Saladin', localizedDescription: 'Fortification islamique médiévale au Caire.' }
    ]
  },
  {
    name: 'Mosque of Muhammad Ali',
    description: 'The Great Mosque of Muhammad Ali Pasha or Alabaster Mosque is a mosque situated in the Citadel of Cairo in Egypt and was commissioned by Muhammad Ali Pasha between 1830 and 1848. Situated on the summit of the citadel, this Ottoman mosque, the largest to be built in the first half of the 19th century, is, with its animated silhouette and twin minarets, the most visible mosque in Cairo. The mosque was built in memory of Tusun Pasha, Muhammad Ali\'s oldest son, who died in 1816.',
    heroImageUrl: 'https://images.unsplash.com/photo-1679238210919-88276989c45e?w=1200&q=80&fit=crop',
    galleryUrls: ["https://images.unsplash.com/photo-1639323054709-65c46f19f8e3?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1553993797-7e9d80ffe682?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1675729496311-3a1b9f612e86?w=1200&q=80&fit=crop"],
    location: { lat: 30.0287, lng: 31.2599, address: 'El-Darb El-Ahmar, Cairo', city: 'Cairo', country: 'Egypt' },
    tags: ['islamic', 'culture', 'history'],
    ticketPrice: 370,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'مسجد محمد علي', localizedDescription: 'يقع في قلعة صلاح الدين، ويعرف بمسجد المرمر.' },
      { languageCode: 'FR', localizedName: 'Mosquée Méhémet Ali', localizedDescription: 'Située dans la citadelle du Caire, la mosquée d\'albâtre.' }
    ]
  },
  {
    name: 'Khan el-Khalili',
    description: 'Khan el-Khalili (Arabic: خان الخليلي) is a famous bazaar in the historic center of Cairo, Egypt. Established as a center of trade in the Mamluk era and named for one of its several historic caravanserais, the bazaar district has since become one of Cairo\'s main attractions for tourists and Egyptians alike. It is also home to many Egyptian artisans and workshops involved in the production of traditional crafts and souvenirs. The name Khan el-Khalili historically referred to a single building in the area; today it refers to the entire shopping district.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/%D8%AE%D8%A7%D9%86_%D8%A7%D9%84%D8%AE%D9%84%D9%8A%D9%84%D9%8A_1.jpg/1280px-%D8%AE%D8%A7%D9%86_%D8%A7%D9%84%D8%AE%D9%84%D9%8A%D9%84%D9%8A_1.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1710211288908-85757461216e?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1707172889415-dd6d848b4369?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1710211288777-e1558970d85c?w=1200&q=80&fit=crop"],
    location: { lat: 30.0478, lng: 31.2622, address: 'El-Gamaleya, Cairo', city: 'Cairo', country: 'Egypt' },
    tags: ['islamic', 'culture', 'history'],
    ticketPrice: 370,
    openingHours: '9:00 AM - 11:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'خان الخليلي', localizedDescription: 'سوق شهير ومشهور في المركز التاريخي للقاهرة.' },
      { languageCode: 'FR', localizedName: 'Khân al-Khalili', localizedDescription: 'Grand souk historique du centre islamique du Caire.' }
    ]
  },
  {
    name: 'Al-Azhar Mosque',
    description: 'Al-Azhar Mosque (Arabic: الجامع الأزهر, romanized: al-Jāmiʿ al-ʾAzhar, lit. \'The Resplendent Congregational Mosque\'), known in Egypt simply as al-Azhar, is a mosque in the historic Islamic core of the city of Cairo, Egypt. Commissioned as the new capital of the Fatimid Caliphate in 970 CE, it was the first mosque established in a city that eventually earned the nickname "the City of a Thousand Minarets". Its name is usually thought to derive from az-Zahrāʾ (lit. \'the shining one\'), a title given to Fatima, the daughter of Muhammad.\nAfter its dedication in 972, and with the hiring by mosque authorities of 35 scholars in 989, the mosque slowly developed into what it is today.\nThe affiliated Al-Azhar University is the second oldest continuously run one in the world after Al-Qarawiyyin in Idrisid Fes. It has long been regarded as the foremost institution in the Islamic world for the study of Sunni theology and sharia, or Islamic law. In 1961, the university, integrated within the mosque as part of a mosque school since its inception, was nationalized and officially designated an independent university, Al-Azhar Al-Sharif, following the Egyptian Revolution of 1952.\nOver the course of its over a millennium-long history, the mosque has been alternately neglected and highly regarded. Because it was founded as a Shiite Ismaili institution, Saladin and the Sunni Ayyubid dynasty that he founded shunned al-Azhar, removing its status as a congregational mosque and denying stipends to students and teachers at its school. These moves were reversed under the Mamluk Sultanate, under whose rule numerous expansions and renovations took place. Later rulers of Egypt showed differing degrees of deference to the mosque and provided widely varying levels of financial assistance, both to the school and to the upkeep of the mosque. Today, al-Azhar remains a deeply influential institution in Egyptian society that is highly revered in the Sunni Muslim world and a symbol of Islamic Egypt.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Mosqu%C3%A9e_Al-Azhar.jpg/1280px-Mosqu%C3%A9e_Al-Azhar.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1710659077556-6072c33d9afe?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1645185080758-7db547fd967b?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1680319287237-6a36b44ceba3?w=1200&q=80&fit=crop"],
    location: { lat: 30.0458, lng: 31.2625, address: 'El-Darb El-Ahmar, Cairo', city: 'Cairo', country: 'Egypt' },
    tags: ['islamic', 'culture', 'history'],
    ticketPrice: 370,
    openingHours: 'Open 24 hours',
    translations: [
      { languageCode: 'AR', localizedName: 'الجامع الأزهر', localizedDescription: 'أول مسجد أنشئ في مدينة القاهرة ويضم جامعة عريقة.' },
      { languageCode: 'FR', localizedName: 'Mosquée al-Azhar', localizedDescription: 'L\'une des plus anciennes mosquées et universités du Caire.' }
    ]
  },
  {
    name: 'Citadel of Qaitbay',
    description: 'The Citadel of Qaitbay (or the Fort of Qaitbay; Arabic: قلعة قايتباي) is a 15th-century defensive fortress located on the Mediterranean sea coast, on Pharos Island in Alexandria, Egypt. It was built from 1477 to 1479 AD (882–884 AH) by Sultan Al-Ashraf Sayf al-Din Qaitbay. The Citadel is situated on the eastern side of the northern tip of Pharos Island at the mouth of the Eastern Harbour.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/QaitbeyCitadel.jpg/1280px-QaitbeyCitadel.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1559099656-183caf625a4a?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1610131042652-42d6f3754c51?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1707067904989-6ae5a08cd485?w=1200&q=80&fit=crop"],
    location: { lat: 31.214, lng: 29.885, address: 'As Sayalah, Alexandria', city: 'Alexandria', country: 'Egypt' },
    tags: ['islamic', 'culture', 'history', 'coastal'],
    ticketPrice: 350,
    openingHours: '8:00 AM - 5:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'قلعة قايتباي', localizedDescription: 'حصن دفاعي في مدينة الإسكندرية مبني على موقع الفنار القديم.' },
      { languageCode: 'FR', localizedName: 'Citadelle de Qaitbay', localizedDescription: 'Forteresse défensive du 15ème siècle située à Alexandrie.' }
    ]
  },
  {
    name: 'Bibliotheca Alexandrina',
    description: 'The Bibliotheca Alexandrina (Latin, \'Library of Alexandria\'; Egyptian Arabic: مكتبة الإسكندريه, romanized: Maktabat al-’Iskandariyya, Egyptian Arabic pronunciation: [mækˈtæb(e)t eskendeˈɾejjæ]) (BA) is a major library and cultural center on the shore of the Mediterranean Sea in Alexandria, Egypt. It is a commemoration of the Library of Alexandria, once one of the largest libraries worldwide, which was lost in antiquity.\nThe complex was officially inaugurated in 2002. At the time of its construction, the reading room was the largest in the world.\nThe library offers shelf space for eight million books, containing books in the Egyptian, classical Arabic, English, and French languages. In 2009, the library received a donation of 500,000 books from the Bibliothèque nationale de France (BnF) making the Bibliotheca Alexandrina the sixth-largest Francophone library in the world.\nThe complex also houses a conference center, several specialized libraries, multiple museums and art galleries, a planetarium, and a manuscript restoration laboratory.\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/5e/Alexandria%27s_Bibliotheca.jpg/1280px-Alexandria%27s_Bibliotheca.jpg',
    // galleryUrls: ["https://images.unsplash.com/photo-1748292012680-15e99e8cc70b?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1775129840968-900c03c439b9?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1691064057997-ffe2483ab125?w=1200&q=80&fit=crop"],
    location: { lat: 31.2089, lng: 29.9092, address: 'Al Azaritah, Alexandria', city: 'Alexandria', country: 'Egypt' },
    tags: ['museum', 'culture', 'history', 'coastal'],
    ticketPrice: 300,
    openingHours: '10:00 AM - 7:00 PM',
    translations: [
      { languageCode: 'AR', localizedName: 'مكتبة الإسكندرية', localizedDescription: 'مكتبة ومركز ثقافي رئيسي يقع على شاطئ البحر المتوسط.' },
      { languageCode: 'FR', localizedName: 'Bibliotheca Alexandrina', localizedDescription: 'Grande bibliothèque et centre culturel sur la côte.' }
    ]
  },
  {
    name: 'Montaza Palace',
    description: 'Montaza Palace (Arabic: قصر المنتزه) (Asr el Montaza) is a palace, museum and extensive gardens in the Montaza district of Alexandria, Egypt. It was built on a low plateau east of central Alexandria overlooking a beach on the Mediterranean Sea.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Egypt-14A-148_-_Al-Montazah_Palace_%282216757121%29.jpg/1280px-Egypt-14A-148_-_Al-Montazah_Palace_%282216757121%29.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1593741033257-976c42bbac85?w=1200&q=80&fit=crop"],
    location: { lat: 31.2882, lng: 30.0159, address: 'Al Mandarah, Alexandria', city: 'Alexandria', country: 'Egypt' },
    tags: ['museum', 'culture', 'history', 'coastal'],
    ticketPrice: 375,
    openingHours: '8:00 AM - 12:00 AM',
    translations: [
      { languageCode: 'AR', localizedName: 'قصر المنتزه', localizedDescription: 'قصر وحدائق شاسعة على خليج الإسكندرية.' },
      { languageCode: 'FR', localizedName: 'Palais de Montaza', localizedDescription: 'Palais royal et vastes jardins à Alexandrie.' }
    ]
  },
  {
    name: 'Saint Catherine\'s Monastery',
    description: 'Saint Catherine\'s Monastery (Arabic: دير القدّيسة كاترين Dayr al-Qiddīsa Katrīn, Greek: Ιερά Μονή Αγίας Αικατερίνης Όρους Σινά, romanized: Iërá Moní Ayías Ekaterínis Órus Siná), officially the Sacred Autonomous Royal Monastery of Saint Catherine of the Holy and God-Trodden Mount Sinai, is a Christian monastery located in the Sinai Peninsula of Egypt. Located at the foot of Mount Sinai, it was built between 548 and 565, and is the world\'s oldest continuously inhabited Christian monastery.\nThe monastery was built by order of the Byzantine emperor Justinian I, enclosing what is claimed to be the burning bush seen by Moses. Centuries later, the purported body of Catherine of Alexandria, said to have been found in the area, was taken to the monastery; Catherine\'s relics turned it into an important Christian pilgrimage, and the monastery was eventually renamed after the saint.\nControlled by the autonomous Church of Sinai, which is part of the wider Greek Orthodox Church, the monastery became a World Heritage Site in 2002 for its unique importance to the three major Abrahamic religions: Judaism, Christianity, and Islam. The monastery includes a Fatimid mosque built in 1106 AD that is still preserved.\nThe monastery library holds unique and rare works, such as the Codex Sinaiticus and the Syriac Sinaiticus, as well as a collection of early Christian icons, including the earliest known depiction of Christ Pantocrator.\nSaint Catherine\'s has as its backdrop the three mountains it lies near: Willow Peak (possibly the biblical Mount Horeb, peak c.1 km (0.62 mi) west); Jebel Arrenziyeb, peak c. 1km south; and Mount Sinai (locally, Jabal Musa, by tradition identified with the biblical Mount Sinai; peak c. 2 km (1.2 mi) south).\n\n',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Katharinenkloster_Sinai_BW_2.jpg/1280px-Katharinenkloster_Sinai_BW_2.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1660153043986-1b8927c3e7fc?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1713300449336-0beed136b81d?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1660153049872-56221f920e2c?w=1200&q=80&fit=crop"],
    location: { lat: 28.5559, lng: 33.976, address: 'Saint Catherine, South Sinai', city: 'South Sinai', country: 'Egypt' },
    tags: ['coptic', 'culture', 'history', 'nature'],
    ticketPrice: 200,
    openingHours: '9:00 AM - 11:30 AM',
    translations: [
      { languageCode: 'AR', localizedName: 'دير سانت كاترين', localizedDescription: 'أحد أقدم الأديرة المسيحية العاملة في العالم في سيناء.' },
      { languageCode: 'FR', localizedName: 'Monastère Sainte-Catherine', localizedDescription: 'L\'un des plus anciens monastères au monde dans le Sinaï.' }
    ]
  },
  {
    name: 'Mount Sinai',
    description: 'Mount Sinai, also known as Jabal Musa (Arabic: جَبَل مُوسَى, lit. \'Mountain of Moses\'), is a mountain on the Sinai Peninsula of Egypt. It is one of several locations claimed to be the biblical Mount Sinai, the place where, according to the sacred scriptures of the three major Abrahamic religions (Torah, Bible, and Quran), the Hebrew prophet Moses received the Ten Commandments from God.\nIt is a 2,285-meter (7,497 ft) mountain near the city of Saint Catherine in the region known today as the Sinai Peninsula. It is surrounded on all sides by higher peaks in the mountain range of which it is a part. For example, it lies next to Mount Catherine which, at 2,629 m or 8,625 ft, is the highest peak in Egypt.',
    heroImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Mount_Sinai_from_the_southwest.jpg/1280px-Mount_Sinai_from_the_southwest.jpg',
    galleryUrls: ["https://images.unsplash.com/photo-1716438168240-9975fda5a331?w=1200&q=80&fit=crop", "https://images.unsplash.com/photo-1663192702779-086a426d00be?w=1200&q=80&fit=crop"],
    location: { lat: 28.5392, lng: 33.9749, address: 'Saint Catherine, South Sinai', city: 'South Sinai', country: 'Egypt' },
    tags: ['coptic', 'history', 'nature'],
    ticketPrice: 750,
    openingHours: 'Open 24 hours',
    translations: [
      { languageCode: 'AR', localizedName: 'جبل سيناء', localizedDescription: 'جبل موسى حيث تلقى الوصايا العشر.' },
      { languageCode: 'FR', localizedName: 'Mont Sinaï', localizedDescription: 'Montagne sacrée où Moïse a reçu les Dix Commandements.' }
    ]
  }
];

const seedLandmarks = async () => {
  // 1. Wipe existing seed data
  await Landmark.deleteMany({});

  // 2. Generate slugs and defaults
  const landmarksWithSlugs = landmarks.map(l => ({
    ...l,
    dailyCapacity: 100,
    minAdvanceDays: 1,
    maxAdvanceDays: 90,
    defaultDurationMinutes: 120,
    slug: slugify(l.name, { lower: true, strict: true })
  }));

  const inserted = await Landmark.insertMany(landmarksWithSlugs);
  console.log(`✅ Seeded ${inserted.length} landmarks with Wikipedia/Unsplash URLs`);
  return inserted;
};

module.exports = seedLandmarks;
