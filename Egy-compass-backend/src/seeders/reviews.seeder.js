const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const ReviewRating = require('../modules/review/review.model');
const Landmark = require('../modules/landmark/landmark.model');
const TourGuideProfile = require('../modules/guide/guide.model');

const seedReviews = async (users, landmarks, guideProfiles) => {
  console.log('Seeding Reviews...');

  await ReviewRating.deleteMany({});

  const reviewsToCreate = [];
  const landmarkRatings = {}; // landmarkId -> { sum: 0, count: 0 }
  const guideRatings = {}; // guideId -> { sum: 0, count: 0 }

  // 1. Reviews for Landmarks
  for (const landmark of landmarks) {
    landmarkRatings[landmark._id] = { sum: 0, count: 0 };
    
    // Each landmark gets 3-8 random reviews
    const numReviews = faker.number.int({ min: 3, max: 8 });
    const reviewers = faker.helpers.arrayElements(users.tourists, numReviews);

    for (const tourist of reviewers) {
      const rating = faker.number.int({ min: 3, max: 5 }); // Mostly positive
      landmarkRatings[landmark._id].sum += rating;
      landmarkRatings[landmark._id].count += 1;

      reviewsToCreate.push({
        reviewerId: tourist._id,
        targetId: landmark._id,
        targetType: 'Landmark',
        ratingScore: rating,
        comment: faker.helpers.arrayElement([
          'Absolutely breathtaking experience.',
          'Very crowded, but definitely worth a visit.',
          'Amazing historical site, highly recommend.',
          'Great place to learn about ancient Egypt.',
          faker.lorem.paragraph(1)
        ]),
        isApproved: true,
      });
    }
  }

  // 2. Reviews for Guides
  for (const guide of guideProfiles) {
    guideRatings[guide._id] = { sum: 0, count: 0 };
    
    // Each guide gets 2-5 reviews
    const numReviews = faker.number.int({ min: 2, max: 5 });
    const reviewers = faker.helpers.arrayElements(users.tourists, numReviews);

    for (const tourist of reviewers) {
      const rating = faker.number.int({ min: 4, max: 5 }); // Very positive for guides
      guideRatings[guide._id].sum += rating;
      guideRatings[guide._id].count += 1;

      reviewsToCreate.push({
        reviewerId: tourist._id,
        targetId: guide._id,
        targetType: 'Guide',
        ratingScore: rating,
        comment: faker.helpers.arrayElement([
          'The best guide we had in Egypt!',
          'Very knowledgeable and friendly.',
          'Made the history come alive. Highly recommend.',
          faker.lorem.paragraph(1)
        ]),
        isApproved: true,
      });
    }
  }

  const insertedReviews = await ReviewRating.insertMany(reviewsToCreate);

  // Update average ratings on the models
  for (const [landmarkId, data] of Object.entries(landmarkRatings)) {
    if (data.count > 0) {
      const avg = data.sum / data.count;
      await Landmark.findByIdAndUpdate(landmarkId, {
        averageRating: avg,
        reviewCount: data.count
      });
    }
  }

  for (const [guideId, data] of Object.entries(guideRatings)) {
    if (data.count > 0) {
      const avg = data.sum / data.count;
      await TourGuideProfile.findByIdAndUpdate(guideId, {
        rating: avg,
        reviewCount: data.count
      });
    }
  }

  console.log(`✅ Seeded ${insertedReviews.length} Reviews (and updated averages)`);
  
  return insertedReviews;
};

module.exports = seedReviews;
