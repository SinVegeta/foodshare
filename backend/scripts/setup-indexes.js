const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { FOOD_CATEGORIES, PICKUP_REQUEST_STATUSES, NOTIFICATION_TYPES } = require('../config/constants');

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Setup all indexes
const setupIndexes = async () => {
  try {
    await connectDB();

    console.log('\n📊 Setting up database indexes...\n');

    // User indexes
    await mongoose.connection.collection('users').createIndex({ email: 1 }, { unique: true });
    await mongoose.connection.collection('users').createIndex({ role: 1 });
    console.log('✅ User indexes created');

    // Restaurant indexes
    await mongoose.connection.collection('restaurants').createIndex({ user: 1 }, { unique: true });
    await mongoose.connection.collection('restaurants').createIndex({ location: '2dsphere' });
    await mongoose.connection.collection('restaurants').createIndex({ 'stats.totalDonations': -1 });
    await mongoose.connection.collection('restaurants').createIndex({ isActive: 1 });
    console.log('✅ Restaurant indexes created');

    // NGO indexes
    await mongoose.connection.collection('ngos').createIndex({ user: 1 }, { unique: true });
    await mongoose.connection.collection('ngos').createIndex({ location: '2dsphere' });
    await mongoose.connection.collection('ngos').createIndex({ verificationStatus: 1 });
    await mongoose.connection.collection('ngos').createIndex({ isActive: 1 });
    console.log('✅ NGO indexes created');

    // FoodListing indexes
    await mongoose.connection.collection('foodlistings').createIndex({ restaurant: 1 });
    await mongoose.connection.collection('foodlistings').createIndex({ status: 1 });
    await mongoose.connection.collection('foodlistings').createIndex({ category: 1 });
    await mongoose.connection.collection('foodlistings').createIndex({ priority: 1 });
    await mongoose.connection.collection('foodlistings').createIndex({ expiryDate: 1 });
    await mongoose.connection.collection('foodlistings').createIndex({ createdAt: -1 });
    await mongoose.connection.collection('foodlistings').createIndex(
      { status: 1, expiryDate: 1 }
    );
    console.log('✅ FoodListing indexes created');

    // PickupRequest indexes
    await mongoose.connection.collection('pickuprequests').createIndex({ foodListing: 1 });
    await mongoose.connection.collection('pickuprequests').createIndex({ ngo: 1 });
    await mongoose.connection.collection('pickuprequests').createIndex({ status: 1 });
    await mongoose.connection.collection('pickuprequests').createIndex({ createdAt: -1 });
    await mongoose.connection.collection('pickuprequests').createIndex(
      { ngo: 1, status: 1 }
    );
    console.log('✅ PickupRequest indexes created');

    // Donation indexes
    await mongoose.connection.collection('donations').createIndex({ restaurant: 1 });
    await mongoose.connection.collection('donations').createIndex({ ngo: 1 });
    await mongoose.connection.collection('donations').createIndex({ completedAt: -1 });
    await mongoose.connection.collection('donations').createIndex(
      { restaurant: 1, completedAt: -1 }
    );
    await mongoose.connection.collection('donations').createIndex(
      { ngo: 1, completedAt: -1 }
    );
    console.log('✅ Donation indexes created');

    // Notification indexes
    await mongoose.connection.collection('notifications').createIndex({ user: 1, isRead: 1 });
    await mongoose.connection.collection('notifications').createIndex({ createdAt: -1 });
    await mongoose.connection.collection('notifications').createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 }
    );
    console.log('✅ Notification indexes created');

    console.log('\n✨ All indexes created successfully!\n');
    
    // Show index info
    const collections = ['users', 'restaurants', 'ngos', 'foodlistings', 'pickuprequests', 'donations', 'notifications'];
    
    for (const collectionName of collections) {
      const indexes = await mongoose.connection.collection(collectionName).indexes();
      console.log(`\n${collectionName} indexes:`);
      indexes.forEach(index => {
        console.log(`  - ${JSON.stringify(index.key)}`);
      });
    }

    process.exit(0);
  } catch (error) {
    console.error(`❌ Error setting up indexes: ${error.message}`);
    process.exit(1);
  }
};

// Run the script
setupIndexes();
