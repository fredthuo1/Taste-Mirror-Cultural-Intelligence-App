import { supabase } from '../lib/supabase';

interface SeedUser {
  username: string;
  displayName: string;
  bio: string;
  location: string;
  avatar: string;
  profiles: SeedProfile[];
}

interface SeedProfile {
  title: string;
  description: string;
  preferences: string;
  moodTags: string[];
  cities: string[];
  culturalMatches: string[];
  tasteGroups: string[];
}

// Sample data pools
const MOOD_TAGS_POOL = [
  'Contemplative', 'Eclectic', 'Wanderlust', 'Nostalgic', 'Minimalist',
  'Bohemian', 'Sophisticated', 'Adventurous', 'Dreamy', 'Authentic',
  'Curious', 'Refined', 'Whimsical', 'Introspective', 'Vibrant',
  'Serene', 'Bold', 'Gentle', 'Passionate', 'Thoughtful',
  'Creative', 'Mysterious', 'Warm', 'Independent', 'Artistic',
  'Melancholic', 'Optimistic', 'Rebellious', 'Romantic', 'Intellectual'
];

const CITIES_POOL = [
  'Edinburgh, Scotland', 'Kyoto, Japan', 'Montreal, Canada', 'Copenhagen, Denmark',
  'Melbourne, Australia', 'Portland, Oregon', 'Barcelona, Spain', 'Prague, Czech Republic',
  'Buenos Aires, Argentina', 'Amsterdam, Netherlands', 'Lisbon, Portugal', 'Berlin, Germany',
  'San Sebastian, Spain', 'Reykjavik, Iceland', 'Vienna, Austria', 'Stockholm, Sweden',
  'Florence, Italy', 'Marrakech, Morocco', 'Seoul, South Korea', 'Wellington, New Zealand',
  'Paris, France', 'Tokyo, Japan', 'New York, USA', 'London, England'
];

const CULTURAL_MATCHES_POOL = [
  'Book: "Norwegian Wood" by Haruki Murakami',
  'Book: "The Midnight Library" by Matt Haig',
  'Book: "Circe" by Madeline Miller',
  'Film: Her (2013)',
  'Film: Lost in Translation (2003)',
  'Film: The Grand Budapest Hotel (2014)',
  'Film: Parasite (2019)',
  'Artist: Bon Iver',
  'Artist: Phoebe Bridgers',
  'Artist: Radiohead',
  'Artist: Billie Eilish',
  'Fashion: COS',
  'Fashion: Everlane',
  'Cuisine: New Nordic',
  'Cuisine: Modern Korean',
  'Architecture: Mid-century modern'
];

const TASTE_GROUPS_POOL = [
  '#QuietLuxury', '#AnalogSouls', '#CuratedMinimalists', '#IndieWanderers',
  '#VintageModern', '#ArtisticNomads', '#CulturalCurators', '#DreamyAesthetes',
  '#AuthenticSeekers', '#CreativeSpirits', '#MindfulLiving', '#UrbanPoets'
];

const FIRST_NAMES = [
  'Maya', 'Alex', 'Jordan', 'Riley', 'Sage', 'Quinn', 'Rowan', 'Avery',
  'Cameron', 'Dakota', 'Emery', 'Finley', 'Harper', 'Indigo', 'Kai',
  'Luna', 'Marlowe', 'Nova', 'Ocean', 'Phoenix', 'River', 'Skylar'
];

const LAST_NAMES = [
  'Chen', 'Rivera', 'Kim', 'Patel', 'Johnson', 'Williams', 'Brown',
  'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas'
];

const LOCATIONS = [
  'Brooklyn, NY', 'San Francisco, CA', 'London, UK', 'Berlin, Germany',
  'Tokyo, Japan', 'Melbourne, Australia', 'Montreal, Canada', 'Amsterdam, Netherlands',
  'Barcelona, Spain', 'Copenhagen, Denmark', 'Stockholm, Sweden', 'Vienna, Austria'
];

