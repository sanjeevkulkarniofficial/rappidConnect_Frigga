require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Item = require('./models/Item');
const Order = require('./models/Order');
const Review = require('./models/Review');

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const CITIES = {
  Bengaluru: ['Indiranagar', 'Koramangala', 'Whitefield', 'HSR Layout', 'MG Road', 'Jayanagar'],
  Mumbai: ['Bandra West', 'Powai', 'Andheri West', 'Lower Parel', 'Juhu'],
  Hyderabad: ['Gachibowli', 'Jubilee Hills', 'Madhapur', 'Banjara Hills'],
  Pune: ['Koregaon Park', 'Viman Nagar', 'Baner', 'Hinjewadi'],
};

const FIRST_NAMES = [
  'Aarav', 'Maya', 'Rohan', 'Zoya', 'Kabir', 'Ananya', 'Vikram', 'Diya',
  'Siddharth', 'Neha', 'Arjun', 'Priya', 'Ishaan', 'Tara', 'Karan', 'Meera',
];

const LAST_NAMES = [
  'Mehta', 'Nair', 'Kapoor', 'Khan', 'Sharma', 'Deshmukh', 'Shetty', 'Reddy',
  'Iyer', 'Verma', 'Joshi', 'Menon', 'Patel', 'Kulkarni',
];

const STREETS = [
  '100ft Road', 'Main Avenue', 'Metro Link Road', 'Park View Enclave',
  'Cyber Residency Lane', 'Lakefront Boulevard', 'Greenwood Street',
];

