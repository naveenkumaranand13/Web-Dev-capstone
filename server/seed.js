require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Event = require('./models/Event');

const seedData = async () => {
  await connectDB();

  await User.deleteMany({});
  await Event.deleteMany({});
  await Event.collection.dropIndexes().catch(() => {});

  const organizer = await User.create({
    name: 'LiveNation India',
    email: 'organizer@showsphere.com',
    password: 'password123',
    role: 'organizer',
  });

  await User.create({
    name: 'Aarav Sharma',
    email: 'user@showsphere.com',
    password: 'password123',
    role: 'user',
  });

  const events = [
    {
      title: 'Interstellar: IMAX 70mm Special Screening',
      description:
        'Experience Christopher Nolan’s sci-fi masterpiece back on the giant IMAX screen with remastered surround sound.',
      category: 'Movies',
      city: 'Mumbai',
      venue: 'PVR ICON: Phoenix Palladium',
      date: new Date('2026-12-20'),
      time: '07:30 PM',
      duration: '2h 49m',
      language: 'English',
      posterUrl:
        'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80',
      organizer: organizer._id,
      tiers: [
        { name: 'VIP', price: 950, totalSeats: 20, availableSeats: 20 },
        { name: 'Gold', price: 550, totalSeats: 30, availableSeats: 30 },
        { name: 'Silver', price: 320, totalSeats: 40, availableSeats: 40 },
      ],
      averageRating: 4.9,
      reviewCount: 2,
    },
    {
      title: 'Arijit Singh: Soulful Symphony Tour',
      description:
        'An unforgettable evening of live orchestral Bollywood hits and acoustic classics under the stars.',
      category: 'Concerts',
      city: 'Delhi',
      venue: 'Jawaharlal Nehru Stadium',
      date: new Date('2026-12-24'),
      time: '06:30 PM',
      duration: '3h 15m',
      language: 'Hindi',
      posterUrl:
        'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80',
      organizer: organizer._id,
      tiers: [
        { name: 'VIP', price: 4500, totalSeats: 24, availableSeats: 24 },
        { name: 'Gold', price: 2200, totalSeats: 36, availableSeats: 36 },
        { name: 'Silver', price: 1100, totalSeats: 50, availableSeats: 50 },
      ],
      averageRating: 4.8,
      reviewCount: 1,
    },
    {
      title: 'Zakir Khan: Tathastu Live',
      description:
        'India’s favorite storyteller returns with brand new anecdotes, poetry, and non-stop laughter.',
      category: 'Comedy',
      city: 'Bengaluru',
      venue: 'Good Shepherd Auditorium',
      date: new Date('2026-12-27'),
      time: '08:00 PM',
      duration: '1h 45m',
      language: 'Hindi',
      posterUrl:
        'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=800&q=80',
      organizer: organizer._id,
      tiers: [
        { name: 'VIP', price: 1499, totalSeats: 18, availableSeats: 18 },
        { name: 'Gold', price: 999, totalSeats: 30, availableSeats: 30 },
        { name: 'Silver', price: 599, totalSeats: 40, availableSeats: 40 },
      ],
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'IPL Legends Exhibition T20 Match',
      description:
        'Watch iconic cricket stars clash in a high-octane floodlit exhibition match with live fan zones.',
      category: 'Sports',
      city: 'Mumbai',
      venue: 'Wankhede Stadium',
      date: new Date('2026-12-29'),
      time: '07:00 PM',
      duration: '4h 00m',
      language: 'English / Hindi',
      posterUrl:
        'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80',
      organizer: organizer._id,
      tiers: [
        { name: 'VIP', price: 3500, totalSeats: 20, availableSeats: 20 },
        { name: 'Gold', price: 1600, totalSeats: 35, availableSeats: 35 },
        { name: 'Silver', price: 750, totalSeats: 50, availableSeats: 50 },
      ],
      averageRating: 4.6,
      reviewCount: 0,
    },
    {
      title: 'Mughal-e-Azam: The Broadway Musical',
      description:
        'A grand theatrical production featuring live singing, Kathak choreography, and opulent sets.',
      category: 'Theatre',
      city: 'Delhi',
      venue: 'Siri Fort Auditorium',
      date: new Date('2027-01-05'),
      time: '06:00 PM',
      duration: '2h 30m',
      language: 'Hindi / Urdu',
      posterUrl:
        'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=800&q=80',
      organizer: organizer._id,
      tiers: [
        { name: 'VIP', price: 2500, totalSeats: 16, availableSeats: 16 },
        { name: 'Gold', price: 1400, totalSeats: 28, availableSeats: 28 },
        { name: 'Silver', price: 800, totalSeats: 36, availableSeats: 36 },
      ],
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'Full Stack AI & React Masterclass',
      description:
        'Hands-on weekend workshop building production MERN + AI applications with live architecture reviews.',
      category: 'Workshops',
      city: 'Bengaluru',
      venue: '91springboard Indiranagar',
      date: new Date('2027-01-10'),
      time: '10:30 AM',
      duration: '5h 00m',
      language: 'English',
      posterUrl:
        'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
      organizer: organizer._id,
      tiers: [
        { name: 'VIP', price: 1200, totalSeats: 15, availableSeats: 15 },
        { name: 'Gold', price: 799, totalSeats: 25, availableSeats: 25 },
        { name: 'Silver', price: 499, totalSeats: 30, availableSeats: 30 },
      ],
      averageRating: 4.5,
      reviewCount: 0,
    },
  ];

  await Event.insertMany(events);
  console.log('Database seeded with demo accounts and 6 events!');
  await mongoose.connection.close();
};

seedData().catch((err) => {
  console.error(err);
  process.exit(1);
});
