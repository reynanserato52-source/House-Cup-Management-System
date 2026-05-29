const mongoose = require('mongoose');
const dotenv = require('dotenv');
const House = require('./models/House');
const User = require('./models/User');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    // Clear existing data
    await House.deleteMany();
    await User.deleteMany();

    // Create houses
    const houses = await House.insertMany([
      {
        name: 'Azul',
        displayName: 'HOUSE AZUL',
        color: 'blue',
        colorCode: '#3B82F6',
        points: 0
      },
      {
        name: 'Vierrdy',
        displayName: 'HOUSE VIERRDY',
        color: 'green',
        colorCode: '#10B981',
        points: 0
      },
      {
        name: 'Gallio',
        displayName: 'HOUSE GALLIO',
        color: 'yellow',
        colorCode: '#F59E0B',
        points: 0
      },
      {
        name: 'Cahel',
        displayName: 'HOUSE CAHEL',
        color: 'orange',
        colorCode: '#F97316',
        points: 0
      },
      {
        name: 'Roxxo',
        displayName: 'HOUSE ROXXO',
        color: 'red',
        colorCode: '#EF4444',
        points: 0
      }
    ]);

    // Create admin user
    const adminUser = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      usn: '00000000000',
      email: 'admin@email.com',
      password: 'admin123',
      role: 'admin',
      house: null
    });

    console.log('Seed data created successfully!');;
    console.log('Houses created:', houses.length);

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedData();