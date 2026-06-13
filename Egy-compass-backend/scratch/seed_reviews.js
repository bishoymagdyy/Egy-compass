const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const ReviewRating = require('../src/modules/review/review.model');

const TOURIST_ID = '69dd727f01abb4eeeba128d6';
const LANDMARK_ID = '69d3e8f2745097256742b81f';
const GUIDE_ID = '69dd728001abb4eeeba128f6';

async function seed() {
  try {
    const uri = process.env.MONGO_URI;
    console.log('Connecting to Atlas...');
    await mongoose.connect(uri);
    console.log('Connected!');

    const reviews = [
      {
        reviewerId: TOURIST_ID,
        targetId: LANDMARK_ID,
        targetType: 'Landmark',
        ratingScore: 5,
        comment: 'Absolutely breathtaking! The history here is palpable. A must-visit in Egypt.',
        isApproved: true,
        isFlagged: false
      },
      {
        reviewerId: '6967727f01abb4eeeba128d8', // Another random id for uniqueness if needed, but the model allows one per reviewer/target
        targetId: LANDMARK_ID,
        targetType: 'Landmark',
        ratingScore: 4,
        comment: 'Very beautiful architecture. Highly recommended for afternoon walks.',
        isApproved: true,
        isFlagged: false
      },
      {
        reviewerId: '6967727f01abb4eeeba128d9',
        targetId: LANDMARK_ID,
        targetType: 'Landmark',
        ratingScore: 2,
        comment: 'Too crowded, hard to enjoy the view. Needs better crowd control.',
        isApproved: false,
        isFlagged: true
      },
      {
        reviewerId: TOURIST_ID,
        targetId: GUIDE_ID,
        targetType: 'Guide',
        ratingScore: 5,
        comment: 'Our guide was incredibly knowledgeable! Best trip ever.',
        isApproved: true,
        isFlagged: false
      },
      {
        reviewerId: '6967727f01abb4eeeba128da',
        targetId: GUIDE_ID,
        targetType: 'Guide',
        ratingScore: 4,
        comment: 'Great explanations, just a bit fast on the tour.',
        isApproved: false,
        isFlagged: false
      }
    ];

    console.log('Cleaning old reviews...');
    await ReviewRating.deleteMany({});

    console.log('Seeding new reviews to Atlas...');
    await ReviewRating.insertMany(reviews);

    console.log('Seed Complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seed Error:', err.message);
    process.exit(1);
  }
}

seed();