const CATEGORY_TEMPLATES = {
  Shopkeeper: {
    prefixes: ['Urban', 'Metro', 'Smart', 'Apex', 'Corner', 'Prime'],
    suffixes: ['Mart', 'Superstore', 'Kirana', 'Bazaar', 'Provisions'],
    delivery: true,
    pickup: true,
    hours: '07:00 AM - 11:00 PM',
    image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=900&q=80',
    items: [
      { name: 'Basmati Aged Rice', type: 'product', price: [420, 680], unit: '5 kg' },
      { name: 'Cold-Pressed Cooking Oil', type: 'product', price: [260, 390], unit: '1 Litre' },
      { name: 'Artisanal Sourdough Bread', type: 'product', price: [120, 190], unit: 'loaf' },
      { name: 'Newcomer Kitchen Starter Kit', type: 'product', price: [799, 1199], unit: 'box' },
      { name: 'Roasted Arabica Coffee', type: 'product', price: [299, 499], unit: '250g' },
    ],
  },
  'Daily Essentials': {
    prefixes: ['FreshPulse', 'QuickDrop', 'PureDay', 'Sunrise', 'SwiftNeed'],
    suffixes: ['Essentials', 'Daily', 'Express Mart', '24x7'],
    delivery: true,
    pickup: true,
    hours: '06:00 AM - 11:30 PM',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
    items: [
      { name: 'A2 Farm Fresh Milk', type: 'product', price: [75, 95], unit: '1 Litre' },
      { name: '20L RO Mineral Water Can', type: 'product', price: [60, 90], unit: '20L can' },
      { name: 'Free-Range Farm Eggs', type: 'product', price: [120, 160], unit: '12 pcs' },
      { name: 'Daily Fresh Veggie Basket', type: 'product', price: [199, 299], unit: '3 kg basket' },
      { name: 'Home Hygiene & Bath Combo', type: 'product', price: [499, 799], unit: 'kit' },
    ],
  },
  Salon: {
    prefixes: ['Aura', 'Luxe', 'Prism', 'Velvet', 'Cyber'],
    suffixes: ['Salon & Spa', 'Studio', 'Grooming Lounge', 'Hair Lab'],
    delivery: false,
    pickup: true,
    hours: '10:00 AM - 09:00 PM',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
    items: [
      { name: 'Precision Haircut & Wash', type: 'service', price: [499, 799], unit: 'per session' },
      { name: 'Beard Sculpt & Hot Towel', type: 'service', price: [299, 449], unit: 'per session' },
      { name: 'HydraGlow Express Facial', type: 'service', price: [999, 1499], unit: 'per session' },
      { name: 'Keratin Scalp Spa', type: 'service', price: [1499, 2299], unit: 'per session' },
    ],
  },
  Bank: {
    prefixes: ['Apex', 'Horizon', 'Unity', 'Vanguard'],
    suffixes: ['Metro Bank', 'Smart Branch', 'Financial Hub'],
    delivery: false,
    pickup: true,
    hours: '09:30 AM - 04:30 PM',
    image: 'https://images.unsplash.com/photo-1541354329998-f4d9a9f9297f?auto=format&fit=crop&w=900&q=80',
    items: [
      { name: 'Priority Newcomer Account Desk', type: 'service', price: [0, 0], unit: 'appointment' },
      { name: 'Multi-Currency Forex Card Setup', type: 'service', price: [200, 350], unit: 'appointment' },
      { name: 'Biometric Safe Locker Consultation', type: 'service', price: [400, 600], unit: 'booking fee' },
    ],
  },
  Cab: {
    prefixes: ['VoltCab', 'SkyRide', 'PulseEV', 'Glide'],
    suffixes: ['City Fleet', 'Express Cabs', 'Mobility'],
    delivery: false,
    pickup: false,
    hours: 'Open 24 Hours',
    image: 'https://images.unsplash.com/photo-1549317661-bd82c8ce0db2?auto=format&fit=crop&w=900&q=80',
    items: [
      { name: 'EV Prime Sedan City Ride', type: 'ride', price: [299, 449], unit: 'per ride' },
      { name: 'Airport Express Transfer', type: 'ride', price: [950, 1299], unit: 'flat trip' },
      { name: '8-Hour City Explorer SUV', type: 'ride', price: [2199, 2799], unit: 'per package' },
    ],
  },
  Auto: {
    prefixes: ['MetroGreen', 'QuickHop', 'Zippy', 'EcoWheel'],
    suffixes: ['Auto Collective', 'Auto Fleet', 'Feeder Rides'],
    delivery: false,
    pickup: false,
    hours: '05:30 AM - 11:30 PM',
    image: 'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=900&q=80',
    items: [
      { name: 'Quick Hop Auto (Up to 5 Km)', type: 'ride', price: [75, 120], unit: 'per ride' },
      { name: '2-Hour Errand Auto Charter', type: 'ride', price: [280, 380], unit: 'per 2 hours' },
    ],
  },
  Driver: {
    prefixes: ['ProDrive', 'TrustWheel', 'Elite', 'SafeRoute'],
    suffixes: ['Chauffeurs', 'Drivers Guild', 'On-Demand Drivers'],
    delivery: false,
    pickup: false,
    hours: 'Open 24 Hours',
    image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80',
    items: [
      { name: 'On-Demand City Driver (4 Hrs)', type: 'ride', price: [499, 699], unit: 'per 4 hours' },
      { name: 'Full-Day Personal Chauffeur', type: 'ride', price: [1099, 1399], unit: 'per day' },
      { name: 'Outstation Weekend Driver', type: 'ride', price: [1499, 1899], unit: 'per day' },
    ],
  },
  Hotel: {
    prefixes: ['Solstice', 'Orbit', 'Crest', 'Haven'],
    suffixes: ['Boutique Hotel', 'Co-Living Suites', 'Urban Stay'],
    delivery: false,
    pickup: true,
    hours: 'Open 24 Hours (Check-in Anytime)',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
    items: [
      { name: 'Deluxe Cyber Studio Room', type: 'service', price: [2999, 4199], unit: 'per night' },
      { name: '6-Hour Transit Lounge Room', type: 'service', price: [1199, 1699], unit: 'per 6 hours' },
      { name: 'Weekly Relocation Suite', type: 'service', price: [15999, 21000], unit: 'per week' },
    ],
  },
};

