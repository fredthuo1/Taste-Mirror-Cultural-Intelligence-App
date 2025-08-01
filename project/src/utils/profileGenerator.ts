import { TasteProfile, FormData, GenerationOptions } from '../types';
import { qlooService } from '../services/qlooService';

const moodTagsPool = [
  'Contemplative', 'Eclectic', 'Wanderlust', 'Nostalgic', 'Minimalist',
  'Bohemian', 'Sophisticated', 'Adventurous', 'Dreamy', 'Authentic',
  'Curious', 'Refined', 'Whimsical', 'Introspective', 'Vibrant',
  'Serene', 'Bold', 'Gentle', 'Passionate', 'Thoughtful',
  'Creative', 'Mysterious', 'Warm', 'Independent', 'Artistic'
];

const citiesPool = [
  'Edinburgh, Scotland', 'Kyoto, Japan', 'Montreal, Canada', 'Copenhagen, Denmark',
  'Melbourne, Australia', 'Portland, Oregon', 'Barcelona, Spain', 'Prague, Czech Republic',
  'Buenos Aires, Argentina', 'Amsterdam, Netherlands', 'Lisbon, Portugal', 'Berlin, Germany',
  'San Sebastian, Spain', 'Reykjavik, Iceland', 'Vienna, Austria', 'Stockholm, Sweden',
  'Florence, Italy', 'Marrakech, Morocco', 'Seoul, South Korea', 'Wellington, New Zealand'
];

const culturalMatchesPool = [
  'Book: "The Midnight Library" by Matt Haig',
  'Book: "Norwegian Wood" by Haruki Murakami',
  'Book: "The Seven Husbands of Evelyn Hugo" by Taylor Jenkins Reid',
  'Film: Her (2013)',
  'Film: Lost in Translation (2003)',
  'Film: The Grand Budapest Hotel (2014)',
  'Film: Call Me By Your Name (2017)',
  'Artist: Bon Iver',
  'Artist: Phoebe Bridgers',
  'Artist: Radiohead',
  'Artist: Billie Eilish',
  'Fashion: COS',
  'Fashion: & Other Stories',
  'Fashion: Everlane',
  'Fashion: Acne Studios',
  'Cuisine: Modern Korean',
  'Cuisine: New Nordic',
  'Cuisine: Japanese Kaiseki',
  'Cuisine: Mediterranean Tapas',
  'Architecture: Mid-century modern',
  'Architecture: Scandinavian minimalism',
  'Architecture: Industrial loft',
  'Architecture: Victorian townhouse'
];

const tasteGroupsPool = [
  '#QuietLuxury', '#AnalogSouls', '#CuratedMinimalists', '#IndieWanderers',
  '#VintageModern', '#ArtisticNomads', '#CulturalCurators', '#DreamyAesthetes',
  '#AuthenticSeekers', '#CreativeSpirits', '#MindfulLiving', '#UrbanPoets',
  '#NostalgicFuturists', '#EclecticTastes', '#SoulfulMinimalists'
];

const tasteSummaries = [
  'You are a collector of moments and meanings, drawn to the spaces between mainstream and underground. Your soul craves authenticity wrapped in beauty—the worn leather of a vintage bookshop, the crackle of vinyl on a rainy afternoon, the way golden hour light hits cobblestone streets in cities that remember their stories.',
  'There\'s a quiet intensity to your aesthetic choices, like someone who finds poetry in the mundane and magic in the overlooked. You gravitate toward experiences that feel both timeless and deeply personal, where craftsmanship meets emotion and every detail tells a story.',
  'You exist in the liminal spaces of culture—not quite mainstream, not quite underground, but somewhere beautifully in between. Your tastes reflect a deep appreciation for the handmade, the thoughtful, and the genuinely felt, like a curator of life\'s most meaningful moments.',
  'Your cultural compass points toward the authentic and the artisanal, the kind of experiences that feel like secrets shared between kindred spirits. You find beauty in imperfection and meaning in the spaces where art, life, and genuine human connection intersect naturally.'
];

const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const selectRandomItems = <T>(array: T[], count: number): T[] => {
  return shuffleArray(array).slice(0, count);
};

const generateBusinessMatch = (businessDescription: string): string => {
  const templates = [
    'This place would speak to your appreciation for crafted experiences and intimate spaces where creativity and community intersect naturally.',
    'The thoughtful curation and authentic atmosphere here would resonate deeply with your aesthetic sensibilities and desire for meaningful cultural encounters.',
    'This establishment embodies the kind of intentional, soulful space that aligns perfectly with your taste for the genuine and beautifully crafted.',
    'The unique character and carefully considered details of this place would feel like a natural extension of your own cultural identity and values.'
  ];
  
  return templates[Math.floor(Math.random() * templates.length)];
};

export const generateTasteProfile = async (
  formData: FormData,
  options: GenerationOptions = { creativity: 'balanced', focus: 'broad' }
): Promise<TasteProfile> => {
  // Get Qloo recommendations
  let qlooData = null;
  try {
    qlooData = await qlooService.getRecommendations(formData);
  } catch (error) {
    console.warn('Failed to get Qloo recommendations:', error);
  }

  // Simulate AI processing time
  const processingTime = options.creativity === 'creative' ? 3000 : 
                        options.creativity === 'conservative' ? 1500 : 2000;
  
  await new Promise(resolve => setTimeout(resolve, processingTime));

  // Generate profile based on input complexity and options
  const inputComplexity = formData.preferences.length + (formData.location.length * 0.5) + (formData.businessDescription.length * 0.3);
  const confidence = Math.min(95, Math.max(65, 70 + (inputComplexity / 50)));

  // Use Qloo data if available, otherwise fall back to mock data
  const cities = qlooData?.similarCities.slice(0, 3) || selectRandomItems(citiesPool, 3);
  
  const culturalMatches = qlooData ? [
    ...qlooData.similarMusic.slice(0, 2).map(item => item.includes('by') ? `Music: ${item}` : `Artist: ${item}`),
    ...qlooData.similarBooks.slice(0, 2).map(item => item.startsWith('"') ? `Book: ${item}` : `Book: "${item}"`),
    ...qlooData.similarFilms.slice(0, 1).map(item => `Film: ${item}`),
    ...qlooData.similarFashion.slice(0, 1).map(item => `Fashion: ${item}`),
    ...qlooData.similarCuisines.slice(0, 1).map(item => `Cuisine: ${item}`)
  ].filter(Boolean).slice(0, 6) : selectRandomItems(culturalMatchesPool, options.focus === 'specific' ? 4 : 6);

  const localPlaceRecs = qlooData?.localPlaces.map(place => 
    `${place.name} (${place.category}) - ${place.vibe}`
  ).slice(0, 3);

  const profile: TasteProfile = {
    moodTags: selectRandomItems(moodTagsPool, 3),
    tasteSummary: tasteSummaries[Math.floor(Math.random() * tasteSummaries.length)],
    cities,
    culturalMatches,
    tasteGroups: selectRandomItems(tasteGroupsPool, options.creativity === 'creative' ? 4 : 3),
    localPlaceRecs,
    nearbyMatch: formData.businessDescription.trim() ? generateBusinessMatch(formData.businessDescription) : undefined,
    confidence: Math.round(confidence),
    generatedAt: new Date().toISOString()
  };

  return profile;
};