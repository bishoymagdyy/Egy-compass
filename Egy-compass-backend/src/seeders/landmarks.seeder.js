const mongoose = require('mongoose');
const slugify = require('slugify');
const Landmark = require('../modules/landmark/landmark.model');

const landmarksData = [
  {
    name: 'Great Pyramid of Giza',
    heroImageUrl: '/landmarks/great_pyramid_of_giza.jpg',
    galleryUrls: ['/landmarks/great_pyramid_of_giza.jpg'],
    description: 'The Great Pyramid of Giza is the oldest and largest of the three pyramids in the Giza pyramid complex bordering what is now El Giza, Egypt. It is the oldest of the Seven Wonders of the Ancient World, and the only one to remain largely intact.',
    location: { lat: 29.9792, lng: 31.1342, address: 'Al Haram, Giza', city: 'Giza', country: 'Egypt' },
    tags: ['pyramid', 'ancient', 'history'],
    ticketPrice: 500,
    openingHours: '8:00 AM – 5:00 PM',
    defaultDurationMinutes: 180,
    translations: [
      { languageCode: 'AR', localizedName: 'هرم خوفو الأكبر', localizedDescription: 'أقدم وأكبر عجايب الدنيا السبع، يمثل قمة العمارة المصرية القديمة من الأسرة الرابعة.' },
      { languageCode: 'FR', localizedName: 'Grande Pyramide de Gizeh', localizedDescription: 'La plus ancienne et la plus grande des trois pyramides du complexe de Gizeh.' }
    ],
  },
  {
    name: 'Egyptian Museum',
    heroImageUrl: '/landmarks/egyptian_museum.png',
    galleryUrls: ['/landmarks/egyptian_museum.png'],
    description: 'The Museum of Egyptian Antiquities, known commonly as the Egyptian Museum or Museum of Cairo, in Cairo, Egypt, is home to an extensive collection of ancient Egyptian antiquities. It has 120,000 items, with a representative amount on display.',
    location: { lat: 30.0478, lng: 31.2336, address: 'Tahrir Square, Cairo', city: 'Cairo', country: 'Egypt' },
    tags: ['museum', 'history', 'pharaonic', 'ancient'],
    ticketPrice: 450,
    openingHours: '9:00 AM – 5:00 PM',
    defaultDurationMinutes: 240,
    translations: [
      { languageCode: 'AR', localizedName: 'المتحف المصري بالتحرير', localizedDescription: 'يضم أكبر مجموعة في العالم من الآثار المصرية القديمة، بما في ذلك كنوز الملك توت عنخ آمون.' }
    ],
  },
  {
    name: 'Karnak Temple',
    heroImageUrl: '/landmarks/karnak.jpg',
    galleryUrls: ['/landmarks/karnak.jpg'],
    description: 'The Karnak Temple Complex, commonly known as Karnak, comprises a vast mix of decayed temples, chapels, pylons, and other buildings near Luxor, Egypt. Construction at the complex began during the reign of Senusret I in the Middle Kingdom and continued into the Ptolemaic period.',
    location: { lat: 25.7188, lng: 32.6573, address: 'Karnak, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['temple', 'ancient', 'pharaonic'],
    ticketPrice: 300,
    openingHours: '6:00 AM – 5:30 PM',
    defaultDurationMinutes: 150,
    translations: [
      { languageCode: 'AR', localizedName: 'معبد الكرنك', localizedDescription: 'أكبر مجمع ديني في العالم القديم، بني على مدى أكثر من ألف عام تقديراً للإله آمون.' },
      { languageCode: 'FR', localizedName: 'Temple de Karnak', localizedDescription: 'Le plus grand complexe religieux du monde antique, dédié au dieu Amon.' }
    ],
  },
  {
    name: 'Valley of the Kings',
    heroImageUrl: '/landmarks/valley_of_the_kings.jpg',
    galleryUrls: ['/landmarks/valley_of_the_kings.jpg'],
    description: 'The Valley of the Kings, also known as the Valley of the Gates of the Kings, is a valley in Egypt where, for a period of nearly 500 years from the 16th to 11th century BC, rock-cut tombs were excavated for the pharaohs and powerful nobles of the New Kingdom.',
    location: { lat: 25.7402, lng: 32.6014, address: 'West Bank, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['tomb', 'pharaonic', 'ancient'],
    ticketPrice: 400,
    openingHours: '6:00 AM – 5:00 PM',
    defaultDurationMinutes: 180,
    translations: [
      { languageCode: 'AR', localizedName: 'وادي الملوك', localizedDescription: 'موقع الدفن الملكي لنخبة الفراعنة من الدولة الحديثة، يضم أكثر من 60 مقبرة رائعة.' }
    ],
  },
  {
    name: 'Abu Simbel Temples',
    heroImageUrl: '/landmarks/abu_simbel_temples.jpg',
    galleryUrls: ['/landmarks/abu_simbel_temples.jpg'],
    description: 'The Abu Simbel temples are two massive rock-cut temples in the village of Abu Simbel, Aswan Governorate, Upper Egypt, near the border with Sudan. They are situated on the western bank of Lake Nasser.',
    location: { lat: 22.3372, lng: 31.6258, address: 'Abu Simbel, Aswan', city: 'Aswan', country: 'Egypt' },
    tags: ['temple', 'history', 'ancient', 'pharaonic'],
    ticketPrice: 500,
    openingHours: '5:00 AM – 6:00 PM',
    defaultDurationMinutes: 120,
    translations: [
      { languageCode: 'AR', localizedName: 'معبد أبو سمبل', localizedDescription: 'معبدان صخريان ضخمان نحتا في الجبل في عهد الملك رمسيس الثاني لتخليد ذكراه ونصر قادش.' }
    ],
  },
  {
    name: 'Alexandria Library (Bibliotheca)',
    heroImageUrl: '/landmarks/library_of_alexandria.png',
    galleryUrls: ['/landmarks/library_of_alexandria.png'],
    description: 'The Bibliotheca Alexandrina is a major library and cultural center on the shore of the Mediterranean Sea in the Egyptian city of Alexandria. It is a commemoration of the Library of Alexandria that was lost in antiquity.',
    location: { lat: 31.2089, lng: 29.9092, address: 'Corniche, Alexandria', city: 'Alexandria', country: 'Egypt' },
    tags: ['culture', 'coastal'],
    ticketPrice: 150,
    openingHours: '11:00 AM – 7:00 PM',
    defaultDurationMinutes: 180,
    translations: [
      { languageCode: 'AR', localizedName: 'مكتبة الإسكندرية', localizedDescription: 'صرح ثقافي حديث يعيد إحياء مكتبة الإسكندرية القديمة، يطل على البحر المتوسط في عروس البحر.' }
    ],
  },
  {
    name: 'Citadel of Saladin',
    heroImageUrl: '/landmarks/cairo_citadel.jpg',
    galleryUrls: ['/landmarks/cairo_citadel.jpg'],
    description: 'The Cairo Citadel or Citadel of Saladin is a medieval Islamic-era fortification in Cairo, Egypt, built by Salah ad-Din and further developed by subsequent Egyptian rulers. It was the seat of government in Egypt and the residence of its rulers for nearly 700 years.',
    location: { lat: 30.0286, lng: 31.2598, address: 'Al-Qahira, Cairo', city: 'Cairo', country: 'Egypt' },
    tags: ['history', 'islamic'],
    ticketPrice: 300,
    openingHours: '8:00 AM – 5:00 PM',
    defaultDurationMinutes: 150,
    translations: [
      { languageCode: 'AR', localizedName: 'قلعة صلاح الدين الأيوبي', localizedDescription: 'تحصين إسلامي من العصور الوسطى يضم جامع محمد علي العظيم ويوفر إطلالة بانورامية على القاهرة.' }
    ],
  },
  {
    name: 'White Desert',
    heroImageUrl: '/landmarks/white_desert_national_park.jpg',
    galleryUrls: ['/landmarks/white_desert_national_park.jpg'],
    description: 'The White Desert National Park is a national park in Egypt, first established as a protected area in 2002. It is located in the Farafra depression, 45 km north of the town of Farafra. The park is the site of large white chalk rock formations, created through erosion by wind and sand.',
    location: { lat: 27.3, lng: 27.95, address: 'Farafra, New Valley', city: 'Farafra', country: 'Egypt' },
    tags: ['desert', 'nature'],
    ticketPrice: 0,
    openingHours: 'Open 24 hours',
    defaultDurationMinutes: 480,
    translations: [
      { languageCode: 'AR', localizedName: 'الصحراء البيضاء', localizedDescription: 'محمية طبيعية خلابة تتكون من تكوينات طباشيرية بيضاء فريدة تشبه المناظر الطبيعية لسطح القمر.' }
    ],
  },
  {
    name: 'Khan el-Khalili',
    heroImageUrl: '/landmarks/khan_el-khalili.jpg',
    galleryUrls: ['/landmarks/khan_el-khalili.jpg'],
    description: 'Khan el-Khalili is a famous bazaar and souq in the historic center of Cairo, Egypt. Established as a center of trade in the Mamluk era and named for one of its several historic caravanserais, the bazaar district has since become one of Cairo\'s main attractions for tourists and Egyptians alike.',
    location: { lat: 30.0478, lng: 31.2625, address: 'El-Gamaleya, Cairo', city: 'Cairo', country: 'Egypt' },
    tags: ['culture', 'history', 'islamic'],
    ticketPrice: 0,
    openingHours: '9:00 AM – 11:00 PM',
    defaultDurationMinutes: 180,
    translations: [
      { languageCode: 'AR', localizedName: 'خان الخليلي', localizedDescription: 'سوق تاريخي عريق يقع في حي الحسين، مليء بالحرف اليدوية، المنسوجات، والتحف.' }
    ],
  },
  {
    name: 'Philae Temple',
    heroImageUrl: '/landmarks/philae.jpg',
    galleryUrls: ['/landmarks/philae.jpg'],
    description: 'Philae is an island in the reservoir of the Aswan Low Dam, downstream of the Aswan Dam and Lake Nasser, Egypt. The island is the site of an Egyptian temple complex originally located near the expansive First Cataract of the Nile.',
    location: { lat: 24.0255, lng: 32.8845, address: 'Agilkia Island, Aswan', city: 'Aswan', country: 'Egypt' },
    tags: ['temple', 'ancient', 'pharaonic'],
    ticketPrice: 300,
    openingHours: '7:00 AM – 4:00 PM',
    defaultDurationMinutes: 150,
    translations: [
      { languageCode: 'AR', localizedName: 'معبد فيلة', localizedDescription: 'معبد مخصص للإلهة إيزيس، يقع الآن في جزيرة أجيلكيا الخلابة في أسوان.' }
    ],
  },
  {
    name: 'Luxor Temple',
    heroImageUrl: '/landmarks/luxor_temple.jpg',
    galleryUrls: ['/landmarks/luxor_temple.jpg'],
    description: 'Luxor Temple is a large Ancient Egyptian temple complex located on the east bank of the Nile River in the city today known as Luxor (ancient Thebes) and was constructed approximately 1400 BCE. In the Egyptian language it is known as ipet resyt, "the southern sanctuary".',
    location: { lat: 25.6997, lng: 32.6392, address: 'Corniche, Luxor', city: 'Luxor', country: 'Egypt' },
    tags: ['temple', 'ancient', 'pharaonic'],
    ticketPrice: 250,
    openingHours: '6:00 AM – 10:00 PM',
    defaultDurationMinutes: 120,
    translations: [
      { languageCode: 'AR', localizedName: 'معبد الأقصر', localizedDescription: 'مجمع معابد كبير من مصر القديمة يقع على الضفة الشرقية لنهر النيل في مدينة الأقصر.' },
      { languageCode: 'FR', localizedName: 'Temple de Louxor', localizedDescription: 'Un grand complexe de temples de l\'Égypte ancienne situé sur la rive est du Nil.' }
    ],
  },
  {
    name: 'Siwa Oasis',
    heroImageUrl: '/landmarks/siwa_oasis.jpg',
    galleryUrls: ['/landmarks/siwa_oasis.jpg'],
    description: 'The Siwa Oasis is an urban oasis in Egypt between the Qattara Depression and the Great Sand Sea in the Western Desert, 50 km east of the Libyan border, and 560 km from Cairo.',
    location: { lat: 29.2, lng: 25.5167, address: 'Siwa, Matrouh', city: 'Siwa', country: 'Egypt' },
    tags: ['nature', 'desert', 'culture'],
    ticketPrice: 0,
    openingHours: 'Open 24 hours',
    defaultDurationMinutes: 1440,
    translations: [
      { languageCode: 'AR', localizedName: 'واحة سيوة', localizedDescription: 'واحة مذهلة في الصحراء الغربية، تشتهر بينابيعها الطبيعية، أشجار النخيل، وبقايا قلعة شالي.' }
    ],
  },
  {
    name: 'Great Sphinx of Giza',
    heroImageUrl: '/landmarks/great_sphinx_of_giza.jpg',
    galleryUrls: ['/landmarks/great_sphinx_of_giza.jpg'],
    description: 'The Great Sphinx of Giza is a limestone statue of a reclining sphinx, a mythical creature with the body of a lion and the head of a human. Facing directly from West to East, it stands on the Giza Plateau on the west bank of the Nile in Giza, Egypt.',
    location: { lat: 29.9753, lng: 31.1376, address: 'Giza Plateau', city: 'Giza', country: 'Egypt' },
    tags: ['ancient'],
    ticketPrice: 500,
    openingHours: '8:00 AM – 5:00 PM',
    defaultDurationMinutes: 120,
    translations: [
      { languageCode: 'AR', localizedName: 'أبو الهول', localizedDescription: 'تمثال أسطوري ضخم يمثل حارس الأهرامات.' }
    ],
  },
  {
    name: 'Mortuary Temple of Hatshepsut',
    heroImageUrl: '/landmarks/mortuary_temple_of_hatshepsut.jpg',
    galleryUrls: ['/landmarks/mortuary_temple_of_hatshepsut.jpg'],
    description: 'The Mortuary Temple of Hatshepsut, also known as Djeser-Djeseru, is a mortuary temple of Ancient Egypt located in Upper Egypt. Built for the Eighteenth Dynasty pharaoh Hatshepsut.',
    location: { lat: 25.7383, lng: 32.6065, address: 'Deir el-Bahari', city: 'Luxor', country: 'Egypt' },
    tags: ['temple', 'pharaonic', 'ancient'],
    ticketPrice: 350,
    openingHours: '6:00 AM – 5:00 PM',
    defaultDurationMinutes: 180,
    translations: [
      { languageCode: 'AR', localizedName: 'معبد الدير البحري', localizedDescription: 'المعبد الجنائزي الرائع للملكة حتشبسوت المنحوت في جروف الدير البحري.' }
    ],
  },
  {
    name: 'Temple of Kom Ombo',
    heroImageUrl: '/landmarks/temple_of_kom_ombo.jpg',
    galleryUrls: ['/landmarks/temple_of_kom_ombo.jpg'],
    description: 'The Temple of Kom Ombo is an unusual double temple in the town of Kom Ombo in Aswan Governorate, Upper Egypt. It was constructed during the Ptolemaic dynasty.',
    location: { lat: 24.4520, lng: 32.9281, address: 'Kom Ombo', city: 'Aswan', country: 'Egypt' },
    tags: ['temple', 'ancient'],
    ticketPrice: 200,
    openingHours: '7:00 AM – 8:00 PM',
    defaultDurationMinutes: 120,
    translations: [
      { languageCode: 'AR', localizedName: 'معبد كوم أمبو', localizedDescription: 'معبد مزدوج فريد مخصص للإلهين سوبك وحورس العظيم.' },
      { languageCode: 'FR', localizedName: 'Temple de Kom Ombo', localizedDescription: 'Un double temple inhabituel dédié à Sobek et à Horus l\'Ancien.' }
    ],
  },
  {
    name: 'Temple of Edfu',
    heroImageUrl: '/landmarks/temple_of_edfu.jpg',
    galleryUrls: ['/landmarks/temple_of_edfu.jpg'],
    description: 'The Temple of Edfu is an Egyptian temple located on the west bank of the Nile in Edfu, Upper Egypt. The city was known in Hellenistic times as Apollonopolis Magna.',
    location: { lat: 24.9780, lng: 32.8732, address: 'Edfu', city: 'Aswan', country: 'Egypt' },
    tags: ['temple', 'ancient'],
    ticketPrice: 250,
    openingHours: '7:00 AM – 5:00 PM',
    defaultDurationMinutes: 150,
    translations: [
      { languageCode: 'AR', localizedName: 'معبد إدفو', localizedDescription: 'أحد أفضل المعابد حفظاً في مصر، مخصص للإله الصقر حورس.' }
    ],
  },
  {
    name: 'Colossi of Memnon',
    heroImageUrl: '/landmarks/colossi_of_memnon.JPG',
    galleryUrls: ['/landmarks/colossi_of_memnon.JPG'],
    description: 'The Colossi of Memnon are two massive stone statues of the Pharaoh Amenhotep III, who reigned in Egypt during the Dynasty XVIII.',
    location: { lat: 25.7206, lng: 32.6105, address: 'West Bank', city: 'Luxor', country: 'Egypt' },
    tags: ['ancient'],
    ticketPrice: 0,
    openingHours: 'Open 24 hours',
    defaultDurationMinutes: 60,
    translations: [
      { languageCode: 'AR', localizedName: 'تمثالي ممنون', localizedDescription: 'تمثالان ضخمان للملك أمنحتب الثالث يرحبان بزوار البر الغربي.' }
    ],
  },
  {
    name: 'Ras Muhammad National Park',
    heroImageUrl: '/landmarks/ras_muhammad_national_park.png',
    galleryUrls: ['/landmarks/ras_muhammad_national_park.png'],
    description: 'Ras Muhammad is a national park in Egypt at the southern extreme of the Sinai Peninsula, overlooking the Gulf of Suez on the west and the Gulf of Aqaba to the east.',
    location: { lat: 27.7281, lng: 34.2447, address: 'Sharm El-Sheikh', city: 'Sharm El-Sheikh', country: 'Egypt' },
    tags: ['nature', 'adventure', 'coastal'],
    ticketPrice: 100,
    openingHours: '8:00 AM – 5:00 PM',
    defaultDurationMinutes: 300,
    translations: [
      { languageCode: 'AR', localizedName: 'محمية رأس محمد', localizedDescription: 'أجمل محميات البحر الأحمر، تشتهر بالشعاب المرجانية الساحرة والغوص.' },
      { languageCode: 'FR', localizedName: 'Parc National de Ras Mohammed', localizedDescription: 'Le plus beau parc national d\'Égypte, célèbre pour ses récifs coralliens.' }
    ],
  },
  {
    name: 'Mount Sinai',
    heroImageUrl: '/landmarks/mount_sinai.jpg',
    galleryUrls: ['/landmarks/mount_sinai.jpg'],
    description: 'Mount Sinai, also known as Mount Hareh, is a mountain in the Sinai Peninsula of Egypt that is a possible location of the biblical Mount Sinai.',
    location: { lat: 28.5393, lng: 33.9749, address: 'Saint Catherine', city: 'Sinai', country: 'Egypt' },
    tags: ['nature', 'islamic'],
    ticketPrice: 0,
    openingHours: 'Open 24 hours',
    defaultDurationMinutes: 360,
    translations: [
      { languageCode: 'AR', localizedName: 'جبل سيناء (جبل موسى)', localizedDescription: 'الجبل المقدس الذي كلم الله عليه موسى، يشتهر بشروق الشمس المذهل من قمته.' },
      { languageCode: 'FR', localizedName: 'Mont Sinaï', localizedDescription: 'La montagne sacrée avec une vue spectaculaire au lever du soleil.' }
    ],
  },
  {
    name: 'Aswan High Dam',
    heroImageUrl: '/landmarks/aswan_dam.jpg',
    galleryUrls: ['/landmarks/aswan_dam.jpg'],
    description: 'The Aswan High Dam is the world\'s largest embankment dam, which was built across the Nile in Aswan, Egypt, between 1960 and 1970.',
    location: { lat: 23.9702, lng: 32.8808, address: 'Aswan High Dam', city: 'Aswan', country: 'Egypt' },
    tags: ['culture', 'nature'],
    ticketPrice: 150,
    openingHours: '8:00 AM – 5:00 PM',
    defaultDurationMinutes: 120,
    translations: [
      { languageCode: 'AR', localizedName: 'السد العالي', localizedDescription: 'إنجاز هندسي عظيم بناه المصريون للتحكم في فيضان النيل وتوليد الكهرباء.' }
    ],
  }
];

const seedLandmarks = async () => {
  console.log('Seeding Landmarks...');

  await Landmark.deleteMany({});

  const landmarksWithSlugsAndCapacity = landmarksData.map(l => ({
    ...l,
    dailyCapacity: 200,
    minAdvanceDays: 1,
    maxAdvanceDays: 90,
    slug: slugify(l.name, { lower: true, strict: true })
  }));

  const insertedLandmarks = await Landmark.insertMany(landmarksWithSlugsAndCapacity);
  
  console.log(`✅ Seeded ${insertedLandmarks.length} Landmarks`);
  
  return insertedLandmarks;
};

module.exports = seedLandmarks;