const REVIEW_COMMENTS = [
  'Super helpful when I first moved into the neighborhood!',
  'Fast dispatch and transparent pricing. Highly recommended.',
  'Clean, punctual, and courteous experience from start to finish.',
  'Great quality and easy pickup counter without waiting.',
  'Reliable service—saved me hours during relocation week.',
  'Smooth booking flow and responsive vendor updates.',
];

const seedRandomData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Order.deleteMany({}),
      Review.deleteMany({}),
      Item.deleteMany({}),
      Vendor.deleteMany({}),
      User.deleteMany({}),
    ]);

    console.log('Cleared existing collections.');

    // 1. Fixed Admin + Core Demo Customer & Vendor for predictable testing
    const admin = await User.create({
      name: 'Aria Vance',
      email: 'admin@quickconnect.io',
      password: 'Password123!',
      phone: '+91 98000 00001',
      role: 'admin',
      isActive: true,
    });

    const customers = [];
    const primaryCustomer = await User.create({
      name: 'Aarav Mehta',
      email: 'aarav@quickconnect.io',
      password: 'Password123!',
      phone: '+91 98450 11223',
      role: 'customer',
      addresses: [
        {
          label: 'Home Apartment',
          street: '402 Skyline Residency, 100ft Road, Indiranagar',
          city: 'Bengaluru',
          pincode: '560038',
        },
        {
          label: 'Work Hub',
          street: 'Tower B, Tech Park, Whitefield',
          city: 'Bengaluru',
          pincode: '560048',
        },
      ],
    });
    customers.push(primaryCustomer);

    // 5 additional randomized customers
    for (let i = 1; i <= 5; i++) {
      const fn = pick(FIRST_NAMES);
      const ln = pick(LAST_NAMES);
      const city = pick(Object.keys(CITIES));
      const area = pick(CITIES[city]);
      const cust = await User.create({
        name: `${fn} ${ln}`,
        email: `customer${i}.${fn.toLowerCase()}@quickconnect.io`,
        password: 'Password123!',
        phone: `+91 98${randInt(100, 999)} ${randInt(10000, 99999)}`,
        role: 'customer',
        isActive: i !== 5 ? true : Math.random() > 0.3,
        addresses: [
          {
            label: 'Home',
            street: `${randInt(10, 800)} ${pick(STREETS)}, ${area}`,
            city,
            pincode: `${randInt(400001, 560100)}`,
          },
        ],
      });
      customers.push(cust);
    }

    // 2. Generate 16 randomized Vendors across all 8 categories (2 per category)
    const vendors = [];
    const vendorItemsMap = {};
    let vendorCounter = 0;

    for (const category of Object.keys(CATEGORY_TEMPLATES)) {
      const tpl = CATEGORY_TEMPLATES[category];
      for (let copy = 0; copy < 2; copy++) {
        vendorCounter++;
        const city = pick(Object.keys(CITIES));
        const area = pick(CITIES[city]);
        const businessName =
          vendorCounter === 1
            ? 'NeoMart Superstore'
            : `${pick(tpl.prefixes)} ${pick(tpl.suffixes)} (${area})`;

        const email =
          vendorCounter === 1
            ? 'neomart@quickconnect.io'
            : `vendor${vendorCounter}@quickconnect.io`;

        const owner = await User.create({
          name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
          email,
          password: 'Password123!',
          phone: `+91 99${randInt(100, 999)} ${randInt(10000, 99999)}`,
          role: 'vendor',
          isActive: true,
        });

        const vendor = await Vendor.create({
          userId: owner._id,
          businessName,
          category,
          description: `${businessName} serving ${area}, ${city} with fast local onboarding and transparent rates.`,
          address: `${randInt(12, 450)} ${pick(STREETS)}, ${area}`,
          city,
          area,
          phone: owner.phone,
          operatingHours: tpl.hours,
          imageUrl: tpl.image,
          isVerified: Math.random() > 0.2,
          supportsDelivery: tpl.delivery,
          supportsPickup: tpl.pickup,
        });

        const createdItems = [];
        for (const itemTpl of tpl.items) {
          const item = await Item.create({
            vendorId: vendor._id,
            name: itemTpl.name,
            type: itemTpl.type,
            description: `Fresh & verified ${itemTpl.name.toLowerCase()} from ${businessName}.`,
            price: randInt(itemTpl.price[0], itemTpl.price[1]),
            quantity: randInt(5, 45),
            unit: itemTpl.unit,
            isAvailable: true,
          });
          createdItems.push(item);
        }

        vendors.push(vendor);
        vendorItemsMap[vendor._id.toString()] = createdItems;
      }
    }

    // 3. Generate 28 randomized Reviews
    let reviewCount = 0;
    for (const v of vendors) {
      const numReviews = randInt(1, 3);
      for (let r = 0; r < numReviews; r++) {
        await Review.create({
          customerId: pick(customers)._id,
          vendorId: v._id,
          rating: randInt(4, 5),
          comment: pick(REVIEW_COMMENTS),
        });
        reviewCount++;
      }
    }

    // 4. Generate 24 randomized Orders across all statuses & fulfillment methods
    const allStatuses = Order.STATUSES;
    let orderCount = 0;
    for (let o = 0; o < 24; o++) {
      const customer = o < 6 ? primaryCustomer : pick(customers);
      const vendor = pick(vendors);
      const catalog = vendorItemsMap[vendor._id.toString()];
      const chosenItem = pick(catalog);
      const qty = chosenItem.type === 'product' ? randInt(1, 4) : 1;

      let orderType = 'service_booking';
      let fulfillmentMethod = 'On-Site / Ride';
      if (chosenItem.type === 'product') {
        orderType = 'product_order';
        fulfillmentMethod = vendor.supportsDelivery && Math.random() > 0.4
          ? 'Home Delivery'
          : 'Pick up from Shop';
      } else if (chosenItem.type === 'ride') {
        orderType = 'ride_booking';
        fulfillmentMethod = 'On-Site / Ride';
      }

      const status = pick(allStatuses);
      const paymentStatus = status === 'Completed' || Math.random() > 0.4 ? 'Paid' : 'Pending';
      const areaList = CITIES[vendor.city] || ['Central'];

      await Order.create({
        customerId: customer._id,
        vendorId: vendor._id,
        items: [
          {
            itemId: chosenItem._id,
            name: chosenItem.name,
            quantity: qty,
            price: chosenItem.price,
          },
        ],
        totalAmount: chosenItem.price * qty,
        orderType,
        fulfillmentMethod,
        deliveryAddress:
          fulfillmentMethod === 'Home Delivery'
            ? `${randInt(101, 909)} ${pick(STREETS)}, ${vendor.area}, ${vendor.city}`
            : '',
        pickupLocation:
          orderType === 'ride_booking' ? `${pick(STREETS)}, ${vendor.area}` : '',
        dropLocation:
          orderType === 'ride_booking' ? `${pick(areaList)} Metro / Hub, ${vendor.city}` : '',
        scheduledTime:
          orderType !== 'product_order' ? `2026-12-${randInt(12, 20)} ${randInt(9, 20)}:00` : '',
        status,
        paymentStatus,
      });
      orderCount++;
    }

    console.log('Randomized test dataset generated successfully!');
    console.log('-------------------------------------------');
    console.log(`Admin:     ${admin.email} / Password123!`);
    console.log(`Customer:  ${primaryCustomer.email} / Password123! (+ ${customers.length - 1} random customers)`);
    console.log(`Vendor:    neomart@quickconnect.io / Password123! (+ ${vendors.length - 1} random vendors)`);
    console.log(`Vendors:   ${vendors.length}`);
    console.log(`Reviews:   ${reviewCount}`);
    console.log(`Orders:    ${orderCount}`);
    console.log('-------------------------------------------');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Random seeding error:', error);
    process.exit(1);
  }
};

seedRandomData();
