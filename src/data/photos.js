import smartphones from '../assets/photos/smartphones.webp';
import laptops from '../assets/photos/laptops.webp';
import headphones from '../assets/photos/headphones.webp';
import smartwatches from '../assets/photos/smartwatches.webp';
import tablets from '../assets/photos/tablets.webp';
import accessories from '../assets/photos/accessories.webp';

/** Real photographs from Wikimedia Commons. Credits are shown on /info/credits and must stay with them. */
export const PHOTOS = { smartphones, laptops, headphones, smartwatches, tablets, accessories };

const BY = 'https://creativecommons.org/licenses/by/';
const SA = 'https://creativecommons.org/licenses/by-sa/4.0/';
const file = (name) => 'https://commons.wikimedia.org/wiki/File:' + name;
export const CREDITS = [
  ['Smartphones: iPhone 16 Pro Max', 'Padgriffin', 'CC BY 4.0', BY + '4.0/', file('IPhone_16_Pro_Max_Desert_Titanium_Rear.png')],
  ['Laptops: MacBook Air (2015)', 'Ryan Morse (morseinteractive.com)', 'CC BY 2.0', BY + '2.0/', file('MacBook_Air_(Early_2015).jpg')],
  ['Headphones: Sony WH-1000XM3', 'www.digitalpush.net', 'CC BY 4.0', BY + '4.0/', file('Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.4.jpg')],
  ['Smartwatches: Apple Watch Series 4', 'aconcagua', 'CC BY-SA 4.0', SA, file('Apple_Watch_Series_4_40mm_space_gray_Aluminum.jpg')],
  ['Tablets: iPad Pro (2020)', 'Glide08', 'CC BY-SA 4.0', SA, file('13_inch_iPad_Pro_2020_on_a_desk.jpg')],
  ['Accessories: Logitech MX Keys', 'TaurusEmerald', 'CC BY-SA 4.0', SA, file('Logitech_MX_Keys_YR0073_Wireless_Keyboard.jpg')],
];
