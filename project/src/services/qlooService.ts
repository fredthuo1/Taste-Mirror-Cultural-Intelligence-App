import { QlooRecommendations, FormData } from '../types';

interface QlooAPIResponse {
  recommendations: {
    music?: Array<{ name: string; artist?: string }>;
    books?: Array<{ title: string; author?: string }>;
    movies?: Array<{ title: string; year?: number }>;
    fashion?: Array<{ brand: string; category?: string }>;
    food?: Array<{ cuisine: string; dish?: string }>;
    places?: Array<{ city: string; country?: string }>;
    local?: Array<{ name: string; category: string; description: string }>;
  };
}

export class QlooService {
  private apiKey: string | null = null;
  private baseUrl: string;

  constructor() {
    this.apiKey = import.meta.env.VITE_QLOO_API_KEY || null;
    this.baseUrl = import.meta.env.VITE_QLOO_BASE_URL || 'https://api.qloo.com/v1';
  }

  async getRecommendations(formData: FormData): Promise<QlooRecommendations> {
    if (!this.apiKey) {
      console.warn('Qloo API key not configured, using enhanced mock data');
      return this.getEnhancedMockRecommendations(formData);
    }

    try {
      const response = await this.callQlooAPI(formData);
      return this.parseQlooResponse(response);
    } catch (error) {
      console.warn('Qloo API call failed, falling back to mock data:', error);
      return this.getEnhancedMockRecommendations(formData);
    }
  }

