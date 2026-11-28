import countries from 'world-countries';

const REGION_BY_CODE = new Map();
const COUNTRY_BY_CODE = new Map(countries.map((country) => [country.cca2, country]));

const MIDDLE_EAST = [
  'AE', 'SA', 'QA', 'KW', 'BH', 'OM', 'YE', 'JO', 'LB', 'SY', 'IQ', 'IR',
  'IL', 'PS', 'TR', 'CY', 'EG',
];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'LK', 'NP', 'BT', 'MV', 'AF'];
const CENTRAL_ASIA = ['KZ', 'UZ', 'KG', 'TJ', 'TM', 'AZ', 'AM', 'GE'];
const ASIA_PACIFIC = [
  'CN', 'JP', 'KR', 'KP', 'TW', 'MN', 'BN', 'KH', 'ID', 'LA', 'MY', 'MM',
  'PH', 'SG', 'TH', 'VN', 'TL', 'AU', 'NZ', 'FJ', 'PG', 'SB', 'VU', 'WS',
  'TO', 'KI', 'FM', 'MH', 'PW', 'NR', 'TV', 'NC', 'PF',
];
const EUROPE = [
  'AL', 'AD', 'AT', 'BY', 'BE', 'BA', 'BG', 'HR', 'CZ', 'DK', 'EE', 'FI',
  'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'XK', 'LV', 'LI', 'LT', 'LU',
  'MT', 'MD', 'MC', 'ME', 'NL', 'MK', 'NO', 'PL', 'PT', 'RO', 'RU', 'SM',
  'RS', 'SK', 'SI', 'ES', 'SE', 'CH', 'UA', 'GB', 'VA',
];
const LATIN_AMERICA = [
  'AR', 'BO', 'BR', 'CL', 'CO', 'CR', 'CU', 'DO', 'EC', 'SV', 'GT', 'HT',
  'HN', 'MX', 'NI', 'PA', 'PY', 'PE', 'PR', 'UY', 'VE', 'BZ', 'GY', 'SR',
  'JM', 'TT', 'BB', 'BS', 'GD', 'LC', 'VC', 'AG', 'DM', 'KN',
];

for (const code of MIDDLE_EAST) REGION_BY_CODE.set(code, 'Middle East');
for (const code of SOUTH_ASIA) REGION_BY_CODE.set(code, 'South Asia');
for (const code of CENTRAL_ASIA) REGION_BY_CODE.set(code, 'Central Asia');
for (const code of ASIA_PACIFIC) REGION_BY_CODE.set(code, 'Asia-Pacific');
for (const code of EUROPE) REGION_BY_CODE.set(code, 'Europe');
for (const code of LATIN_AMERICA) REGION_BY_CODE.set(code, 'Latin America');
REGION_BY_CODE.set('US', 'North America');
REGION_BY_CODE.set('CA', 'North America');
REGION_BY_CODE.set('GL', 'North America');

for (const country of countries) {
  if (!REGION_BY_CODE.has(country.cca2)) REGION_BY_CODE.set(country.cca2, 'Africa');
}

// Capital / political-centre anchors produce more useful country-level pins than
// a geographic centroid, especially for large countries.
const COUNTRY_ANCHORS = {
  US: [38.9072, -77.0369],
  CA: [45.4215, -75.6972],
  MX: [19.4326, -99.1332],
  BR: [-15.7939, -47.8828],
  AR: [-34.6037, -58.3816],
  CL: [-33.4489, -70.6693],
  CO: [4.711, -74.0721],
  VE: [10.4806, -66.9036],
  CU: [23.1136, -82.3666],
  GB: [51.5074, -0.1278],
  FR: [48.8566, 2.3522],
  DE: [52.52, 13.405],
  IT: [41.9028, 12.4964],
  ES: [40.4168, -3.7038],
  NL: [52.3676, 4.9041],
  BE: [50.8503, 4.3517],
  CH: [46.948, 7.4474],
  AT: [48.2082, 16.3738],
  PL: [52.2297, 21.0122],
  SE: [59.3293, 18.0686],
  NO: [59.9139, 10.7522],
  FI: [60.1699, 24.9384],
  DK: [55.6761, 12.5683],
  IE: [53.3498, -6.2603],
  RU: [55.7558, 37.6173],
  UA: [50.4501, 30.5234],
  BY: [53.9006, 27.559],
  TR: [39.9334, 32.8597],
  IL: [31.7683, 35.2137],
  PS: [31.9522, 35.2332],
  LB: [33.8938, 35.5018],
  SY: [33.5138, 36.2765],
  IQ: [33.3152, 44.3661],
  IR: [35.6892, 51.389],
  SA: [24.7136, 46.6753],
  AE: [24.4539, 54.3773],
  QA: [25.2854, 51.531],
  YE: [15.3694, 44.191],
  EG: [30.0444, 31.2357],
  LY: [32.8872, 13.1913],
  SD: [15.5007, 32.5599],
  SS: [4.8594, 31.5713],
  ET: [9.025, 38.7469],
  KE: [-1.2921, 36.8219],
  NG: [9.0765, 7.3986],
  ZA: [-25.7479, 28.2293],
  CD: [-4.4419, 15.2663],
  ML: [12.6392, -8.0029],
  BF: [12.3714, -1.5197],
  NE: [13.5116, 2.1254],
  TD: [12.1348, 15.0557],
  SN: [14.7167, -17.4677],
  MA: [34.0209, -6.8416],
  DZ: [36.7538, 3.0588],
  TN: [36.8065, 10.1815],
  CN: [39.9042, 116.4074],
  JP: [35.6762, 139.6503],
  KR: [37.5665, 126.978],
  KP: [39.0392, 125.7625],
  TW: [25.033, 121.5654],
  IN: [28.6139, 77.209],
  PK: [33.6844, 73.0479],
  BD: [23.8103, 90.4125],
  LK: [6.9271, 79.8612],
  NP: [27.7172, 85.324],
  AF: [34.5553, 69.2075],
  TH: [13.7563, 100.5018],
  VN: [21.0278, 105.8342],
  PH: [14.5995, 120.9842],
  ID: [-6.2088, 106.8456],
  MY: [3.139, 101.6869],
  SG: [1.3521, 103.8198],
  MM: [16.8409, 96.1735],
  KH: [11.5564, 104.9282],
  AU: [-35.2809, 149.13],
  NZ: [-41.2866, 174.7756],
  KZ: [51.1694, 71.4491],
  UZ: [41.2995, 69.2401],
  AZ: [40.4093, 49.8671],
  AM: [40.1792, 44.4991],
  GE: [41.7151, 44.8271],
  XK: [42.6629, 21.1655],
};

