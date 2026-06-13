const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const slugify = require('slugify');
const Itinerary = require('../modules/itinerary/itinerary.model');

const seedItineraries = async (users, landmarks) => {
  console.log('Seeding Itineraries...');

  await Itinerary.deleteMany({});

  const admin = users.admins[0];
  const tourist = users.tourists[0];

  const itinerariesToCreate = [];

  // 1. Admin Featured Public Itineraries (Templates)
  const classicalEgypt = {
    createdBy: admin._id,
    createdByRole: 'Admin',
    title: 'Classical Egypt in 3 Days',
    description: 'A comprehensive journey through ancient Egypt covering Giza, Cairo, and Luxor.',
    translations: [
      { languageCode: 'AR', localizedTitle: 'مصر الكلاسيكية في 3 أيام', localizedDescription: 'رحلة شاملة عبر مصر القديمة تغطي الجيزة والقاهرة والأقصر.' },
      { languageCode: 'FR', localizedTitle: 'L\'Égypte classique en 3 jours', localizedDescription: 'Un voyage complet à travers l\'Égypte ancienne couvrant Gizeh, le Caire et Louxor.' }
    ],
    tags: ['history', 'pharaonic', 'luxury'],
    coverImageUrl: landmarks.find(l => l.name === 'Great Pyramid of Giza').heroImageUrl,
    status: 'Confirmed', // Templates are considered confirmed/active
    isPublic: true,
    isFeatured: true,
    items: [
      { landmarkId: landmarks.find(l => l.name === 'Great Pyramid of Giza')._id, visitOrder: 1, durationMinutes: 180, estimatedPrice: landmarks.find(l => l.name === 'Great Pyramid of Giza').ticketPrice },
      { landmarkId: landmarks.find(l => l.name === 'Egyptian Museum')._id, visitOrder: 2, durationMinutes: 240, estimatedPrice: landmarks.find(l => l.name === 'Egyptian Museum').ticketPrice },
      { landmarkId: landmarks.find(l => l.name === 'Karnak Temple')._id, visitOrder: 3, durationMinutes: 180, estimatedPrice: landmarks.find(l => l.name === 'Karnak Temple').ticketPrice }
    ]
  };

  const southernWonders = {
    createdBy: admin._id,
    createdByRole: 'Admin',
    title: 'Southern Wonders: Luxor & Aswan',
    description: 'Explore the majestic temples of Upper Egypt along the Nile.',
    translations: [
      { languageCode: 'AR', localizedTitle: 'عجائب الجنوب: الأقصر وأسوان', localizedDescription: 'استكشف المعابد المهيبة في صعيد مصر على طول النيل.' },
      { languageCode: 'FR', localizedTitle: 'Merveilles du Sud : Louxor et Assouan', localizedDescription: 'Explorez les majestueux temples de la Haute-Égypte le long du Nil.' }
    ],
    tags: ['culture'],
    coverImageUrl: landmarks.find(l => l.name === 'Valley of the Kings').heroImageUrl,
    status: 'Confirmed',
    isPublic: true,
    isFeatured: true,
    items: [
      { landmarkId: landmarks.find(l => l.name === 'Valley of the Kings')._id, visitOrder: 1, durationMinutes: 240, estimatedPrice: landmarks.find(l => l.name === 'Valley of the Kings').ticketPrice },
      { landmarkId: landmarks.find(l => l.name === 'Abu Simbel temple')._id, visitOrder: 2, durationMinutes: 120, estimatedPrice: landmarks.find(l => l.name === 'Abu Simbel temple').ticketPrice }
    ]
  };

  const alexandriaCoast = {
    createdBy: admin._id,
    createdByRole: 'Admin',
    title: 'Alexandria Coastal Heritage',
    description: 'Discover the Greco-Roman history and the Mediterranean breeze of Alexandria.',
    translations: [
      { languageCode: 'AR', localizedTitle: 'تراث الإسكندرية الساحلي', localizedDescription: 'اكتشف التاريخ اليوناني الروماني ونسيم البحر الأبيض المتوسط في الإسكندرية.' },
      { languageCode: 'FR', localizedTitle: 'Patrimoine côtier d\'Alexandrie', localizedDescription: 'Découvrez l\'histoire gréco-romaine et la brise méditerranéenne d\'Alexandrie.' }
    ],
    tags: ['history', 'culture'],
    coverImageUrl: landmarks.find(l => l.name === 'Bibliotheca Alexandrina').heroImageUrl,
    status: 'Confirmed',
    isPublic: true,
    isFeatured: true,
    items: [
      { landmarkId: landmarks.find(l => l.name === 'Bibliotheca Alexandrina')._id, visitOrder: 1, durationMinutes: 240, estimatedPrice: landmarks.find(l => l.name === 'Bibliotheca Alexandrina').ticketPrice }
    ]
  };

  const islamicCairo = {
    createdBy: admin._id,
    createdByRole: 'Admin',
    title: 'Islamic Cairo Walking Tour',
    description: 'A deep dive into the medieval Islamic heritage, visiting the Citadel and vibrant bazaars.',
    translations: [
      { languageCode: 'AR', localizedTitle: 'جولة مشي في القاهرة الإسلامية', localizedDescription: 'غوص عميق في التراث الإسلامي في العصور الوسطى، زيارة القلعة والبازارات النابضة بالحياة.' },
      { languageCode: 'FR', localizedTitle: 'Visite à pied du Caire islamique', localizedDescription: 'Une plongée profonde dans le patrimoine islamique médiéval, en visitant la Citadelle et les bazars animés.' }
    ],
    tags: ['islamic', 'culture', 'bazaar'],
    coverImageUrl: landmarks.find(l => l.name === 'Cairo Citadel (salah el din citadel)').heroImageUrl,
    status: 'Confirmed',
    isPublic: true,
    isFeatured: true,
    items: [
      { landmarkId: landmarks.find(l => l.name === 'Cairo Citadel (salah el din citadel)')._id, visitOrder: 1, durationMinutes: 180, estimatedPrice: landmarks.find(l => l.name === 'Cairo Citadel (salah el din citadel)').ticketPrice },
      { landmarkId: landmarks.find(l => l.name === 'Mosque of Muhammad Ali')._id, visitOrder: 2, durationMinutes: 60, estimatedPrice: landmarks.find(l => l.name === 'Mosque of Muhammad Ali').ticketPrice },
      { landmarkId: landmarks.find(l => l.name === 'Khan el-Khalili')._id, visitOrder: 3, durationMinutes: 180, estimatedPrice: landmarks.find(l => l.name === 'Khan el-Khalili').ticketPrice }
    ]
  };

  const sinaiRetreat = {
    createdBy: admin._id,
    createdByRole: 'Admin',
    title: 'Sinai Spiritual Retreat',
    description: 'Experience the profound spirituality and natural beauty of Mount Sinai and its historic monastery.',
    translations: [
      { languageCode: 'AR', localizedTitle: 'خلوة سيناء الروحية', localizedDescription: 'جرب الروحانية العميقة والجمال الطبيعي لجبل سيناء وديره التاريخي.' },
      { languageCode: 'FR', localizedTitle: 'Retraite spirituelle du Sinaï', localizedDescription: 'Découvrez la profonde spiritualité et la beauté naturelle du mont Sinaï et de son monastère historique.' }
    ],
    tags: ['mountain', 'nature', 'coptic'],
    coverImageUrl: landmarks.find(l => l.name === 'Mount Sinai').heroImageUrl,
    status: 'Confirmed',
    isPublic: true,
    isFeatured: true,
    items: [
      { landmarkId: landmarks.find(l => l.name === 'Mount Sinai')._id, visitOrder: 1, durationMinutes: 300, estimatedPrice: landmarks.find(l => l.name === 'Mount Sinai').ticketPrice },
      { landmarkId: landmarks.find(l => l.name === 'Saint Catherine\'s Monastery')._id, visitOrder: 2, durationMinutes: 120, estimatedPrice: landmarks.find(l => l.name === 'Saint Catherine\'s Monastery').ticketPrice }
    ]
  };

  const ancientSaqqara = {
    createdBy: admin._id,
    createdByRole: 'Admin',
    title: 'Deep History: Saqqara & Memphis',
    description: 'Travel back to the Old Kingdom to see the Step Pyramid and the ancient capital of Memphis.',
    translations: [
      { languageCode: 'AR', localizedTitle: 'تاريخ عميق: سقارة وممفيس', localizedDescription: 'سافر بالزمن إلى المملكة القديمة لرؤية الهرم المدرج وعاصمة ممفيس القديمة.' },
      { languageCode: 'FR', localizedTitle: 'Histoire profonde : Saqqarah et Memphis', localizedDescription: 'Voyagez dans le temps jusqu\'à l\'Ancien Empire pour voir la pyramide à degrés et l\'ancienne capitale de Memphis.' }
    ],
    tags: ['pharaonic', 'history', 'pyramid'],
    coverImageUrl: landmarks.find(l => l.name === 'Pyramid of Djoser').heroImageUrl,
    status: 'Confirmed',
    isPublic: true,
    isFeatured: true,
    items: [
      { landmarkId: landmarks.find(l => l.name === 'Pyramid of Djoser')._id, visitOrder: 1, durationMinutes: 120, estimatedPrice: landmarks.find(l => l.name === 'Pyramid of Djoser').ticketPrice },
      { landmarkId: landmarks.find(l => l.name === 'Memphis, Egypt')._id, visitOrder: 2, durationMinutes: 120, estimatedPrice: landmarks.find(l => l.name === 'Memphis, Egypt').ticketPrice }
    ]
  };

  itinerariesToCreate.push(classicalEgypt, southernWonders, alexandriaCoast, islamicCairo, sinaiRetreat, ancientSaqqara);

  // 2. Random Tourist Drafts
  for (let i = 0; i < 10; i++) {
    const randomTourist = faker.helpers.arrayElement(users.tourists);

    // Pick 1 to 4 random landmarks
    const numItems = faker.number.int({ min: 1, max: 4 });
    const selectedLandmarks = faker.helpers.arrayElements(landmarks, numItems);

    const items = selectedLandmarks.map((lm, index) => {
      // Future date
      const d = new Date();
      d.setDate(d.getDate() + faker.number.int({ min: 5, max: 60 }));

      return {
        landmarkId: lm._id,
        visitOrder: index + 1,
        date: d,
        time: faker.helpers.arrayElement(['08:00', '10:00', '13:00', '15:00']),
        durationMinutes: lm.defaultDurationMinutes || 120,
        estimatedPrice: lm.ticketPrice,
      };
    });

    itinerariesToCreate.push({
      createdBy: randomTourist._id,
      createdByRole: 'Tourist',
      title: `Trip to ${selectedLandmarks[0].name} and more`,
      description: faker.lorem.sentence(),
      tags: ['culture'],
      coverImageUrl: selectedLandmarks[0].heroImageUrl,
      status: faker.helpers.arrayElement(['Draft', 'Confirmed']),
      isPublic: false,
      isFeatured: false,
      items: items
    });
  }

  const itinerariesWithSlugs = itinerariesToCreate.map(itin => ({
    ...itin,
    slug: slugify(itin.title, { lower: true, strict: true }) + '-' + Math.random().toString(36).substring(2, 6)
  }));

  const insertedItineraries = await Itinerary.create(itinerariesWithSlugs);
  console.log(`✅ Seeded ${insertedItineraries.length} Itineraries`);

  return insertedItineraries;
};

module.exports = seedItineraries;