const BIO_TEMPLATES = [
  'Curator of moments and meanings ✨',
  'Finding poetry in everyday places 📚',
  'Digital nomad with analog soul 🌍',
  'Coffee enthusiast and book collector ☕',
  'Chasing golden hour light 🌅',
  'Art lover and culture seeker 🎨',
  'Vintage finds and modern minds 🕰️',
  'Creating beauty in small spaces 🏡'
];

const PROFILE_TITLES = [
  'My Autumn Aesthetic', 'Urban Wanderer', 'Midnight Thoughts', 'Coffee Shop Chronicles',
  'Vintage Soul', 'Modern Minimalist', 'Bookworm Dreams', 'Indie Film Lover',
  'Art Gallery Vibes', 'Sunday Morning Mood', 'Creative Spirit', 'Wanderlust Heart'
];

const PREFERENCES_TEMPLATES = [
  'I\'m drawn to indie folk music, especially artists like Phoebe Bridgers and Bon Iver. Love cozy coffee shops with exposed brick walls, vintage furniture, and soft lighting. My ideal evening involves reading contemporary fiction while listening to vinyl records.',
  'Fascinated by Japanese culture and aesthetics - from Studio Ghibli films to traditional tea ceremonies. I collect vintage cameras and love exploring used bookstores. My music taste ranges from ambient electronic to lo-fi hip hop.',
  'Art house cinema enthusiast with a soft spot for Wong Kar-wai and Terrence Malick films. I love wandering through contemporary art galleries and discovering emerging artists. My style is effortlessly chic with a preference for neutral colors.',
  'Obsessed with Scandinavian design and hygge lifestyle. I listen to a lot of indie pop and dream pop - artists like Beach House and Cocteau Twins. Love cooking seasonal ingredients and hosting intimate dinner parties.',
  'Vintage soul trapped in a modern world. I collect vinyl records from the 60s and 70s, love thrift shopping for unique pieces, and have a weakness for old Hollywood glamour.'
];

// Utility functions
const getRandomItem = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