const CITY_DEFINITIONS = [
  ['Kyiv', 'UA', 50.4501, 30.5234], ['Kharkiv', 'UA', 49.9935, 36.2304],
  ['Odesa', 'UA', 46.4825, 30.7233], ['Donetsk', 'UA', 48.0159, 37.8028],
  ['Luhansk', 'UA', 48.574, 39.3078], ['Zaporizhzhia', 'UA', 47.8388, 35.1396],
  ['Kherson', 'UA', 46.6354, 32.6169], ['Mariupol', 'UA', 47.0951, 37.5413],
  ['Sevastopol', 'UA', 44.6166, 33.5254], ['Lviv', 'UA', 49.8397, 24.0297],
  ['Kursk', 'RU', 51.7304, 36.1926], ['Belgorod', 'RU', 50.5977, 36.5858],
  ['Moscow', 'RU', 55.7558, 37.6173], ['St. Petersburg', 'RU', 59.9311, 30.3609],
  ['Rostov-on-Don', 'RU', 47.2357, 39.7015], ['Grozny', 'RU', 43.3188, 45.6981],
  ['Minsk', 'BY', 53.9006, 27.559], ['Warsaw', 'PL', 52.2297, 21.0122],
  ['Vilnius', 'LT', 54.6872, 25.2797], ['Riga', 'LV', 56.9496, 24.1052],
  ['Tallinn', 'EE', 59.437, 24.7536], ['Chisinau', 'MD', 47.0105, 28.8638],
  ['Tbilisi', 'GE', 41.7151, 44.8271], ['Yerevan', 'AM', 40.1792, 44.4991],
  ['Baku', 'AZ', 40.4093, 49.8671], ['Ankara', 'TR', 39.9334, 32.8597],
  ['Istanbul', 'TR', 41.0082, 28.9784], ['Izmir', 'TR', 38.4237, 27.1428],
  ['Jerusalem', 'IL', 31.7683, 35.2137], ['Tel Aviv', 'IL', 32.0853, 34.7818],
  ['Haifa', 'IL', 32.794, 34.9896], ['Eilat', 'IL', 29.5577, 34.9519],
  ['Gaza City', 'PS', 31.5017, 34.4668], ['Gaza', 'PS', 31.5017, 34.4668],
  ['Rafah', 'PS', 31.2969, 34.2451], ['Khan Younis', 'PS', 31.3464, 34.3029],
  ['Jenin', 'PS', 32.4615, 35.3008], ['Ramallah', 'PS', 31.9038, 35.2034],
  ['Nablus', 'PS', 32.2211, 35.2544], ['Hebron', 'PS', 31.5326, 35.0998],
  ['Beirut', 'LB', 33.8938, 35.5018], ['Damascus', 'SY', 33.5138, 36.2765],
  ['Aleppo', 'SY', 36.2021, 37.1343], ['Homs', 'SY', 34.7324, 36.7137],
  ['Idlib', 'SY', 35.9306, 36.6339], ['Raqqa', 'SY', 35.9594, 38.9981],
  ['Baghdad', 'IQ', 33.3152, 44.3661], ['Mosul', 'IQ', 36.335, 43.1189],
  ['Erbil', 'IQ', 36.1911, 44.0092], ['Basra', 'IQ', 30.5085, 47.7804],
  ['Fallujah', 'IQ', 33.3506, 43.7823], ['Tehran', 'IR', 35.6892, 51.389],
  ['Isfahan', 'IR', 32.6546, 51.668], ['Tabriz', 'IR', 38.0962, 46.2738],
  ['Riyadh', 'SA', 24.7136, 46.6753], ['Jeddah', 'SA', 21.4858, 39.1925],
  ['Dubai', 'AE', 25.2048, 55.2708], ['Abu Dhabi', 'AE', 24.4539, 54.3773],
  ['Doha', 'QA', 25.2854, 51.531], ['Kuwait City', 'KW', 29.3759, 47.9774],
  ['Manama', 'BH', 26.2285, 50.586], ['Muscat', 'OM', 23.588, 58.3829],
  ['Sanaa', 'YE', 15.3694, 44.191], ['Aden', 'YE', 12.7855, 45.0187],
  ['Hodeidah', 'YE', 14.7978, 42.9545], ['Amman', 'JO', 31.9539, 35.9106],
  ['Cairo', 'EG', 30.0444, 31.2357],
  ['Sinai', 'EG', 29.5, 33.8], ['Tripoli', 'LY', 32.8872, 13.1913],
  ['Benghazi', 'LY', 32.1167, 20.0667], ['Misrata', 'LY', 32.3754, 15.0925],
  ['Khartoum', 'SD', 15.5007, 32.5599], ['Port Sudan', 'SD', 19.6158, 37.2164],
  ['Juba', 'SS', 4.8594, 31.5713], ['Addis Ababa', 'ET', 9.025, 38.7469],
  ['Mekelle', 'ET', 13.4967, 39.4753], ['Nairobi', 'KE', -1.2921, 36.8219],
  ['Mogadishu', 'SO', 2.0469, 45.3182], ['Lagos', 'NG', 6.5244, 3.3792],
  ['Abuja', 'NG', 9.0765, 7.3986], ['Kano', 'NG', 12.0022, 8.592],
  ['Accra', 'GH', 5.6037, -0.187], ['Abidjan', 'CI', 5.3599, -4.0083],
  ['Dakar', 'SN', 14.7167, -17.4677], ['Bamako', 'ML', 12.6392, -8.0029],
  ['Timbuktu', 'ML', 16.7735, -3.0074],
  ['Ouagadougou', 'BF', 12.3714, -1.5197], ['Niamey', 'NE', 13.5116, 2.1254],
  ['N\'Djamena', 'TD', 12.1348, 15.0557], ['Kinshasa', 'CD', -4.4419, 15.2663],
  ['Goma', 'CD', -1.6771, 29.228], ['Kigali', 'RW', -1.9441, 30.0619],
  ['Bujumbura', 'BI', -3.3822, 29.3644], ['Kampala', 'UG', 0.3476, 32.5825],
  ['Juba', 'SS', 4.8594, 31.5713], ['Darfur', 'SD', 13.5, 24.5],
  ['Algiers', 'DZ', 36.7538, 3.0588], ['Rabat', 'MA', 34.0209, -6.8416],
  ['Casablanca', 'MA', 33.5731, -7.5898], ['Tunis', 'TN', 36.8065, 10.1815],
  ['Johannesburg', 'ZA', -26.2041, 28.0473], ['Pretoria', 'ZA', -25.7479, 28.2293],
  ['Cape Town', 'ZA', -33.9249, 18.4241], ['Harare', 'ZW', -17.8252, 31.0335],
  ['Lusaka', 'ZM', -15.3875, 28.3228], ['Maputo', 'MZ', -25.9692, 32.5732],
  ['Luanda', 'AO', -8.839, 13.2894], ['Kabul', 'AF', 34.5553, 69.2075],
  ['Kandahar', 'AF', 31.6133, 65.7101], ['Helmand', 'AF', 31.3636, 64.7097],
  ['Islamabad', 'PK', 33.6844, 73.0479], ['Karachi', 'PK', 24.8607, 67.0011],
  ['Lahore', 'PK', 31.5204, 74.3587], ['Peshawar', 'PK', 34.0151, 71.5249],
  ['Quetta', 'PK', 30.1798, 66.975], ['Gwadar', 'PK', 25.1264, 62.3225],
  ['Srinagar', 'IN', 34.0837, 74.7973], ['New Delhi', 'IN', 28.6139, 77.209],
  ['Mumbai', 'IN', 19.076, 72.8777], ['Kolkata', 'IN', 22.5726, 88.3639],
  ['Dhaka', 'BD', 23.8103, 90.4125], ['Colombo', 'LK', 6.9271, 79.8612],
  ['Kathmandu', 'NP', 27.7172, 85.324], ['Beijing', 'CN', 39.9042, 116.4074],
  ['Shanghai', 'CN', 31.2304, 121.4737], ['Shenzhen', 'CN', 22.5431, 114.0579],
  ['Hong Kong', 'CN', 22.3193, 114.1694], ['Urumqi', 'CN', 43.8256, 87.6168],
  ['Taipei', 'TW', 25.033, 121.5654], ['Hsinchu', 'TW', 24.8138, 120.9675],
  ['Seoul', 'KR', 37.5665, 126.978], ['Pyongyang', 'KP', 39.0392, 125.7625],
  ['Tokyo', 'JP', 35.6762, 139.6503], ['Okinawa', 'JP', 26.3344, 127.8056],
  ['Manila', 'PH', 14.5995, 120.9842], ['Jakarta', 'ID', -6.2088, 106.8456],
  ['Singapore', 'SG', 1.3521, 103.8198], ['Kuala Lumpur', 'MY', 3.139, 101.6869],
  ['Bangkok', 'TH', 13.7563, 100.5018], ['Hanoi', 'VN', 21.0278, 105.8342],
  ['Yangon', 'MM', 16.8409, 96.1735], ['Naypyidaw', 'MM', 19.7633, 96.0785],
  ['Phnom Penh', 'KH', 11.5564, 104.9282], ['Canberra', 'AU', -35.2809, 149.13],
  ['Sydney', 'AU', -33.8688, 151.2093], ['Melbourne', 'AU', -37.8136, 144.9631],
  ['Auckland', 'NZ', -36.8509, 174.7645], ['Washington', 'US', 38.9072, -77.0369],
  ['Washington D.C.', 'US', 38.9072, -77.0369], ['New York', 'US', 40.7128, -74.006],
  ['Los Angeles', 'US', 34.0522, -118.2437], ['Chicago', 'US', 41.8781, -87.6298],
  ['Miami', 'US', 25.7617, -80.1918], ['Houston', 'US', 29.7604, -95.3698],
  ['Seattle', 'US', 47.6062, -122.3321], ['San Francisco', 'US', 37.7749, -122.4194],
  ['Ottawa', 'CA', 45.4215, -75.6972], ['Toronto', 'CA', 43.6532, -79.3832],
  ['Vancouver', 'CA', 49.2827, -123.1207], ['Montreal', 'CA', 45.5017, -73.5673],
  ['Mexico City', 'MX', 19.4326, -99.1332], ['Bogota', 'CO', 4.711, -74.0721],
  ['Caracas', 'VE', 10.4806, -66.9036], ['Quito', 'EC', -0.1807, -78.4678],
  ['Lima', 'PE', -12.0464, -77.0428], ['La Paz', 'BO', -16.4897, -68.1193],
  ['Buenos Aires', 'AR', -34.6037, -58.3816],
  ['Brasilia', 'BR', -15.7939, -47.8828], ['Sao Paulo', 'BR', -23.5505, -46.6333],
  ['Rio de Janeiro', 'BR', -22.9068, -43.1729], ['Montevideo', 'UY', -34.9011, -56.1645],
  ['Asuncion', 'PY', -25.2637, -57.5759], ['Havana', 'CU', 23.1136, -82.3666],
  ['Port-au-Prince', 'HT', 18.5944, -72.3074], ['Kingston', 'JM', 17.9712, -76.7936],
  ['Panama City', 'PA', 8.9824, -79.5199], ['San Jose', 'CR', 9.9281, -84.0907],
  ['Guatemala City', 'GT', 14.6349, -90.5069], ['San Salvador', 'SV', 13.6929, -89.2182],
  ['Tegucigalpa', 'HN', 14.0723, -87.1921], ['Managua', 'NI', 12.115, -86.2362],
  ['London', 'GB', 51.5074, -0.1278], ['Paris', 'FR', 48.8566, 2.3522],
  ['Berlin', 'DE', 52.52, 13.405], ['Brussels', 'BE', 50.8503, 4.3517],
  ['Amsterdam', 'NL', 52.3676, 4.9041], ['The Hague', 'NL', 52.0705, 4.3007],
  ['Madrid', 'ES', 40.4168, -3.7038], ['Barcelona', 'ES', 41.3874, 2.1686],
  ['Rome', 'IT', 41.9028, 12.4964], ['Milan', 'IT', 45.4642, 9.19],
  ['Vienna', 'AT', 48.2082, 16.3738], ['Geneva', 'CH', 46.2044, 6.1432],
  ['Zurich', 'CH', 47.3769, 8.5417], ['Prague', 'CZ', 50.0755, 14.4378],
  ['Budapest', 'HU', 47.4979, 19.0402], ['Bucharest', 'RO', 44.4268, 26.1025],
  ['Sofia', 'BG', 42.6977, 23.3219], ['Belgrade', 'RS', 44.7866, 20.4489],
  ['Pristina', 'XK', 42.6629, 21.1655], ['Sarajevo', 'BA', 43.8563, 18.4131],
  ['Zagreb', 'HR', 45.815, 15.9819], ['Skopje', 'MK', 41.9981, 21.4254],
  ['Tirana', 'AL', 41.3275, 19.8187], ['Athens', 'GR', 37.9838, 23.7275],
  ['Nicosia', 'CY', 35.1856, 33.3823], ['Lisbon', 'PT', 38.7223, -9.1393],
  ['Dublin', 'IE', 53.3498, -6.2603], ['Copenhagen', 'DK', 55.6761, 12.5683],
  ['Stockholm', 'SE', 59.3293, 18.0686], ['Oslo', 'NO', 59.9139, 10.7522],
  ['Helsinki', 'FI', 60.1699, 24.9384], ['Reykjavik', 'IS', 64.1466, -21.9426],
  ['Astana', 'KZ', 51.1694, 71.4491], ['Almaty', 'KZ', 43.222, 76.8512],
  ['Tashkent', 'UZ', 41.2995, 69.2401], ['Bishkek', 'KG', 42.8746, 74.5698],
  ['Dushanbe', 'TJ', 38.5598, 68.787], ['Ashgabat', 'TM', 37.9601, 58.3261],
  ['Nuuk', 'GL', 64.1835, -51.7216], ['Sana\'a', 'YE', 15.3694, 44.191],
  ['Port Sudan', 'SD', 19.6158, 37.2164], ['Odesa', 'UA', 46.4825, 30.7233],
  ['Bakhmut', 'UA', 48.5956, 37.9999], ['Avdiivka', 'UA', 48.1399, 37.7426],
  ['Kupiansk', 'UA', 49.7103, 37.6156], ['Kramatorsk', 'UA', 48.7389, 37.5848],
  ['Mykolaiv', 'UA', 46.975, 31.9946], ['Dnipro', 'UA', 48.4647, 35.0462],
  ['Transnistria', 'MD', 46.8, 29.6], ['Nagorno-Karabakh', 'AZ', 39.8, 46.75],
  ['Donbas', 'UA', 48.0, 37.8], ['Crimea', 'UA', 45.3, 34.4],
  ['Kashmir', 'IN', 34.0837, 74.7973], ['Balochistan', 'PK', 28.5, 65.5],
  ['Tibet', 'CN', 29.65, 91.1], ['Xinjiang', 'CN', 43.8256, 87.6168],
  ['South China Sea', 'CN', 12.0, 114.0], ['Taiwan Strait', 'TW', 24.5, 119.5],
  ['Red Sea', 'YE', 15.5, 41.5], ['Bab el-Mandeb', 'YE', 12.58, 43.33],
  ['Strait of Hormuz', 'IR', 26.6, 56.25], ['Sahel', 'ML', 15.0, 0.0],
  ['Lake Chad', 'TD', 13.0, 14.5], ['Tigray', 'ET', 13.6, 39.2],
  ['Amhara', 'ET', 11.5, 38.0], ['Darfur', 'SD', 13.5, 24.5],
  ['Kidal', 'ML', 18.4411, 1.4078], ['Mopti', 'ML', 14.4843, -4.1829],
  ['Sinai', 'EG', 29.5, 33.8], ['Golan Heights', 'IL', 33.0, 35.7],
];