  private async callQlooAPI(formData: FormData): Promise<QlooAPIResponse> {
    const requestBody = {
      preferences: formData.preferences,
      location: formData.location || undefined,
      context: formData.businessDescription || undefined,
    };

    const response = await fetch(`${this.baseUrl}/recommendations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`Qloo API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  private parseQlooResponse(response: QlooAPIResponse): QlooRecommendations {
    return {
      similarMusic: response.recommendations.music?.map(item => 
        item.artist ? `${item.name} by ${item.artist}` : item.name
      ) || [],
      similarBooks: response.recommendations.books?.map(item => 
        item.author ? `"${item.title}" by ${item.author}` : item.title
      ) || [],
      similarFilms: response.recommendations.movies?.map(item => 
        item.year ? `${item.title} (${item.year})` : item.title
      ) || [],
      similarFashion: response.recommendations.fashion?.map(item => item.brand) || [],
      similarCuisines: response.recommendations.food?.map(item => 
        item.dish ? `${item.cuisine} - ${item.dish}` : item.cuisine
      ) || [],
      similarCities: response.recommendations.places?.map(item => 
        item.country ? `${item.city}, ${item.country}` : item.city
      ) || [],
      localPlaces: response.recommendations.local?.map(item => ({
        name: item.name,
        category: item.category,
        vibe: item.description,
      })) || [],
    };
  }

  private getEnhancedMockRecommendations(formData: FormData): QlooRecommendations {
    const preferences = formData.preferences.toLowerCase();
    
    // Analyze preferences for keywords to provide more relevant mock data
    const isIndie = preferences.includes('indie') || preferences.includes('alternative');
    const isVintage = preferences.includes('vintage') || preferences.includes('retro');
    const isMinimal = preferences.includes('minimal') || preferences.includes('clean');
    const isArtsy = preferences.includes('art') || preferences.includes('creative');
    const isJazz = preferences.includes('jazz') || preferences.includes('blues');
    const isElectronic = preferences.includes('electronic') || preferences.includes('techno');
    
    let mockData: QlooRecommendations = {
      similarMusic: [],
      similarBooks: [],
      similarFilms: [],
      similarFashion: [],
      similarCuisines: [],
      similarCities: [],
      localPlaces: []
    };

    if (isIndie || isArtsy) {
      mockData = {
        similarMusic: ['Phoebe Bridgers', 'Bon Iver', 'The National', 'Sufjan Stevens', 'Big Thief'],
        similarBooks: ['"Norwegian Wood" by Haruki Murakami', '"The Goldfinch" by Donna Tartt', '"Station Eleven" by Emily St. John Mandel'],
        similarFilms: ['Lost in Translation (2003)', 'Her (2013)', 'The Grand Budapest Hotel (2014)', 'Call Me By Your Name (2017)'],
        similarFashion: ['COS', 'Everlane', '& Other Stories', 'Acne Studios'],
        similarCuisines: ['New Nordic', 'Modern Korean', 'Japanese Kaiseki', 'Farm-to-table'],
        similarCities: ['Portland, Oregon', 'Edinburgh, Scotland', 'Copenhagen, Denmark', 'Montreal, Canada'],
        localPlaces: [
          { name: 'The Book Club Café', category: 'Bookstore Café', vibe: 'Cozy literary haven with vintage armchairs and locally roasted coffee' },
          { name: 'Analog Records & Coffee', category: 'Record Store', vibe: 'Vinyl browsing with artisanal coffee and listening stations' },
          { name: 'Gallery District Wine Bar', category: 'Wine Bar', vibe: 'Intimate space showcasing rotating local artists with natural wines' }
        ]
      };
    } else if (isVintage) {
      mockData = {
        similarMusic: ['Fleetwood Mac', 'The Velvet Underground', 'Joni Mitchell', 'David Bowie', 'Nick Drake'],
        similarBooks: ['"On the Road" by Jack Kerouac', '"The Bell Jar" by Sylvia Plath', '"Franny and Zooey" by J.D. Salinger'],
        similarFilms: ['Almost Famous (2000)', 'The Royal Tenenbaums (2001)', 'Midnight in Paris (2011)', 'Amélie (2001)'],
        similarFashion: ['Reformation', 'Realisation Par', 'Ganni', 'Staud'],
        similarCuisines: ['French Bistro', 'Italian Trattoria', 'Classic American', 'Mediterranean'],
        similarCities: ['Paris, France', 'Florence, Italy', 'San Francisco, California', 'Prague, Czech Republic'],
        localPlaces: [
          { name: 'The Vintage Rose', category: 'Vintage Shop', vibe: 'Curated 70s fashion and home goods in a converted Victorian house' },
          { name: 'Old World Bistro', category: 'French Restaurant', vibe: 'Candlelit tables and classic French fare with vinyl jazz playing' },
          { name: 'Retro Camera & Coffee', category: 'Café', vibe: 'Film photography meets specialty coffee with darkroom in the back' }
        ]
      };
    } else if (isJazz) {
      mockData = {
        similarMusic: ['Miles Davis', 'John Coltrane', 'Billie Holiday', 'Thelonious Monk', 'Esperanza Spalding'],
        similarBooks: ['"Jazz" by Langston Hughes', '"The Jazz History Tree" by Archie Shepp', '"Blue Note Records" by Richard Cook'],
        similarFilms: ['Whiplash (2014)', 'La La Land (2016)', 'Round Midnight (1986)', 'Bird (1988)'],
        similarFashion: ['Ralph Lauren', 'Brooks Brothers', 'J.Crew', 'Banana Republic'],
        similarCuisines: ['Southern Soul Food', 'New Orleans Creole', 'Classic American', 'French Bistro'],
        similarCities: ['New Orleans, Louisiana', 'New York City, New York', 'Chicago, Illinois', 'Paris, France'],
        localPlaces: [
          { name: 'Blue Note Lounge', category: 'Jazz Club', vibe: 'Intimate venue with live jazz nightly and craft cocktails' },
          { name: 'Vinyl & Bourbon', category: 'Bar', vibe: 'Extensive jazz collection with rare spirits and listening booths' },
          { name: 'The Cotton Club Café', category: 'Restaurant', vibe: 'Southern comfort food with live jazz brunch on weekends' }
        ]
      };
    } else if (isElectronic) {
      mockData = {
        similarMusic: ['Aphex Twin', 'Boards of Canada', 'Four Tet', 'Burial', 'Caribou'],
        similarBooks: ['"Neuromancer" by William Gibson', '"The Matrix" by Sophia Stewart', '"Ready Player One" by Ernest Cline'],
        similarFilms: ['Blade Runner 2049 (2017)', 'Ex Machina (2014)', 'Her (2013)', 'Tron: Legacy (2010)'],
        similarFashion: ['Stone Island', 'Y-3', 'Acronym', 'Nike ACG'],
        similarCuisines: ['Modern Japanese', 'Korean BBQ', 'Molecular Gastronomy', 'Fusion'],
        similarCities: ['Berlin, Germany', 'Tokyo, Japan', 'London, England', 'Amsterdam, Netherlands'],
        localPlaces: [
          { name: 'Frequency Club', category: 'Electronic Music Venue', vibe: 'Underground club with cutting-edge sound system and experimental DJs' },
          { name: 'Digital Café', category: 'Tech Café', vibe: 'Co-working space with VR stations and electronic music curation' },
          { name: 'Neon Ramen', category: 'Japanese Restaurant', vibe: 'Cyberpunk-inspired ramen shop with LED lighting and electronic beats' }
        ]
      };
    } else {
      // Default eclectic recommendations
      mockData = {
        similarMusic: ['Radiohead', 'Björk', 'Thom Yorke', 'FKA twigs', 'James Blake'],
        similarBooks: ['"The Seven Husbands of Evelyn Hugo" by Taylor Jenkins Reid', '"Circe" by Madeline Miller', '"The Midnight Library" by Matt Haig'],
        similarFilms: ['Parasite (2019)', 'Moonlight (2016)', 'Lady Bird (2017)', 'The Shape of Water (2017)'],
        similarFashion: ['Zara', 'Mango', 'Arket', 'Weekday'],
        similarCuisines: ['Fusion', 'Modern Asian', 'Contemporary American', 'Global Street Food'],
        similarCities: ['Berlin, Germany', 'Barcelona, Spain', 'Seoul, South Korea', 'Mexico City, Mexico'],
        localPlaces: [
          { name: 'Cultural Fusion Eatery', category: 'Restaurant', vibe: 'Global flavors in artistic atmosphere with rotating local art exhibitions' },
          { name: 'The Creative Collective', category: 'Co-working Space', vibe: 'Community hub for artists and makers with event space and café' },
          { name: 'Eclectic Finds Market', category: 'Market', vibe: 'Curated goods from around the world with live music on weekends' }
        ]
      };
    }

    // Add location-specific recommendations if provided
    if (formData.location) {
      mockData.localPlaces = this.getLocationSpecificPlaces(formData.location);
    }

    return mockData;
  }

  private getLocationSpecificPlaces(location: string): Array<{name: string, category: string, vibe: string}> {
    const locationLower = location.toLowerCase();
    
    if (locationLower.includes('brooklyn') || locationLower.includes('new york')) {
      return [
        { name: 'Prospect Heights Books', category: 'Bookstore', vibe: 'Independent bookstore with author readings and rare finds' },
        { name: 'The Rooftop at 1 Hotel', category: 'Rooftop Bar', vibe: 'Sustainable cocktails with Manhattan skyline views' },
        { name: 'Smorgasburg', category: 'Food Market', vibe: 'Weekend food market with artisanal vendors and East River views' }
      ];
    } else if (locationLower.includes('san francisco') || locationLower.includes('sf')) {
      return [
        { name: 'City Lights Bookstore', category: 'Bookstore', vibe: 'Historic Beat Generation literary landmark in North Beach' },
        { name: 'The Mill', category: 'Coffee Shop', vibe: 'Artisanal coffee and toast in converted mill with community tables' },
        { name: 'SFMOMA Café', category: 'Museum Café', vibe: 'Modern art-inspired dining with rotating exhibitions' }
      ];
    } else if (locationLower.includes('london')) {
      return [
        { name: 'Sketch', category: 'Restaurant', vibe: 'Avant-garde dining in pink pod-like booths with Michelin stars' },
        { name: 'Daunt Books', category: 'Bookstore', vibe: 'Travel-focused bookstore in stunning Edwardian setting' },
        { name: 'The Shard Bar', category: 'Cocktail Bar', vibe: 'Sky-high cocktails with panoramic city views from level 52' }
      ];
    }
    
    // Default local places for other locations
    return [
      { name: 'Local Artisan Café', category: 'Coffee Shop', vibe: 'Community gathering spot with local art and fair-trade coffee' },
      { name: 'The Corner Bookshop', category: 'Bookstore', vibe: 'Curated selection with cozy reading nooks and author events' },
      { name: 'Farm Table Restaurant', category: 'Restaurant', vibe: 'Seasonal menu featuring local ingredients and craft cocktails' }
    ];
  }
}

export const qlooService = new QlooService();