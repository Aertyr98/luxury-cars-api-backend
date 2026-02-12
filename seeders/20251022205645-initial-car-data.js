'use strict';

const carsData = [
  {
    brand: 'BMW',
    title: 'BMW M4 Competition',
    text: 'The perfect balance of speed and style. BMW M4 Competition — 510 hp and a drive built to conquer both tracks and city streets.',
    image_url: '/images/bmw-m4-1.png',
    prices: JSON.stringify([1450, 1300, 1100]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'BMW',
    title: 'BMW M5',
    text: 'Business class with a racer’s soul. BMW M5: 600 hp, intelligent all-wheel drive, and comfort for the most demanding drivers.',
    image_url: '/images/bmw-m5-1.png',
    prices: JSON.stringify([1600, 1450, 1100]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Lamborghini',
    title: 'Lamborghini Huracan Spyder Green',
    text: 'The embodiment of speed and passion. Green Lamborghini Huracan Spyder — 640 hp of power and an open top for thrilling adventures.',
    image_url: '/images/lamborghini-huracan-1.png',
    prices: JSON.stringify([1600, 1450, 1100]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Ferrari',
    title: 'Ferrari F8 Spider',
    text: 'A dream on wheels. Ferrari F8 Spider: 720 hp, F1-inspired aerodynamics, and an open cabin for those who live life at full speed.',
    image_url: '/images/ferrari-f8-1.png',
    prices: JSON.stringify([3500, 3200, 2900]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Porsche',
    title: 'Porsche 911 Targa 4S Yellow',
    text: 'Elegant power in a vibrant color. Porsche 911 Targa 4S: all-wheel drive, 450 hp, and the unique Targa style.',
    image_url: '/images/porsche-911-1.png',
    prices: JSON.stringify([1800, 1650, 1450]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Mercedes',
    title: 'Mercedes SL 55 AMG',
    text: 'Classic sports chic. Mercedes SL 55 AMG: luxury, convertible design, and 469 hp for unforgettable drives.',
    image_url: '/images/mercedes-sl-1.png',
    prices: JSON.stringify([1700, 1550, 1350]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'BMW',
    title: 'BMW Z4',
    text: 'A compact convertible for stylish journeys. BMW Z4: the perfect combination of agility, power, and elegant design.',
    image_url: '/images/bmw-z4-1.png',
    prices: JSON.stringify([1200, 1100, 950]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Mercedes',
    title: 'Mercedes C180 Convertible',
    text: 'The ideal choice for a sunny day. Mercedes C180 Convertible: a cabriolet for effortless and comfortable driving.',
    image_url: '/images/mercedes-c180-1.png',
    prices: JSON.stringify([1000, 900, 800]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Chevrolet',
    title: 'Chevrolet Corvette Orange',
    text: 'Bright, powerful, unforgettable. Chevrolet Corvette in orange: 495 hp and a style that speaks for itself.',
    image_url: '/images/chevrolet-corvette-orange-1.png',
    prices: JSON.stringify([1400, 1250, 1100]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Audi',
    title: 'Audi R8 Blue',
    text: 'A supercar made for those in love with speed. Audi R8 Blue: all-wheel drive, 570 hp, and a stunning design.',
    image_url: '/images/audi-r8-1.png',
    prices: JSON.stringify([2000, 1850, 1600]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Chevrolet',
    title: 'Chevrolet Corvette White',
    text: 'Classic power in an elegant color. Chevrolet Corvette White: performance, dynamics, and style for true connoisseurs.',
    image_url: '/images/chevrolet-corvette-white-1.png',
    prices: JSON.stringify([1350, 1200, 1000]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    brand: 'Ford',
    title: 'Ford Mustang Convertible Black',
    text: 'A legend in an open-top format. Ford Mustang Convertible Black: 450 hp, iconic style, and freedom under the open sky.',
    image_url: '/images/ford-mustang-1.png',
    prices: JSON.stringify([1250, 1150, 1000]),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];


module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Cars', null, {});
    await queryInterface.bulkInsert('Cars', carsData, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Cars', null, {});
  }
};