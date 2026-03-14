const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const NGO = require('../models/NGO');
const FoodListing = require('../models/FoodListing');

// Load environment variables
dotenv.config();

// Sample data
const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await NGO.deleteMany({});
    console.log('Cleared existing data');

    // Create Restaurant User
    const restaurantUser = await User.create({
      name: 'Pizza Palace',
      email: 'pizza@example.com',
      password: 'Password123!',
      role: 'restaurant',
      phone: '9234567890',
    });

    // Create Restaurant Profile
    const restaurantProfile = await Restaurant.create({
      userId: restaurantUser._id,
      businessName: 'Pizza Palace Downtown',
      businessLicense: 'REST-LIC-2024-001',
      cuisineType: ['Italian', 'American'],
      address: {
        street: '123 Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400001',
        country: 'India'
      },
      location: {
        type: 'Point',
        coordinates: [72.8777, 19.0760], // Mumbai coordinates
      },
      contactPerson: {
        name: 'John Manager',
        phone: '9234567890',
        designation: 'Manager'
      },
      operatingHours: {
        monday: { open: '11:00', close: '23:00', closed: false },
        tuesday: { open: '11:00', close: '23:00', closed: false },
        wednesday: { open: '11:00', close: '23:00', closed: false },
        thursday: { open: '11:00', close: '23:00', closed: false },
        friday: { open: '11:00', close: '01:00', closed: false },
        saturday: { open: '11:00', close: '01:00', closed: false },
        sunday: { open: '11:00', close: '23:00', closed: false }
      },
      donationPreferences: {
        autoAcceptNGO: false,
        maxDistance: 10,
        preferredNGOs: []
      }
    });

    console.log('✅ Restaurant created');

    // Create NGO User
    const ngoUser = await User.create({
      name: 'Food For All',
      email: 'ngo@example.com',
      password: 'Password123!',
      role: 'ngo',
      phone: '8987654321',
    });

    // Create NGO Profile
    const ngoProfile = await NGO.create({
      userId: ngoUser._id,
      organizationName: 'Food For All Foundation',
      registrationNumber: 'NGO-MH-2020-001',
      registrationType: 'Trust',
      establishedYear: 2020,
      address: {
        street: '456 Elm Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400002',
        country: 'India'
      },
      location: {
        type: 'Point',
        coordinates: [72.8879, 19.0860],
      },
      contactPerson: {
        name: 'Jane Coordinator',
        phone: '8987654321',
        email: 'ngo@example.com',
        designation: 'Coordinator'
      },
      coverageArea: {
        radius: 15,
        regions: ['South Mumbai', 'Central Mumbai']
      },
      capacity: {
        vehicles: 2,
        volunteers: 10,
        storageCapacity: 200
      },
      verificationStatus: 'verified',
      verifiedAt: new Date()
    });

    console.log('✅ NGO created');

    // Create dummy food listings so NGO can immediately view nearby donations
    const now = Date.now();
    const dummyListings = [
      {
        restaurant: restaurantProfile._id,
        restaurantName: restaurantProfile.businessName,
        foodName: 'Veg Biryani',
        category: 'Cooked Meals',
        quantity: { value: 20, unit: 'plates' },
        description: 'Freshly cooked biryani from lunch service',
        preparedAt: new Date(now - 60 * 60 * 1000),
        expiresAt: new Date(now + 3 * 60 * 60 * 1000),
        pickupWindow: {
          start: new Date(now),
          end: new Date(now + 2.5 * 60 * 60 * 1000)
        },
        location: restaurantProfile.location,
        address: `${restaurantProfile.address.street}, ${restaurantProfile.address.city}`,
        estimatedServings: 20
      },
      {
        restaurant: restaurantProfile._id,
        restaurantName: restaurantProfile.businessName,
        foodName: 'Mixed Bread Pack',
        category: 'Bakery',
        quantity: { value: 35, unit: 'pieces' },
        description: 'Assorted bread and buns in good condition',
        preparedAt: new Date(now - 2 * 60 * 60 * 1000),
        expiresAt: new Date(now + 6 * 60 * 60 * 1000),
        pickupWindow: {
          start: new Date(now),
          end: new Date(now + 5.5 * 60 * 60 * 1000)
        },
        location: restaurantProfile.location,
        address: `${restaurantProfile.address.street}, ${restaurantProfile.address.city}`,
        estimatedServings: 15
      },
      {
        restaurant: restaurantProfile._id,
        restaurantName: restaurantProfile.businessName,
        foodName: 'Seasonal Fruit Bowl',
        category: 'Fruits & Vegetables',
        quantity: { value: 12, unit: 'kg' },
        description: 'Cut fruits packed in reusable containers',
        preparedAt: new Date(now - 30 * 60 * 1000),
        expiresAt: new Date(now + 4 * 60 * 60 * 1000),
        pickupWindow: {
          start: new Date(now),
          end: new Date(now + 3.5 * 60 * 60 * 1000)
        },
        location: restaurantProfile.location,
        address: `${restaurantProfile.address.street}, ${restaurantProfile.address.city}`,
        estimatedServings: 25
      }
    ];

    await FoodListing.insertMany(dummyListings);
    console.log('✅ Dummy food listings created (3)');

    // Create Admin User
    await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Password123!',
      role: 'admin',
      phone: '7122334455',
    });

    console.log('✅ Admin created');

    // Create Public User
    await User.create({
      name: 'John Public',
      email: 'public@example.com',
      password: 'Password123!',
      role: 'public',
      phone: '6555666777',
    });

    console.log('✅ Public user created');

    console.log('\n🌟 Sample data seeded successfully!\n');
    console.log('Login credentials:');
    console.log('------------------');
    console.log('Restaurant: pizza@example.com / Password123!');
    console.log('NGO: ngo@example.com / Password123!');
    console.log('Admin: admin@example.com / Password123!');
    console.log('Public: public@example.com / Password123!');

    process.exit(0);
  } catch (error) {
    console.error(`❌ Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

// Run the script
seedData();
