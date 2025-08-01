/*
  # Seed database with 100 users and profiles

  1. Create seed data
    - 100 diverse users with realistic profiles
    - Multiple taste profiles per user
    - Varied cultural preferences and locations
    - Realistic interaction data

  2. Data includes
    - Users from different locations worldwide
    - Diverse cultural preferences
    - Various mood tags and taste groups
    - Realistic profile titles and descriptions
*/

-- Create function to generate random users and profiles
CREATE OR REPLACE FUNCTION seed_users_and_profiles()
RETURNS void AS $$
DECLARE
  user_id uuid;
  profile_id uuid;
  i integer;
  j integer;
  random_mood_tags text[];
  random_cities text[];
  random_cultural_matches text[];
  random_taste_groups text[];
  random_confidence integer;
  random_title text;
  random_description text;
  random_username text;
  random_display_name text;
  random_bio text;
  random_location text;
  random_avatar text;
  random_preferences text;
  
  -- Arrays of sample data
  mood_tags_pool text[] := ARRAY[
    'Contemplative', 'Eclectic', 'Wanderlust', 'Nostalgic', 'Minimalist',
    'Bohemian', 'Sophisticated', 'Adventurous', 'Dreamy', 'Authentic',
    'Curious', 'Refined', 'Whimsical', 'Introspective', 'Vibrant',
    'Serene', 'Bold', 'Gentle', 'Passionate', 'Thoughtful',
    'Creative', 'Mysterious', 'Warm', 'Independent', 'Artistic',
    'Melancholic', 'Optimistic', 'Rebellious', 'Romantic', 'Intellectual'
  ];
  
  cities_pool text[] := ARRAY[
    'Edinburgh, Scotland', 'Kyoto, Japan', 'Montreal, Canada', 'Copenhagen, Denmark',
    'Melbourne, Australia', 'Portland, Oregon', 'Barcelona, Spain', 'Prague, Czech Republic',
    'Buenos Aires, Argentina', 'Amsterdam, Netherlands', 'Lisbon, Portugal', 'Berlin, Germany',
    'San Sebastian, Spain', 'Reykjavik, Iceland', 'Vienna, Austria', 'Stockholm, Sweden',
    'Florence, Italy', 'Marrakech, Morocco', 'Seoul, South Korea', 'Wellington, New Zealand',
    'Paris, France', 'Tokyo, Japan', 'New York, USA', 'London, England',
    'Rome, Italy', 'Istanbul, Turkey', 'Mumbai, India', 'São Paulo, Brazil'
  ];
  
  cultural_matches_pool text[] := ARRAY[
    'Book: "Norwegian Wood" by Haruki Murakami',
    'Book: "The Midnight Library" by Matt Haig',
    'Book: "Circe" by Madeline Miller',
    'Film: Her (2013)',
    'Film: Lost in Translation (2003)',
    'Film: The Grand Budapest Hotel (2014)',
    'Film: Parasite (2019)',
    'Film: Call Me By Your Name (2017)',
    'Artist: Bon Iver',
    'Artist: Phoebe Bridgers',
    'Artist: Radiohead',
    'Artist: Billie Eilish',
    'Artist: Tame Impala',
    'Fashion: COS',
    'Fashion: & Other Stories',
    'Fashion: Everlane',
    'Fashion: Acne Studios',
    'Cuisine: New Nordic',
    'Cuisine: Modern Korean',
    'Cuisine: Japanese Kaiseki',
    'Cuisine: Mediterranean Tapas',
    'Architecture: Mid-century modern',
    'Architecture: Scandinavian minimalism',
    'Architecture: Industrial loft',
    'Architecture: Victorian townhouse'
  ];
  
  taste_groups_pool text[] := ARRAY[
    '#QuietLuxury', '#AnalogSouls', '#CuratedMinimalists', '#IndieWanderers',
    '#VintageModern', '#ArtisticNomads', '#CulturalCurators', '#DreamyAesthetes',
    '#AuthenticSeekers', '#CreativeSpirits', '#MindfulLiving', '#UrbanPoets',
    '#NostalgicFuturists', '#EclecticTastes', '#SoulfulMinimalists', '#BookLovers',
    '#CinemaEnthusiasts', '#MusicDiscoverers', '#TravelDreamers', '#ArtCollectors'
  ];
  
  locations_pool text[] := ARRAY[
    'Brooklyn, NY', 'San Francisco, CA', 'London, UK', 'Berlin, Germany',
    'Tokyo, Japan', 'Melbourne, Australia', 'Montreal, Canada', 'Amsterdam, Netherlands',
    'Barcelona, Spain', 'Copenhagen, Denmark', 'Stockholm, Sweden', 'Vienna, Austria',
    'Prague, Czech Republic', 'Lisbon, Portugal', 'Seoul, South Korea', 'Portland, OR',
    'Austin, TX', 'Seattle, WA', 'Paris, France', 'Rome, Italy'
  ];
  
  first_names text[] := ARRAY[
    'Maya', 'Alex', 'Jordan', 'Riley', 'Sage', 'Quinn', 'Rowan', 'Avery',
    'Cameron', 'Dakota', 'Emery', 'Finley', 'Harper', 'Indigo', 'Kai',
    'Luna', 'Marlowe', 'Nova', 'Ocean', 'Phoenix', 'River', 'Skylar',
    'Tatum', 'Vale', 'Wren', 'Zara', 'Ari', 'Blake', 'Casey', 'Drew'
  ];
  
  last_names text[] := ARRAY[
    'Chen', 'Rivera', 'Kim', 'Patel', 'Johnson', 'Williams', 'Brown', 'Davis',
    'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson',
    'White', 'Harris', 'Martin', 'Garcia', 'Martinez', 'Robinson', 'Clark',
    'Rodriguez', 'Lewis', 'Lee', 'Walker', 'Hall', 'Allen', 'Young', 'King'
  ];
  
  profile_titles text[] := ARRAY[
    'My Autumn Aesthetic', 'Urban Wanderer', 'Midnight Thoughts', 'Coffee Shop Chronicles',
    'Vintage Soul', 'Modern Minimalist', 'Bookworm Dreams', 'Indie Film Lover',
    'Art Gallery Vibes', 'Sunday Morning Mood', 'Creative Spirit', 'Wanderlust Heart',
    'Cozy Evening', 'City Lights', 'Nature Lover', 'Music Discovery', 'Cultural Explorer',
    'Dreamy Afternoons', 'Artistic Journey', 'Thoughtful Moments', 'Bohemian Life',
    'Sophisticated Taste', 'Eclectic Mix', 'Serene Spaces', 'Bold Choices'
  ];
  
  bio_templates text[] := ARRAY[
    'Curator of moments and meanings ✨',
    'Finding poetry in everyday places 📚',
    'Digital nomad with analog soul 🌍',
    'Coffee enthusiast and book collector ☕',
    'Chasing golden hour light 🌅',
    'Art lover and culture seeker 🎨',
    'Vintage finds and modern minds 🕰️',
    'Creating beauty in small spaces 🏡',
    'Music discoverer and mood curator 🎵',
    'Wandering through galleries and gardens 🌿'
  ];
  
  preferences_templates text[] := ARRAY[
    'I''m drawn to indie folk music, especially artists like Phoebe Bridgers and Bon Iver. Love cozy coffee shops with exposed brick walls, vintage furniture, and soft lighting. My ideal evening involves reading contemporary fiction while listening to vinyl records. I appreciate minimalist fashion with earthy tones and natural fabrics.',
    'Fascinated by Japanese culture and aesthetics - from Studio Ghibli films to traditional tea ceremonies. I collect vintage cameras and love exploring used bookstores. My music taste ranges from ambient electronic to lo-fi hip hop. I''m always seeking authentic experiences over tourist attractions.',
    'Art house cinema enthusiast with a soft spot for Wong Kar-wai and Terrence Malick films. I love wandering through contemporary art galleries and discovering emerging artists. My style is effortlessly chic with a preference for neutral colors and clean lines. Weekend farmers markets are my happy place.',
    'Obsessed with Scandinavian design and hygge lifestyle. I listen to a lot of indie pop and dream pop - artists like Beach House and Cocteau Twins. Love cooking seasonal ingredients and hosting intimate dinner parties. My wardrobe consists mainly of sustainable fashion brands.',
    'Vintage soul trapped in a modern world. I collect vinyl records from the 60s and 70s, love thrift shopping for unique pieces, and have a weakness for old Hollywood glamour. My ideal vacation involves exploring historic neighborhoods and local jazz clubs.',
    'Bookworm with eclectic taste - from Haruki Murakami to Elena Ferrante. I love independent bookstores, literary cafes, and poetry readings. My music playlist jumps from classical to experimental electronic. I appreciate thoughtful design and handcrafted objects.',
    'Urban explorer with a passion for street art and underground music scenes. I love discovering hole-in-the-wall restaurants and late-night food markets. My style is edgy but refined, mixing vintage band tees with tailored pieces. Always carrying a film camera.',
    'Nature lover who finds inspiration in changing seasons. I enjoy hiking, foraging, and outdoor photography. My music taste leans toward folk and acoustic indie. I prefer slow fashion and natural materials. Weekend camping trips recharge my creative energy.',
    'Cultural omnivore with interests spanning from Korean cinema to Ethiopian jazz. I love language learning, international cuisine, and travel documentaries. My apartment is filled with books, plants, and souvenirs from various countries. Always planning the next adventure.',
    'Minimalist with maximalist curiosity. I appreciate clean aesthetics but love diving deep into complex topics. My interests include philosophy, contemporary art, and experimental music. I value quality over quantity in everything from friendships to possessions.'
  ];