const getRandomItems = <T>(array: T[], count: number): T[] => {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const generateUsername = (): string => {
  const firstName = getRandomItem(FIRST_NAMES).toLowerCase();
  const lastName = getRandomItem(LAST_NAMES).toLowerCase();
  const number = Math.floor(Math.random() * 9000) + 1000;
  return `${firstName}${lastName}${number}`;
};

const generateDisplayName = (): string => {
  return `${getRandomItem(FIRST_NAMES)} ${getRandomItem(LAST_NAMES)}`;
};

const generateAvatar = (): string => {
  const photoId = Math.floor(Math.random() * 2000000) + 1000000;
  return `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2`;
};

const generateProfile = (): SeedProfile => {
  return {
    title: getRandomItem(PROFILE_TITLES),
    description: 'A reflection of my cultural identity and aesthetic preferences',
    preferences: getRandomItem(PREFERENCES_TEMPLATES),
    moodTags: getRandomItems(MOOD_TAGS_POOL, 3),
    cities: getRandomItems(CITIES_POOL, 3),
    culturalMatches: getRandomItems(CULTURAL_MATCHES_POOL, 6),
    tasteGroups: getRandomItems(TASTE_GROUPS_POOL, 3)
  };
};

const generateUser = (): SeedUser => {
  const profileCount = Math.floor(Math.random() * 3) + 1; // 1-3 profiles per user
  const profiles = Array.from({ length: profileCount }, generateProfile);

  return {
    username: generateUsername(),
    displayName: generateDisplayName(),
    bio: getRandomItem(BIO_TEMPLATES),
    location: getRandomItem(LOCATIONS),
    avatar: generateAvatar(),
    profiles
  };
};

// Main seeding function
export const seedUsersAndProfiles = async (count: number = 100): Promise<void> => {
  console.log(`Starting to seed ${count} users...`);
  
  try {
    const users = Array.from({ length: count }, generateUser);
    
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      
      // Create user in auth (this would normally be done through Supabase Auth)
      // For seeding purposes, we'll create users directly in the users table
      const userId = crypto.randomUUID();
      
      // Insert user
      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: userId,
          email: `${user.username}@example.com`,
          username: user.username,
          display_name: user.displayName,
          bio: user.bio,
          avatar_url: user.avatar,
          location: user.location,
          created_at: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
        });

      if (userError) {
        console.error(`Failed to create user ${user.username}:`, userError);
        continue;
      }

      // Insert profiles for this user
      for (const profile of user.profiles) {
        const confidence = Math.floor(Math.random() * 30) + 65; // 65-95
        
        const { error: profileError } = await supabase
          .from('taste_profiles')
          .insert({
            user_id: userId,
            title: profile.title,
            description: profile.description,
            mood_tags: profile.moodTags,
            taste_summary: 'You are a collector of moments and meanings, drawn to the spaces between mainstream and underground. Your soul craves authenticity wrapped in beauty—the worn leather of a vintage bookshop, the crackle of vinyl on a rainy afternoon, the way golden hour light hits cobblestone streets in cities that remember their stories.',
            cities: profile.cities,
            cultural_matches: profile.culturalMatches,
            taste_groups: profile.tasteGroups,
            confidence,
            form_data: {
              location: user.location,
              preferences: profile.preferences,
              businessDescription: ''
            },
            is_public: true,
            created_at: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
          });

        if (profileError) {
          console.error(`Failed to create profile for user ${user.username}:`, profileError);
        }
      }
      
      // Log progress
      if ((i + 1) % 10 === 0) {
        console.log(`Created ${i + 1}/${count} users...`);
      }
    }
    
    console.log(`Successfully seeded ${count} users with profiles!`);
  } catch (error) {
    console.error('Failed to seed data:', error);
    throw error;
  }
};

// Function to seed interactions (likes, follows, comments)
export const seedInteractions = async (): Promise<void> => {
  console.log('Starting to seed interactions...');
  
  try {
    // Get all users and profiles
    const { data: users } = await supabase.from('users').select('id');
    const { data: profiles } = await supabase.from('taste_profiles').select('id, user_id');
    
    if (!users || !profiles) {
      throw new Error('No users or profiles found');
    }

    // Create random follows
    for (let i = 0; i < 200; i++) {
      const follower = getRandomItem(users);
      const following = getRandomItem(users);
      
      if (follower.id !== following.id) {
        await supabase
          .from('follows')
          .upsert({
            follower_id: follower.id,
            following_id: following.id
          }, { onConflict: 'follower_id,following_id' });
      }
    }

    // Create random likes
    for (let i = 0; i < 500; i++) {
      const user = getRandomItem(users);
      const profile = getRandomItem(profiles);
      
      if (user.id !== profile.user_id) {
        await supabase
          .from('likes')
          .upsert({
            user_id: user.id,
            profile_id: profile.id
          }, { onConflict: 'user_id,profile_id' });
      }
    }

    // Create random comments
    const commentTexts = [
      'This really resonates with me! Love your taste.',
      'We have so much in common - following you!',
      'Beautiful aesthetic choices ✨',
      'Your cultural references are spot on',
      'This is exactly my vibe',
      'Such thoughtful curation',
      'I need to check out these recommendations',
      'Your taste is impeccable'
    ];

    for (let i = 0; i < 300; i++) {
      const user = getRandomItem(users);
      const profile = getRandomItem(profiles);
      
      if (user.id !== profile.user_id) {
        await supabase
          .from('comments')
          .insert({
            user_id: user.id,
            profile_id: profile.id,
            content: getRandomItem(commentTexts)
          });
      }
    }

    console.log('Successfully seeded interactions!');
  } catch (error) {
    console.error('Failed to seed interactions:', error);
    throw error;
  }
};