const CITIES = [];
const seenCity = new Set();
for (const [name, countryCode, lat, lon] of CITY_DEFINITIONS) {
  const key = `${name.toLowerCase()}|${countryCode}`;
  if (seenCity.has(key)) continue;
  seenCity.add(key);
  CITIES.push({
    name,
    countryCode,
    lat,
    lon,
    normalized: normalize(name),
    aliases: name.includes('.') ? [normalize(name.replace(/\./g, ''))] : [],
  });
}
CITIES.sort((a, b) => b.name.length - a.name.length);

const COUNTRY_ALIASES = {
  US: { names: ['United States', 'United States of America', 'American'], acronyms: ['US', 'U.S.', 'USA', 'U.S.A.'] },
  GB: { names: ['United Kingdom', 'Britain', 'British', 'England', 'Scotland', 'Wales', 'Northern Ireland'], acronyms: ['UK', 'U.K.'] },
  RU: { names: ['Russia', 'Russian', 'Russian Federation'] },
  CN: { names: ['China', 'Chinese', 'People\'s Republic of China'] },
  UA: { names: ['Ukraine', 'Ukrainian'] },
  IR: { names: ['Iran', 'Iranian', 'Islamic Republic of Iran'] },
  IL: { names: ['Israel', 'Israeli'] },
  PS: { names: ['Palestine', 'Palestinian', 'Palestinian territories', 'West Bank'] },
  KP: { names: ['North Korea', 'North Korean', 'DPRK'] },
  KR: { names: ['South Korea', 'South Korean', 'Republic of Korea'] },
  TW: { names: ['Taiwan', 'Taiwanese'] },
  TR: { names: ['Turkey', 'Turkish', 'Turkiye'] },
  SY: { names: ['Syria', 'Syrian'] },
  LB: { names: ['Lebanon', 'Lebanese'] },
  IQ: { names: ['Iraq', 'Iraqi'] },
  AF: { names: ['Afghanistan', 'Afghan'] },
  PK: { names: ['Pakistan', 'Pakistani'] },
  IN: { names: ['India', 'Indian'] },
  BD: { names: ['Bangladesh', 'Bangladeshi'] },
  MM: { names: ['Myanmar', 'Burma', 'Burmese'] },
  VE: { names: ['Venezuela', 'Venezuelan'] },
  MX: { names: ['Mexico', 'Mexican'] },
  BR: { names: ['Brazil', 'Brazilian'] },
  AR: { names: ['Argentina', 'Argentine', 'Argentinian'] },
  CU: { names: ['Cuba', 'Cuban'] },
  HT: { names: ['Haiti', 'Haitian'] },
  CD: { names: ['Democratic Republic of the Congo', 'DR Congo', 'DRC', 'Congo'] },
  CG: { names: ['Republic of the Congo'] },
  SD: { names: ['Sudan', 'Sudanese'] },
  SS: { names: ['South Sudan', 'South Sudanese'] },
  ET: { names: ['Ethiopia', 'Ethiopian'] },
  SO: { names: ['Somalia', 'Somali'] },
  NG: { names: ['Nigeria', 'Nigerian'] },
  ML: { names: ['Mali', 'Malian'] },
  NE: { names: ['Niger', 'Nigerien'] },
  BF: { names: ['Burkina Faso', 'Burkinabe'] },
  LY: { names: ['Libya', 'Libyan'] },
  YE: { names: ['Yemen', 'Yemeni'] },
  SA: { names: ['Saudi Arabia', 'Saudi'] },
  AE: { names: ['United Arab Emirates', 'Emirati'], acronyms: ['UAE'] },
  QA: { names: ['Qatar', 'Qatari'] },
  EG: { names: ['Egypt', 'Egyptian'] },
  DE: { names: ['Germany', 'German'] },
  FR: { names: ['France', 'French'] },
  IT: { names: ['Italy', 'Italian'] },
  ES: { names: ['Spain', 'Spanish'] },
  PL: { names: ['Poland', 'Polish'] },
  NL: { names: ['Netherlands', 'Dutch'] },
  BE: { names: ['Belgium', 'Belgian'] },
  SE: { names: ['Sweden', 'Swedish'] },
  NO: { names: ['Norway', 'Norwegian'] },
  FI: { names: ['Finland', 'Finnish'] },
  DK: { names: ['Denmark', 'Danish'] },
  IE: { names: ['Ireland', 'Irish'] },
  PT: { names: ['Portugal', 'Portuguese'] },
  GR: { names: ['Greece', 'Greek'] },
  HU: { names: ['Hungary', 'Hungarian'] },
  RO: { names: ['Romania', 'Romanian'] },
  BG: { names: ['Bulgaria', 'Bulgarian'] },
  RS: { names: ['Serbia', 'Serbian'] },
  XK: { names: ['Kosovo', 'Kosovar'] },
  BA: { names: ['Bosnia and Herzegovina', 'Bosnia', 'Bosnian'] },
  HR: { names: ['Croatia', 'Croatian'] },
  AL: { names: ['Albania', 'Albanian'] },
  MK: { names: ['North Macedonia', 'Macedonia', 'Macedonian'] },
  GE: { names: ['Georgia', 'Georgian'] },
  AM: { names: ['Armenia', 'Armenian'] },
  AZ: { names: ['Azerbaijan', 'Azerbaijani'] },
  KZ: { names: ['Kazakhstan', 'Kazakh'] },
  UZ: { names: ['Uzbekistan', 'Uzbek'] },
  JP: { names: ['Japan', 'Japanese'] },
  AU: { names: ['Australia', 'Australian'] },
  NZ: { names: ['New Zealand'] },
  CA: { names: ['Canada', 'Canadian'] },
  ZA: { names: ['South Africa'] },
  KE: { names: ['Kenya', 'Kenyan'] },
  DJ: { names: ['Djibouti'] },
  ER: { names: ['Eritrea', 'Eritrean'] },
  TD: { names: ['Chad', 'Chadian'] },
  CF: { names: ['Central African Republic'] },
  CM: { names: ['Cameroon', 'Cameroonian'] },
  GH: { names: ['Ghana', 'Ghanaian'] },
  CI: { names: ['Ivory Coast', 'Cote d\'Ivoire'] },
  SN: { names: ['Senegal', 'Senegalese'] },
  MA: { names: ['Morocco', 'Moroccan'] },
  DZ: { names: ['Algeria', 'Algerian'] },
  TN: { names: ['Tunisia', 'Tunisian'] },
  ZW: { names: ['Zimbabwe', 'Zimbabwean'] },
  ZM: { names: ['Zambia', 'Zambian'] },
  MZ: { names: ['Mozambique', 'Mozambican'] },
  AO: { names: ['Angola', 'Angolan'] },
  UG: { names: ['Uganda', 'Ugandan'] },
  RW: { names: ['Rwanda', 'Rwandan'] },
  BI: { names: ['Burundi', 'Burundian'] },
  CO: { names: ['Colombia', 'Colombian'] },
  PE: { names: ['Peru', 'Peruvian'] },
  CL: { names: ['Chile', 'Chilean'] },
  EC: { names: ['Ecuador', 'Ecuadorian'] },
  BO: { names: ['Bolivia', 'Bolivian'] },
  PY: { names: ['Paraguay', 'Paraguayan'] },
  UY: { names: ['Uruguay', 'Uruguayan'] },
  PA: { names: ['Panama', 'Panamanian'] },
  GT: { names: ['Guatemala', 'Guatemalan'] },
  HN: { names: ['Honduras', 'Honduran'] },
  SV: { names: ['El Salvador'] },
  NI: { names: ['Nicaragua', 'Nicaraguan'] },
  CR: { names: ['Costa Rica'] },
  DO: { names: ['Dominican Republic'] },
  JM: { names: ['Jamaica', 'Jamaican'] },
  TT: { names: ['Trinidad and Tobago'] },
  BY: { names: ['Belarus', 'Belarusian'] },
  MD: { names: ['Moldova', 'Moldovan'] },
  LT: { names: ['Lithuania', 'Lithuanian'] },
  LV: { names: ['Latvia', 'Latvian'] },
  EE: { names: ['Estonia', 'Estonian'] },
  CZ: { names: ['Czech Republic', 'Czechia', 'Czech'] },
  SK: { names: ['Slovakia', 'Slovak'] },
  SI: { names: ['Slovenia', 'Slovenian'] },
  IS: { names: ['Iceland', 'Icelandic'] },
  LU: { names: ['Luxembourg'] },
  MT: { names: ['Malta', 'Maltese'] },
  CY: { names: ['Cyprus', 'Cypriot'] },
  KH: { names: ['Cambodia', 'Cambodian'] },
  LA: { names: ['Laos', 'Laotian'] },
  TH: { names: ['Thailand', 'Thai'] },
  VN: { names: ['Vietnam', 'Vietnamese'] },
  PH: { names: ['Philippines', 'Filipino'] },
  ID: { names: ['Indonesia', 'Indonesian'] },
  MY: { names: ['Malaysia', 'Malaysian'] },
  SG: { names: ['Singapore', 'Singaporean'] },
  BN: { names: ['Brunei'] },
  TL: { names: ['Timor-Leste', 'East Timor'] },
  MN: { names: ['Mongolia', 'Mongolian'] },
  LK: { names: ['Sri Lanka', 'Sri Lankan'] },
  NP: { names: ['Nepal', 'Nepali'] },
  BT: { names: ['Bhutan', 'Bhutanese'] },
  MV: { names: ['Maldives'] },
  KG: { names: ['Kyrgyzstan', 'Kyrgyz'] },
  TJ: { names: ['Tajikistan', 'Tajik'] },
  TM: { names: ['Turkmenistan', 'Turkmen'] },
  JO: { names: ['Jordan', 'Jordanian'] },
  KW: { names: ['Kuwait', 'Kuwaiti'] },
  BH: { names: ['Bahrain', 'Bahraini'] },
  OM: { names: ['Oman', 'Omani'] },
  GL: { names: ['Greenland'] },
  FJ: { names: ['Fiji', 'Fijian'] },
};

