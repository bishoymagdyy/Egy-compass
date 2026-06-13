const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../modules/auth/auth.model');
const TouristProfile = require('../modules/tourist/tourist.model');
const TourGuideProfile = require('../modules/guide/guide.model');

const seedUsers = async () => {
  console.log('Seeding Users...');

  // Wipe existing
  await User.deleteMany({});
  await TouristProfile.deleteMany({});
  await TourGuideProfile.deleteMany({});

  const passwordHash = await bcrypt.hash('Password!123', 10);

  // 1. Create Admins
  const adminDocs = await User.insertMany([
    {
      firstName: 'System',
      lastName: 'Admin',
      email: 'admin@egcompass.com',
      passwordHash,
      role: 'Admin',
      languagePref: 'EN',
      emailVerified: true,
      profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_admin_system.png',  // admin_system
    },
    {
      firstName: 'Quality',
      lastName: 'Assurance',
      email: 'qa@egcompass.com',
      passwordHash,
      role: 'Admin',
      languagePref: 'EN',
      emailVerified: true,
      profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_admin_qa.png',  // admin_qa
    }
  ]);

  // 2. Create Tour Guides (User + Profile details mapped)
  const guidesData = [
    {
      user: {
        firstName: 'Nourhan',
        lastName: 'Magdy',
        email: 'guide@egcompass.com',
        passwordHash,
        role: 'Guide',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_guide_nourhan.png',  // guide_nourhan
        phoneNumber: '+201012345678'
      },
      profile: {
        licenseInfo: 'LIC-EG88921',
        licenseStatus: 'Approved',
        languagesSpoken: ['English', 'Arabic', 'French'],
        hourlyRate: 400,
        availableCities: ['Cairo', 'Luxor'],
        bio: 'Experienced Egyptologist guide with 10+ years showing travelers the wonders of Giza and Luxor. Passionate about ancient history and local culture.',
        translations: [
          {
            languageCode: 'AR',
            localizedBio: 'أنا مرشد سياحي معتمد ولدي شغف عميق بتاريخ مصر وثقافتها. أقدم جولات لا تُنسى عبر المعالم الأثرية.'
          },
          {
            languageCode: 'FR',
            localizedBio: 'Je suis un guide touristique certifié avec une passion profonde pour l\'histoire de l\'Égypte. J\'offre des visites inoubliables.'
          }
        ],
        isAvailable: true,
        totalEarnings: 8500
      }
    },
    {
      user: {
        firstName: 'Omar',
        lastName: 'Youssef',
        email: 'mahmoud.tawfik@egcompass.com',
        passwordHash,
        role: 'Guide',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_guide_omar.png',  // guide_omar
        phoneNumber: '+201287654321'
      },
      profile: {
        licenseInfo: 'LIC-EG41209',
        licenseStatus: 'Approved',
        languagesSpoken: ['English', 'Arabic', 'German'],
        hourlyRate: 350,
        availableCities: ['Aswan', 'Luxor'],
        bio: 'Aswan native guide specializing in Nubian history, Abu Simbel tours, and Nile cruises. Let me show you the beauty of Upper Egypt.',
        translations: [
          {
            languageCode: 'AR',
            localizedBio: 'متخصص في علم المصريات، أرافقكم في رحلة عبر الزمن لاكتشاف أسرار الفراعنة وحكاياتهم المشوقة.'
          },
          {
            languageCode: 'FR',
            localizedBio: 'Spécialiste en égyptologie, je vous accompagne dans un voyage dans le temps pour découvrir les secrets des pharaons.'
          }
        ],
        isAvailable: true,
        totalEarnings: 6200
      }
    },
    {
      user: {
        firstName: 'Heba',
        lastName: 'Ibrahim',
        email: 'farah.elsayed@egcompass.com',
        passwordHash,
        role: 'Guide',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_guide_heba.png',  // guide_heba
        phoneNumber: '+201144332211'
      },
      profile: {
        licenseInfo: 'LIC-EG19875',
        licenseStatus: 'Approved',
        languagesSpoken: ['English', 'Arabic', 'Italian'],
        hourlyRate: 450,
        availableCities: ['Cairo', 'Alexandria'],
        bio: 'Specialized in Islamic Cairo and Coptic heritage, as well as the Greco-Roman history of Alexandria. Certified guide and history enthusiast.',
        translations: [
          {
            languageCode: 'AR',
            localizedBio: 'بخبرة تزيد عن 10 سنوات، أضمن لكم تجربة سياحية غنية وآمنة، مع التركيز على التفاصيل التي تجعل كل جولة فريدة.'
          },
          {
            languageCode: 'FR',
            localizedBio: 'Avec plus de 10 ans d\'expérience, je vous garantis une expérience touristique riche et sûre.'
          }
        ],
        isAvailable: true,
        totalEarnings: 9800
      }
    },
    {
      user: {
        firstName: 'Khaled',
        lastName: 'Nabil',
        email: 'khaled.nassar@egcompass.com',
        passwordHash,
        role: 'Guide',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_guide_khaled.png',  // guide_khaled
        phoneNumber: '+201599887766'
      },
      profile: {
        licenseInfo: 'LIC-EG77213',
        licenseStatus: 'Approved',
        languagesSpoken: ['English', 'Arabic', 'Spanish'],
        hourlyRate: 300,
        availableCities: ['Cairo'],
        bio: 'Dedicated to providing authentic Egyptian experiences. Expert on Saqqara, Dahshur, and the Egyptian Museum in Tahrir.',
        translations: [
          {
            languageCode: 'AR',
            localizedBio: 'مرشد سياحي في القاهرة الكبرى، متخصص في الأهرامات والمتاحف التاريخية وجولات التسوق التقليدية.'
          },
          {
            languageCode: 'FR',
            localizedBio: 'Guide passionné basé au Caire, spécialisé dans les pyramides, les musées historiques et les souks.'
          }
        ],
        isAvailable: true,
        totalEarnings: 4100
      }
    },
    {
      user: {
        firstName: 'Sawsan',
        lastName: 'Badr',
        email: 'mariam.mansour@egcompass.com',
        passwordHash,
        role: 'Guide',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_guide_mariam.png',  // guide_mariam
        phoneNumber: '+201055667788'
      },
      profile: {
        licenseInfo: 'LIC-EG30981',
        licenseStatus: 'Approved',
        languagesSpoken: ['English', 'Arabic', 'French'],
        hourlyRate: 500,
        availableCities: ['Luxor', 'Aswan'],
        bio: 'Egyptology graduate offering private, in-depth historical tours of the Valley of the Kings and Karnak Temple. Multi-lingual storytelling.',
        translations: [
          {
            languageCode: 'AR',
            localizedBio: 'خريجة علم المصريات أقدم جولات تاريخية مفصلة وخاصة في وادي الملوك ومعبد الكرنك في الأقصر.'
          },
          {
            languageCode: 'FR',
            localizedBio: 'Diplômée en égyptologie, je propose des visites privées approfondies de la Vallée des Rois et du temple de Karnak.'
          }
        ],
        isAvailable: true,
        totalEarnings: 12500
      }
    },
    {
      user: {
        firstName: 'Tarek',
        lastName: 'Osman',
        email: 'tarek.osman@egcompass.com',
        passwordHash,
        role: 'Guide',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_guide_tarek.png',  // guide_tarek
        phoneNumber: '+201233445566'
      },
      profile: {
        licenseInfo: 'LIC-EG55410',
        licenseStatus: 'Approved',
        languagesSpoken: ['English', 'Arabic', 'German'],
        hourlyRate: 380,
        availableCities: ['Cairo', 'Alexandria'],
        bio: 'Passionate local guide focusing on street food, local markets, and hidden gems of Cairo and Alexandria, alongside the main historic landmarks.',
        translations: [
          {
            languageCode: 'AR',
            localizedBio: 'مرشد محلي شغوف يركز على المأكولات الشعبية، الأسواق المحلية، والكنوز الخفية في القاهرة والإسكندرية.'
          },
          {
            languageCode: 'FR',
            localizedBio: 'Guide local passionné axé sur la cuisine de rue, les marchés locaux et les joyaux cachés du Caire.'
          }
        ],
        isAvailable: true,
        totalEarnings: 5400
      }
    }
  ];

  const guideUsersToCreate = guidesData.map(g => g.user);
  const guideDocs = await User.insertMany(guideUsersToCreate);

  const slugify = require('slugify');
  const guideProfilesToCreate = guideDocs.map((user, idx) => {
    const name = `${user.firstName} ${user.lastName}`;
    return {
      userId: user._id,
      name: name,
      slug: slugify(name, { lower: true, strict: true }) + '-' + user._id.toString().slice(-4),
      ...guidesData[idx].profile
    };
  });
  const guideProfiles = await TourGuideProfile.insertMany(guideProfilesToCreate);

  // 3. Create Tourists (User + Profile details mapped)
  const touristsData = [
    {
      user: {
        firstName: 'Alex',
        lastName: 'Johnson',
        email: 'tourist@egcompass.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_alex.png',  // tourist_alex
        phoneNumber: '+15550199'
      },
      profile: {
        travelPreferences: ['History', 'Culture']
      }
    },
    {
      user: {
        firstName: 'David',
        lastName: 'Smith',
        email: 'john.doe@gmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_david.png',  // tourist_david
        phoneNumber: '+12025550143'
      },
      profile: {
        travelPreferences: ['Adventure', 'History']
      }
    },
    {
      user: {
        firstName: 'Sophie',
        lastName: 'Dubois',
        email: 'sarah.connor@yahoo.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_sophie.png',  // tourist_sophie
        phoneNumber: '+442079460958'
      },
      profile: {
        travelPreferences: ['Culture', 'Relaxation']
      }
    },
    {
      user: {
        firstName: 'Luc',
        lastName: 'Leroy',
        email: 'jean.dupont@orange.fr',
        passwordHash,
        role: 'Tourist',
        languagePref: 'FR',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_luc.png',  // tourist_luc
        phoneNumber: '+33142277889'
      },
      profile: {
        travelPreferences: ['Food', 'History']
      }
    },
    {
      user: {
        firstName: 'Ahmed',
        lastName: 'Kamal',
        email: 'ahmed.ali@gmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'AR',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_ahmed.png',  // tourist_ahmed
        phoneNumber: '+201011223344'
      },
      profile: {
        travelPreferences: ['Relaxation', 'Culture']
      }
    },
    {
      user: {
        firstName: 'Aiko',
        lastName: 'Sato',
        email: 'yuki.tanaka@gmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_aiko.png',  // tourist_aiko
        phoneNumber: '+81355550182'
      },
      profile: {
        travelPreferences: ['History', 'Food', 'Culture']
      }
    },
    {
      user: {
        firstName: 'Isabella',
        lastName: 'Rossi',
        email: 'maria.gomez@hotmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_isabella.png',  // tourist_isabella
        phoneNumber: '+34913728100'
      },
      profile: {
        travelPreferences: ['Culture', 'Adventure']
      }
    },
    {
      user: {
        firstName: 'Kareem',
        lastName: 'Adel',
        email: 'mostafa.soliman@gmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'AR',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_kareem.png',  // tourist_kareem
        phoneNumber: '+201199887766'
      },
      profile: {
        travelPreferences: ['Adventure', 'Relaxation']
      }
    },
    {
      user: {
        firstName: 'Chloe',
        lastName: 'Davis',
        email: 'emma.watson@gmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'EN',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_chloe.png',  // tourist_chloe
        phoneNumber: '+441632960083'
      },
      profile: {
        travelPreferences: ['History', 'Culture']
      }
    },
    {
      user: {
        firstName: 'Thomas',
        lastName: 'Martin',
        email: 'pierre.martin@gmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'FR',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_thomas.png',  // tourist_thomas
        phoneNumber: '+33153010526'
      },
      profile: {
        travelPreferences: ['Food', 'Adventure']
      }
    },
    {
      user: {
        firstName: 'Nadine',
        lastName: 'Fouad',
        email: 'shahd.tawfik@gmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'AR',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_nadine.png',  // tourist_nadine
        phoneNumber: '+201022334455'
      },
      profile: {
        travelPreferences: ['History', 'Culture', 'Relaxation']
      }
    },
    {
      user: {
        firstName: 'Laila',
        lastName: 'Hassan',
        email: 'rana.hassan@gmail.com',
        passwordHash,
        role: 'Tourist',
        languagePref: 'AR',
        emailVerified: true,
        profileImage: 'https://ik.imagekit.io/bujuqcete/seeds/seeds_tourist_laila.png',  // tourist_laila
        phoneNumber: '+201299887700'
      },
      profile: {
        travelPreferences: ['History', 'Culture']
      }
    }
  ];

  const touristUsersToCreate = touristsData.map(t => t.user);
  const touristDocs = await User.insertMany(touristUsersToCreate);

  // Create TouristProfiles
  const touristProfilesToCreate = touristDocs.map((user, idx) => ({
    userId: user._id,
    ...touristsData[idx].profile
  }));
  await TouristProfile.insertMany(touristProfilesToCreate);

  console.log(`✅ Seeded ${adminDocs.length} Admins, ${guideDocs.length} Guides, ${touristDocs.length} Tourists`);

  return {
    admins: adminDocs,
    guides: guideDocs,
    guideProfiles,
    tourists: touristDocs
  };
};

module.exports = seedUsers;
