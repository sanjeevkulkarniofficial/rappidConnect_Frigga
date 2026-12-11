require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Item = require('./models/Item');
const Order = require('./models/Order');
const Review = require('./models/Review');

const seedData = async () => {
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

    // 1. Admin Account
    const admin = await User.create({
      name: 'Aria Vance',
      email: 'admin@quickconnect.io',
      password: 'Password123!',
      phone: '+91 98000 00001',
      role: 'admin',
      isActive: true,
    });

    // 2. Customer Accounts
    const customer1 = await User.create({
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
          label: 'Tech Park Desk',
          street: 'Tower B, Bagmane Constellation, Whitefield',
          city: 'Bengaluru',
          pincode: '560048',
        },
      ],
    });

    const customer2 = await User.create({
      name: 'Maya Nair',
      email: 'maya@quickconnect.io',
      password: 'Password123!',
      phone: '+91 98201 44556',
      role: 'customer',
      addresses: [
        {
          label: 'Bandra Flat',
          street: '14 Sea Breeze Apt, Pali Hill, Bandra West',
          city: 'Mumbai',
          pincode: '400050',
        },
      ],
    });

    // 3. Vendors (10 vendors covering all 8 categories)
    const vendorSpecs = [
      {
        user: {
          name: 'Rohan Kapoor',
          email: 'neomart@quickconnect.io',
          password: 'Password123!',
          phone: '+91 98451 10001',
        },
        vendor: {
          businessName: 'NeoMart Superstore',
          category: 'Shopkeeper',
          description: '24/7 neighborhood supermarket stocked with groceries, imported snacks, beverages, and home supplies.',
          address: '12th Main Road, HAL 2nd Stage, Indiranagar',
          city: 'Bengaluru',
          area: 'Indiranagar',
          phone: '+91 98451 10001',
          operatingHours: '07:00 AM - 11:30 PM',
          imageUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: true,
          supportsPickup: true,
        },
        items: [
          {
            name: 'Artisanal Sourdough Loaf',
            type: 'product',
            description: 'Freshly baked crusty sourdough bread, zero preservatives.',
            price: 160,
            quantity: 25,
            unit: 'loaf',
            isAvailable: true,
          },
          {
            name: 'Cold Brew Arabica Pack (6 Bottles)',
            type: 'product',
            description: 'Chikmagalur estate cold brew coffee, unsweetened.',
            price: 480,
            quantity: 18,
            unit: 'pack',
            isAvailable: true,
          },
          {
            name: 'Basmati Aged Reserve Rice',
            type: 'product',
            description: 'Extra-long grain aged Himalayan basmati rice.',
            price: 620,
            quantity: 30,
            unit: '5 kg',
            isAvailable: true,
          },
          {
            name: 'Newcomer Kitchen Starter Box',
            type: 'product',
            description: 'Salt, spices, cooking oil, lentils, sugar, and tea curated for new city movers.',
            price: 999,
            quantity: 14,
            unit: 'box',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Zoya Khan',
          email: 'aura@quickconnect.io',
          password: 'Password123!',
          phone: '+91 98451 10002',
        },
        vendor: {
          businessName: 'Aura Cyber Salon & Grooming',
          category: 'Salon',
          description: 'Modern unisex hair studio, precision styling, keratin spa, and express grooming.',
          address: '80 Feet Road, 4th Block, Koramangala',
          city: 'Bengaluru',
          area: 'Koramangala',
          phone: '+91 98451 10002',
          operatingHours: '10:00 AM - 09:00 PM',
          imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: false,
          supportsPickup: true,
        },
        items: [
          {
            name: 'Signature Precision Haircut & Wash',
            type: 'service',
            description: 'Includes consultation, wash, scalp massage, and styling.',
            price: 599,
            quantity: 12,
            unit: 'per session',
            isAvailable: true,
          },
          {
            name: 'HydraGlow Express Facial',
            type: 'service',
            description: '45-minute deep pore cleanse and hydrating LED mask therapy.',
            price: 1299,
            quantity: 8,
            unit: 'per session',
            isAvailable: true,
          },
          {
            name: 'Beard Sculpt & Hot Towel Ritual',
            type: 'service',
            description: 'Precision trim, straight-razor line up, and sandalwood balm.',
            price: 349,
            quantity: 15,
            unit: 'per session',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Siddharth Rao',
          email: 'apexbank@quickconnect.io',
          password: 'Password123!',
          phone: '+91 80412 33400',
        },
        vendor: {
          businessName: 'Apex Metro Bank & Smart Branch',
          category: 'Bank',
          description: 'Fast-track branch banking for newcomers: instant KYC, zero-balance accounts, forex cards, and 24/7 smart lockers.',
          address: 'Prestige Meridian, MG Road',
          city: 'Bengaluru',
          area: 'MG Road',
          phone: '+91 80412 33400',
          operatingHours: '09:30 AM - 04:30 PM',
          imageUrl: 'https://images.unsplash.com/photo-1541354329998-f4d9a9f9297f?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: false,
          supportsPickup: true,
        },
        items: [
          {
            name: 'Priority Newcomer Account & Debit Card Desk',
            type: 'service',
            description: '30-minute reserved slot with relationship manager for address update & instant card issuance.',
            price: 0,
            quantity: 20,
            unit: 'appointment',
            isAvailable: true,
          },
          {
            name: 'Multi-Currency Travel Forex Card Setup',
            type: 'service',
            description: 'Zero-markup forex card activation and instant KYC check.',
            price: 250,
            quantity: 15,
            unit: 'appointment',
            isAvailable: true,
          },
          {
            name: 'Safe Deposit Locker Consultation',
            type: 'service',
            description: 'Inspect biometric vault sizes and complete locker allotment.',
            price: 500,
            quantity: 10,
            unit: 'booking fee',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Vikram Shetty',
          email: 'voltcab@quickconnect.io',
          password: 'Password123!',
          phone: '+91 99001 22334',
        },
        vendor: {
          businessName: 'VoltCab EV City Fleet',
          category: 'Cab',
          description: 'Silent electric sedans and SUVs with verified chauffeurs, live tracking, and fixed transparent fares.',
          address: 'ITPL Main Road, Whitefield',
          city: 'Bengaluru',
          area: 'Whitefield',
          phone: '+91 99001 22334',
          operatingHours: 'Open 24 Hours',
          imageUrl: 'https://images.unsplash.com/photo-1549317661-bd82c8ce0db2?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: false,
          supportsPickup: false,
        },
        items: [
          {
            name: 'VoltEV Prime Sedan (City Point-to-Point)',
            type: 'ride',
            description: 'AC electric sedan for smooth intra-city commutes up to 15 km.',
            price: 349,
            quantity: 20,
            unit: 'per ride',
            isAvailable: true,
          },
          {
            name: 'Kempegowda Airport Express Transfer',
            type: 'ride',
            description: 'Guaranteed on-time airport pickup/drop with luggage assistance.',
            price: 1099,
            quantity: 12,
            unit: 'flat trip',
            isAvailable: true,
          },
          {
            name: 'Full-Day City Explorer EV SUV (8 Hrs / 80 Km)',
            type: 'ride',
            description: 'Ideal for house-hunting and settling into a new city.',
            price: 2499,
            quantity: 6,
            unit: 'per package',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Mahesh Gowda',
          email: 'metroauto@quickconnect.io',
          password: 'Password123!',
          phone: '+91 97400 55667',
        },
        vendor: {
          businessName: 'MetroGreen Auto Collective',
          category: 'Auto',
          description: 'Meter-fair electric & CNG auto-rickshaws stationed near metro gates for rapid last-mile hops.',
          address: 'CMH Road, Near Metro Station, Indiranagar',
          city: 'Bengaluru',
          area: 'Indiranagar',
          phone: '+91 97400 55667',
          operatingHours: '05:30 AM - 11:30 PM',
          imageUrl: 'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: false,
          supportsPickup: false,
        },
        items: [
          {
            name: 'Quick Hop Auto Ride (Up to 5 Km)',
            type: 'ride',
            description: 'Zero surge pricing, instant dispatch from nearest stand.',
            price: 95,
            quantity: 30,
            unit: 'per ride',
            isAvailable: true,
          },
          {
            name: '2-Hour Errand & Market Auto Charter',
            type: 'ride',
            description: 'Wait-and-go auto service for grocery runs and bank visits.',
            price: 320,
            quantity: 10,
            unit: 'per 2 hours',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Imran Shaikh',
          email: 'prodrive@quickconnect.io',
          password: 'Password123!',
          phone: '+91 98210 77889',
        },
        vendor: {
          businessName: 'ProDrive Verified Chauffeurs',
          category: 'Driver',
          description: 'Background-verified, uniformed personal drivers on demand for your own automatic or manual car.',
          address: 'Linking Road, Bandra West',
          city: 'Mumbai',
          area: 'Bandra West',
          phone: '+91 98210 77889',
          operatingHours: 'Open 24 Hours',
          imageUrl: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: false,
          supportsPickup: false,
        },
        items: [
          {
            name: 'On-Demand City Driver (4 Hours)',
            type: 'ride',
            description: 'Experienced driver arrives at your doorstep for meetings or errands.',
            price: 599,
            quantity: 14,
            unit: 'per 4 hours',
            isAvailable: true,
          },
          {
            name: 'Full-Day Personal Chauffeur (10 Hours)',
            type: 'ride',
            description: 'Dedicated chauffeur for full-day Mumbai commute.',
            price: 1199,
            quantity: 10,
            unit: 'per day',
            isAvailable: true,
          },
          {
            name: 'Outstation Weekend Driver (Pune / Lonavala)',
            type: 'ride',
            description: 'Highway-certified driver for round-trip weekend drives.',
            price: 1650,
            quantity: 8,
            unit: 'per day',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Ananya Deshmukh',
          email: 'solstice@quickconnect.io',
          password: 'Password123!',
          phone: '+91 22490 88112',
        },
        vendor: {
          businessName: 'Solstice Boutique Hotel & Co-Living',
          category: 'Hotel',
          description: 'Tech-enabled boutique rooms, high-speed fiber Wi-Fi, and flexible stays for newcomers relocating to Mumbai.',
          address: 'Central Avenue, Hiranandani Gardens, Powai',
          city: 'Mumbai',
          area: 'Powai',
          phone: '+91 22490 88112',
          operatingHours: 'Open 24 Hours (Check-in Anytime)',
          imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: false,
          supportsPickup: true,
        },
        items: [
          {
            name: 'Deluxe Cyber Studio Room',
            type: 'service',
            description: 'Queen bed, ergonomic desk, 300 Mbps Wi-Fi, and complimentary breakfast.',
            price: 3499,
            quantity: 9,
            unit: 'per night',
            isAvailable: true,
          },
          {
            name: 'Executive Relocation Suite (Weekly)',
            type: 'service',
            description: 'Kitchenette suite with daily laundry and coworking lounge access.',
            price: 18500,
            quantity: 4,
            unit: 'per week',
            isAvailable: true,
          },
          {
            name: '6-Hour Day-Use Transit Lounge Room',
            type: 'service',
            description: 'Freshen up, shower, and work between flights or apartment viewings.',
            price: 1499,
            quantity: 6,
            unit: 'per 6 hours',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Kavitha Reddy',
          email: 'freshpulse@quickconnect.io',
          password: 'Password123!',
          phone: '+91 98802 33119',
        },
        vendor: {
          businessName: 'FreshPulse Daily Essentials',
          category: 'Daily Essentials',
          description: '15-minute doorstep delivery or express counter pickup for milk, water cans, fresh produce, and medicines.',
          address: '1st Cross, 6th Block, Koramangala',
          city: 'Bengaluru',
          area: 'Koramangala',
          phone: '+91 98802 33119',
          operatingHours: '06:00 AM - 11:00 PM',
          imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: true,
          supportsPickup: true,
        },
        items: [
          {
            name: 'A2 Farm Fresh Cow Milk',
            type: 'product',
            description: 'Pure glass-bottled farm milk delivered chilled every morning.',
            price: 85,
            quantity: 50,
            unit: '1 Litre',
            isAvailable: true,
          },
          {
            name: '20L RO Mineral Water Can (Refill)',
            type: 'product',
            description: 'Sealed UV-purified drinking water dispenser jar.',
            price: 75,
            quantity: 40,
            unit: '20L can',
            isAvailable: true,
          },
          {
            name: 'Organic Farm Eggs (12 Pack)',
            type: 'product',
            description: 'Free-range brown eggs, cleaned and packed.',
            price: 145,
            quantity: 35,
            unit: '12 pcs',
            isAvailable: true,
          },
          {
            name: 'Daily Fresh Greens & Veggie Basket',
            type: 'product',
            description: 'Tomatoes, onions, spinach, coriander, potatoes, and lemons (3 kg total).',
            price: 249,
            quantity: 22,
            unit: '3 kg basket',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Nikhil Joshi',
          email: 'bandrakirana@quickconnect.io',
          password: 'Password123!',
          phone: '+91 98204 66778',
        },
        vendor: {
          businessName: 'Bandra Corner Kirana & Pantry',
          category: 'Shopkeeper',
          description: 'Trusted local provision store with pantry staples, filter coffee, cold drinks, and quick delivery across Bandra.',
          address: 'Chapel Road, Bandra West',
          city: 'Mumbai',
          area: 'Bandra West',
          phone: '+91 98204 66778',
          operatingHours: '07:30 AM - 10:30 PM',
          imageUrl: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80',
          isVerified: true,
          supportsDelivery: true,
          supportsPickup: true,
        },
        items: [
          {
            name: 'Cold-Pressed Groundnut Cooking Oil',
            type: 'product',
            description: 'Traditional wood-pressed pure cooking oil.',
            price: 340,
            quantity: 20,
            unit: '1 Litre',
            isAvailable: true,
          },
          {
            name: 'Malabar Filter Coffee Roast',
            type: 'product',
            description: '80-20 coffee-chicory aromatic blend.',
            price: 280,
            quantity: 25,
            unit: '500g',
            isAvailable: true,
          },
        ],
      },
      {
        user: {
          name: 'Priya Menon',
          email: 'skylinedaily@quickconnect.io',
          password: 'Password123!',
          phone: '+91 98209 99881',
        },
        vendor: {
          businessName: 'Skyline Daily Needs & Pharmacy',
          category: 'Daily Essentials',
          description: 'Everyday toiletries, bottled water, OTC wellness essentials, and instant breakfast items.',
          address: 'Lake Boulevard, Powai',
          city: 'Mumbai',
          area: 'Powai',
          phone: '+91 98209 99881',
          operatingHours: '07:00 AM - 12:00 AM',
          imageUrl: 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?auto=format&fit=crop&w=900&q=80',
          isVerified: false,
          supportsDelivery: true,
          supportsPickup: true,
        },
        items: [
          {
            name: 'Newcomer Home Hygiene & Bath Kit',
            type: 'product',
            description: 'Body wash, shampoo, toothpaste, detergent pods, and handwash.',
            price: 699,
            quantity: 16,
            unit: 'kit',
            isAvailable: true,
          },
          {
            name: 'Electrolyte Hydration Pack (10 Sachets)',
            type: 'product',
            description: 'Citrus mineral hydration formula.',
            price: 195,
            quantity: 30,
            unit: 'box',
            isAvailable: true,
          },
        ],
      },
    ];

    const createdVendors = [];
    const itemsByVendorId = {};

    for (const spec of vendorSpecs) {
      const vendorUser = await User.create({
        ...spec.user,
        role: 'vendor',
        isActive: true,
      });

      const vendorDoc = await Vendor.create({
        ...spec.vendor,
        userId: vendorUser._id,
      });

      const createdItems = [];
      for (const itemSpec of spec.items) {
        const itemDoc = await Item.create({
          ...itemSpec,
          vendorId: vendorDoc._id,
        });
        createdItems.push(itemDoc);
      }

      createdVendors.push(vendorDoc);
      itemsByVendorId[vendorDoc._id.toString()] = createdItems;
    }

    // 4. Sample Reviews (auto-updates Vendor ratings via post-save hook)
    const reviewSpecs = [
      {
        customerId: customer1._id,
        vendorId: createdVendors[0]._id,
        rating: 5,
        comment: 'Lifesaver on my first day in Indiranagar! Starter kitchen box arrived in 20 minutes.',
      },
      {
        customerId: customer2._id,
        vendorId: createdVendors[0]._id,
        rating: 4,
        comment: 'Great fresh bread and clean pickup counter.',
      },
      {
        customerId: customer1._id,
        vendorId: createdVendors[1]._id,
        rating: 5,
        comment: 'Super futuristic vibe and zero wait time with the booked slot.',
      },
      {
        customerId: customer1._id,
        vendorId: createdVendors[2]._id,
        rating: 5,
        comment: 'Opened my local account in 25 minutes flat without standing in queues.',
      },
      {
        customerId: customer1._id,
        vendorId: createdVendors[3]._id,
        rating: 5,
        comment: 'Quiet EV cab, spotless interior, and polite driver.',
      },
      {
        customerId: customer1._id,
        vendorId: createdVendors[4]._id,
        rating: 4,
        comment: 'Fair price and super quick pickup near the metro gate.',
      },
      {
        customerId: customer2._id,
        vendorId: createdVendors[5]._id,
        rating: 5,
        comment: 'Very punctual personal driver for my Bandra-BKC commute.',
      },
      {
        customerId: customer2._id,
        vendorId: createdVendors[6]._id,
        rating: 5,
        comment: 'Fast Wi-Fi and cozy rooms while I searched for an apartment in Powai.',
      },
      {
        customerId: customer1._id,
        vendorId: createdVendors[7]._id,
        rating: 5,
        comment: '20L water can and A2 milk delivered before 7 AM!',
      },
      {
        customerId: customer2._id,
        vendorId: createdVendors[8]._id,
        rating: 4,
        comment: 'Authentic filter coffee and friendly neighborhood service.',
      },
    ];

    for (const r of reviewSpecs) {
      await Review.create(r);
    }

    // 5. Sample Orders across statuses
    const neoMart = createdVendors[0];
    const neoMartItems = itemsByVendorId[neoMart._id.toString()];

    const auraSalon = createdVendors[1];
    const auraItems = itemsByVendorId[auraSalon._id.toString()];

    const voltCab = createdVendors[3];
    const voltItems = itemsByVendorId[voltCab._id.toString()];

    const freshPulse = createdVendors[7];
    const freshItems = itemsByVendorId[freshPulse._id.toString()];

    const solsticeHotel = createdVendors[6];
    const solsticeItems = itemsByVendorId[solsticeHotel._id.toString()];

    await Order.create([
      {
        customerId: customer1._id,
        vendorId: neoMart._id,
        items: [
          {
            itemId: neoMartItems[0]._id,
            name: neoMartItems[0].name,
            quantity: 2,
            price: neoMartItems[0].price,
          },
          {
            itemId: neoMartItems[3]._id,
            name: neoMartItems[3].name,
            quantity: 1,
            price: neoMartItems[3].price,
          },
        ],
        totalAmount: neoMartItems[0].price * 2 + neoMartItems[3].price,
        orderType: 'product_order',
        fulfillmentMethod: 'Home Delivery',
        deliveryAddress: '402 Skyline Residency, 100ft Road, Indiranagar, Bengaluru - 560038',
        status: 'Out for Delivery',
        paymentStatus: 'Paid',
      },
      {
        customerId: customer1._id,
        vendorId: freshPulse._id,
        items: [
          {
            itemId: freshItems[0]._id,
            name: freshItems[0].name,
            quantity: 2,
            price: freshItems[0].price,
          },
          {
            itemId: freshItems[1]._id,
            name: freshItems[1].name,
            quantity: 1,
            price: freshItems[1].price,
          },
        ],
        totalAmount: freshItems[0].price * 2 + freshItems[1].price,
        orderType: 'product_order',
        fulfillmentMethod: 'Pick up from Shop',
        status: 'Ready for Pickup',
        paymentStatus: 'Pending',
      },
      {
        customerId: customer1._id,
        vendorId: voltCab._id,
        items: [
          {
            itemId: voltItems[1]._id,
            name: voltItems[1].name,
            quantity: 1,
            price: voltItems[1].price,
          },
        ],
        totalAmount: voltItems[1].price,
        orderType: 'ride_booking',
        fulfillmentMethod: 'On-Site / Ride',
        pickupLocation: '402 Skyline Residency, Indiranagar',
        dropLocation: 'Kempegowda International Airport Terminal 2',
        scheduledTime: '2026-12-12 06:30 AM',
        status: 'Confirmed',
        paymentStatus: 'Paid',
      },
      {
        customerId: customer1._id,
        vendorId: auraSalon._id,
        items: [
          {
            itemId: auraItems[0]._id,
            name: auraItems[0].name,
            quantity: 1,
            price: auraItems[0].price,
          },
        ],
        totalAmount: auraItems[0].price,
        orderType: 'service_booking',
        fulfillmentMethod: 'On-Site / Ride',
        scheduledTime: '2026-12-12 05:00 PM',
        status: 'Pending',
        paymentStatus: 'Pending',
      },
      {
        customerId: customer2._id,
        vendorId: solsticeHotel._id,
        items: [
          {
            itemId: solsticeItems[0]._id,
            name: solsticeItems[0].name,
            quantity: 2,
            price: solsticeItems[0].price,
          },
        ],
        totalAmount: solsticeItems[0].price * 2,
        orderType: 'service_booking',
        fulfillmentMethod: 'On-Site / Ride',
        scheduledTime: '2026-12-10 02:00 PM',
        status: 'Completed',
        paymentStatus: 'Paid',
      },
    ]);

    console.log('Seeded Quick Connect database successfully!');
    console.log('-------------------------------------------');
    console.log(`Admin:     ${admin.email} / Password123!`);
    console.log(`Customer1: ${customer1.email} / Password123!`);
    console.log(`Customer2: ${customer2.email} / Password123!`);
    console.log('Vendor:    neomart@quickconnect.io / Password123!');
    console.log('-------------------------------------------');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