// Add a small synthetic entry so regions and labels resolve for Kosovo.
const KOSOVO_COUNTRY = {
  cca2: 'XK',
  name: { common: 'Kosovo', official: 'Republic of Kosovo' },
  latlng: [42.6629, 21.1655],
};

const COUNTRY_INDEX = countries
  .map((country) => {
    const alias = COUNTRY_ALIASES[country.cca2];
    const names = new Set([
      country.name.common,
      country.name.official,
      ...(alias?.names ?? []),
      ...country.altSpellings.filter((name) => name.length > 3 && /^[A-Za-z .'-]+$/.test(name)),
    ]);
    const acronyms = new Set(alias?.acronyms ?? []);
    const coords = COUNTRY_ANCHORS[country.cca2] ?? country.latlng;
    return {
      code: country.cca2,
      name: country.name.common,
      region: REGION_BY_CODE.get(country.cca2) ?? 'Global',
      lat: coords[0],
      lon: coords[1],
      centroidLat: country.latlng[0],
      centroidLon: country.latlng[1],
      names: [...names].filter((name) => name.length > 2 && name !== 'Congo'),
      acronyms: [...acronyms],
    };
  })
  .concat([{
    code: KOSOVO_COUNTRY.cca2,
    name: KOSOVO_COUNTRY.name.common,
    region: 'Europe',
    lat: KOSOVO_COUNTRY.latlng[0],
    lon: KOSOVO_COUNTRY.latlng[1],
    centroidLat: KOSOVO_COUNTRY.latlng[0],
    centroidLon: KOSOVO_COUNTRY.latlng[1],
    names: ['Kosovo', 'Kosovar'],
    acronyms: [],
  }]);

const COUNTRY_LOOKUP = new Map(COUNTRY_INDEX.map((country) => [country.code, country]));

const COUNTRY_MATCHERS = COUNTRY_INDEX.flatMap((country) => {
  const matchers = country.names.map((name) => ({
    type: 'country',
    country,
    value: normalize(name),
    caseSensitive: false,
    weight: Math.min(3.2, 1.2 + name.length / 12),
    display: country.name,
  }));
  for (const acronym of country.acronyms) {
    matchers.push({
      type: 'country',
      country,
      value: acronym,
      caseSensitive: true,
      weight: 3.6,
      display: country.name,
    });
  }
  return matchers;
}).sort((a, b) => b.value.length - a.value.length);

const CITY_MATCHERS = CITIES.flatMap((city) => {
  const values = [city.normalized, ...city.aliases];
  const country = COUNTRY_LOOKUP.get(city.countryCode);
  if (!country) return [];
  return values.map((value) => ({
    type: 'city',
    city,
    country,
    value,
    caseSensitive: false,
    weight: 3.4 + city.name.length / 10,
    display: city.name,
  }));
}).sort((a, b) => b.value.length - a.value.length);

function normalize(value = '') {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchIndex(normalizedText, rawText, matcher) {
  const escaped = matcher.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = matcher.caseSensitive
    ? new RegExp(`(^|[^A-Za-z])${escaped}(?=$|[^A-Za-z])`)
    : new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`);
  const match = pattern.exec(matcher.caseSensitive ? rawText : normalizedText);
  if (!match) return -1;
  return match.index + Math.max(0, match[0].length - matcher.value.length);
}

function hash(value) {
  let result = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    result ^= value.charCodeAt(i);
    result = Math.imul(result, 16777619);
  }
  return Math.abs(result);
}

function jitter(value, spread) {
  const seed = hash(value);
  const angle = ((seed % 360) * Math.PI) / 180;
  const radius = ((seed % 1000) / 1000) * spread;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}

/**
 * Resolve the most likely location in a headline and summary.
 * This is intentionally conservative: when no location is clear, the item
 * remains in the feed with a "Global" classification rather than receiving a
 * misleading pin.
 */
export function resolveLocation(title, summary, id) {
  const normalizedTitle = normalize(title);
  const normalizedSummary = normalize(summary);
  const candidates = [];

  for (const matcher of CITY_MATCHERS) {
    const titleIndex = matchIndex(normalizedTitle, title, matcher);
    const summaryIndex = titleIndex < 0 ? matchIndex(normalizedSummary, summary, matcher) : -1;
    if (titleIndex < 0 && summaryIndex < 0) continue;
    const inTitle = titleIndex >= 0;
    const positionBonus = inTitle
      ? 1.8 * (1 - titleIndex / Math.max(1, normalizedTitle.length))
      : 0;
    candidates.push({
      ...matcher,
      score: matcher.weight + (inTitle ? 7.5 : 2.2) + positionBonus,
    });
  }

  for (const matcher of COUNTRY_MATCHERS) {
    const titleIndex = matchIndex(normalizedTitle, title, matcher);
    const summaryIndex = titleIndex < 0 ? matchIndex(normalizedSummary, summary, matcher) : -1;
    if (titleIndex < 0 && summaryIndex < 0) continue;
    const inTitle = titleIndex >= 0;
    const positionBonus = inTitle
      ? 1.8 * (1 - titleIndex / Math.max(1, normalizedTitle.length))
      : 0;
    candidates.push({
      ...matcher,
      score: matcher.weight + (inTitle ? 4.4 : 1.1) + positionBonus,
    });
  }

  if (!candidates.length) return null;

  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  const isCity = best.type === 'city';
  const country = best.country;
  const [dLat, dLon] = jitter(id, isCity ? 0.28 : 1.8);
  const lat = Math.max(-74, Math.min(78, (isCity ? best.city.lat : country.lat) + dLat));
  const lon = Math.max(-179, Math.min(179, (isCity ? best.city.lon : country.lon) + dLon));

  return {
    city: isCity ? best.city.name : null,
    country: country.name,
    countryCode: country.code,
    region: country.region,
    label: isCity ? `${best.city.name}, ${country.name}` : country.name,
    precision: isCity ? 'city' : 'country',
    lat: Number(lat.toFixed(4)),
    lon: Number(lon.toFixed(4)),
  };
}

function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Infer a coarse region and nearby country from an exact coordinate fix. */
export function inferCoordinateRegion(lat, lon) {
  if (lat < -60 || lat > 80) return { region: 'Global', country: null, countryCode: '' };

  let nearest = null;
  let nearestDistance = Infinity;
  for (const country of COUNTRY_INDEX) {
    const distance = distanceKm(lat, lon, country.centroidLat, country.centroidLon);
    if (distance < nearestDistance) {
      nearest = country;
      nearestDistance = distance;
    }
  }

  return {
    region: nearest?.region ?? 'Global',
    country: nearest && nearestDistance < 2200 ? nearest.name : null,
    countryCode: nearest && nearestDistance < 2200 ? nearest.code : '',
  };
}

export function getRegionForCode(code) {
  return COUNTRY_LOOKUP.get(code)?.region ?? 'Global';
}

export const REGIONS = [
  'Africa', 'Asia-Pacific', 'Central Asia', 'Europe', 'Latin America',
  'Middle East', 'North America', 'South Asia',
];