BEGIN
  -- Loop to create 100 users
  FOR i IN 1..100 LOOP
    -- Generate user data
    user_id := gen_random_uuid();
    random_username := lower(first_names[1 + (random() * (array_length(first_names, 1) - 1))::int]) || 
                      lower(last_names[1 + (random() * (array_length(last_names, 1) - 1))::int]) || 
                      (1000 + (random() * 9000)::int)::text;
    random_display_name := first_names[1 + (random() * (array_length(first_names, 1) - 1))::int] || ' ' ||
                          last_names[1 + (random() * (array_length(last_names, 1) - 1))::int];
    random_bio := bio_templates[1 + (random() * (array_length(bio_templates, 1) - 1))::int];
    random_location := locations_pool[1 + (random() * (array_length(locations_pool, 1) - 1))::int];
    random_avatar := 'https://images.pexels.com/photos/' || (1000000 + (random() * 2000000)::int)::text || 
                    '/pexels-photo-' || (1000000 + (random() * 2000000)::int)::text || 
                    '.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2';
    
    -- Insert user
    INSERT INTO public.users (
      id, email, username, display_name, bio, avatar_url, location, created_at, updated_at
    ) VALUES (
      user_id,
      random_username || '@example.com',
      random_username,
      random_display_name,
      random_bio,
      random_avatar,
      random_location,
      now() - (random() * interval '90 days'),
      now() - (random() * interval '30 days')
    );
    
    -- Create 1-3 profiles per user
    FOR j IN 1..(1 + (random() * 2)::int) LOOP
      profile_id := gen_random_uuid();
      
      -- Generate profile data
      random_mood_tags := ARRAY(
        SELECT mood_tags_pool[i] 
        FROM generate_series(1, array_length(mood_tags_pool, 1)) i 
        ORDER BY random() 
        LIMIT 3
      );
      
      random_cities := ARRAY(
        SELECT cities_pool[i] 
        FROM generate_series(1, array_length(cities_pool, 1)) i 
        ORDER BY random() 
        LIMIT 3
      );
      
      random_cultural_matches := ARRAY(
        SELECT cultural_matches_pool[i] 
        FROM generate_series(1, array_length(cultural_matches_pool, 1)) i 
        ORDER BY random() 
        LIMIT 6
      );
      
      random_taste_groups := ARRAY(
        SELECT taste_groups_pool[i] 
        FROM generate_series(1, array_length(taste_groups_pool, 1)) i 
        ORDER BY random() 
        LIMIT 3
      );
      
      random_confidence := 65 + (random() * 30)::int;
      random_title := profile_titles[1 + (random() * (array_length(profile_titles, 1) - 1))::int];
      random_description := 'A reflection of my cultural identity and aesthetic preferences';
      random_preferences := preferences_templates[1 + (random() * (array_length(preferences_templates, 1) - 1))::int];
      
      -- Insert taste profile
      INSERT INTO public.taste_profiles (
        id, user_id, title, description, mood_tags, taste_summary, cities, 
        cultural_matches, taste_groups, confidence, form_data, is_public, 
        created_at, updated_at
      ) VALUES (
        profile_id,
        user_id,
        random_title,
        random_description,
        random_mood_tags,
        'You are a collector of moments and meanings, drawn to the spaces between mainstream and underground. Your soul craves authenticity wrapped in beauty—the worn leather of a vintage bookshop, the crackle of vinyl on a rainy afternoon, the way golden hour light hits cobblestone streets in cities that remember their stories.',
        random_cities,
        random_cultural_matches,
        random_taste_groups,
        random_confidence,
        jsonb_build_object(
          'location', random_location,
          'preferences', random_preferences,
          'businessDescription', ''
        ),
        true,
        now() - (random() * interval '60 days'),
        now() - (random() * interval '30 days')
      );
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Successfully seeded 100 users with profiles!';
END;
$$ LANGUAGE plpgsql;

-- Execute the seeding function
SELECT seed_users_and_profiles();

-- Drop the function after use
DROP FUNCTION seed_users_and_profiles();