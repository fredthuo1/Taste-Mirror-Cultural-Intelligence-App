import { QlooRecommendations, FormData } from '../types';

// Qloo API service for cultural taste intelligence
class QlooService {
  private apiKey: string | null = null;
  private baseUrl = 'https://api.qloo.com/v1';

  constructor() {
    // In a real implementation, this would come from environment variables
    this.apiKey = import.meta.env.VITE_QLOO_API_KEY || null;
  }

  async getRecommendations(formData: FormData): Promise<QlooRecommendations> {
    // For demo purposes, we'll simulate Qloo API responses
    // In production, this would make actual API calls to Qloo
    
    if (!this.apiKey) {
      return this.getMockRecommendations(formData);
    }

    try {
      // This would be the actual Qloo API implementation
      const response = await this.callQlooAPI(formData);
      return this.parseQlooResponse(response);
    } catch (error) {
      console.warn('Qloo API unavailable, using mock data:', error);
      return this.getMockRecommendations(formData);
    }
  }

  private async callQlooAPI(formData: FormData): Promise<any> {
    // Actual Qloo API call would go here
    // This is a placeholder for the real implementation
    throw new Error('Qloo API integration pending');
  }

  private parseQlooResponse(response: any): QlooRecommendations {
    // Parse actual Qloo API response
    return {
      similarMusic: response.music || [],
      similarBooks: response.books || [],
      similarFilms: response.films || [],
      similarFashion: response.fashion || [],
      similarCuisines: response.cuisines || [],
      similarCities: response.cities || [],
      localPlaces: response.localPlaces || []
    };
  }

  private getMockRecommendations(formData: FormData): QlooRecommendations {
    // Enhanced mock data based on user preferences
    const preferences = formData.preferences.toLowerCase();
    
    // Analyze preferences for keywords to provide more relevant mock data
    const isIndie = preferences.includes('indie') || preferences.includes('alternative');
    const isVintage = preferences.includes('vintage') || preferences.includes('retro');
    const isMinimal = preferences.includes('minimal') || preferences.includes('clean');
    const isArtsy = preferences.includes('art') || preferences.includes('creative');
    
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
        similarMusic: ['Phoebe Bridgers', 'Bon Iver', 'The National', 'Sufjan Stevens'],
        similarBooks: ['Norwegian Wood by Haruki Murakami', 'The Goldfinch by Donna Tartt', 'Station Eleven by Emily St. John Mandel'],
        similarFilms: ['Lost in Translation', 'Her', 'The Grand Budapest Hotel', 'Call Me By Your Name'],
        similarFashion: ['COS', 'Everlane', '& Other Stories', 'Acne Studios'],
        similarCuisines: ['New Nordic', 'Modern Korean', 'Japanese Kaiseki', 'Farm-to-table'],
        similarCities: ['Portland, Oregon', 'Edinburgh, Scotland', 'Copenhagen, Denmark', 'Montreal, Canada'],
        localPlaces: [
          { name: 'The Book Club Café', category: 'Bookstore Café', vibe: 'Cozy literary haven with vintage armchairs' },
          { name: 'Analog Records & Coffee', category: 'Record Store', vibe: 'Vinyl browsing with artisanal coffee' },
          { name: 'Gallery District Wine Bar', category: 'Wine Bar', vibe: 'Intimate space showcasing local artists' }
        ]
      };
    } else if (isVintage) {
      mockData = {
        similarMusic: ['Fleetwood Mac', 'The Velvet Underground', 'Joni Mitchell', 'David Bowie'],
        similarBooks: ['On the Road by Jack Kerouac', 'The Bell Jar by Sylvia Plath', 'Franny and Zooey by J.D. Salinger'],
        similarFilms: ['Almost Famous', 'The Royal Tenenbaums', 'Midnight in Paris', 'Amélie'],
        similarFashion: ['Reformation', 'Realisation Par', 'Ganni', 'Staud'],
        similarCuisines: ['French Bistro', 'Italian Trattoria', 'Classic American', 'Mediterranean'],
        similarCities: ['Paris, France', 'Florence, Italy', 'San Francisco, California', 'Prague, Czech Republic'],
        localPlaces: [
          { name: 'The Vintage Rose', category: 'Vintage Shop', vibe: 'Curated 70s fashion and home goods' },
          { name: 'Old World Bistro', category: 'French Restaurant', vibe: 'Candlelit tables and classic French fare' },
          { name: 'Retro Camera & Coffee', category: 'Café', vibe: 'Film photography meets specialty coffee' }
        ]
      };
    } else if (isMinimal) {
      mockData = {
        similarMusic: ['Nils Frahm', 'Ólafur Arnalds', 'Max Richter', 'Kiasmos'],
        similarBooks: ['The Alchemist by Paulo Coelho', 'Siddhartha by Hermann Hesse', 'The Art of Not Being Governed'],
        similarFilms: ['Drive', 'Blade Runner 2049', 'Ex Machina', 'Arrival'],
        similarFashion: ['Uniqlo', 'Muji', 'Lemaire', 'The Row'],
        similarCuisines: ['Japanese', 'Scandinavian', 'Modern European', 'Plant-based'],
        similarCities: ['Tokyo, Japan', 'Stockholm, Sweden', 'Zurich, Switzerland', 'Melbourne, Australia'],
        localPlaces: [
          { name: 'Zen Garden Tea House', category: 'Tea House', vibe: 'Minimalist space for mindful tea ceremony' },
          { name: 'White Space Gallery', category: 'Art Gallery', vibe: 'Clean lines showcasing contemporary art' },
          { name: 'The Quiet Kitchen', category: 'Restaurant', vibe: 'Farm-to-table dining in serene setting' }
        ]
      };
    } else {
      // Default eclectic recommendations
      mockData = {
        similarMusic: ['Radiohead', 'Björk', 'Thom Yorke', 'FKA twigs'],
        similarBooks: ['The Seven Husbands of Evelyn Hugo', 'Circe by Madeline Miller', 'The Midnight Library'],
        similarFilms: ['Parasite', 'Moonlight', 'Lady Bird', 'The Shape of Water'],
        similarFashion: ['Zara', 'Mango', 'Arket', 'Weekday'],
        similarCuisines: ['Fusion', 'Modern Asian', 'Contemporary American', 'Global Street Food'],
        similarCities: ['Berlin, Germany', 'Barcelona, Spain', 'Seoul, South Korea', 'Mexico City, Mexico'],
        localPlaces: [
          { name: 'Cultural Fusion Eatery', category: 'Restaurant', vibe: 'Global flavors in artistic atmosphere' },
          { name: 'The Creative Collective', category: 'Co-working Space', vibe: 'Community hub for artists and makers' },
          { name: 'Eclectic Finds Market', category: 'Market', vibe: 'Curated goods from around the world' }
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
        { name: 'Prospect Heights Books', category: 'Bookstore', vibe: 'Independent bookstore with author readings' },
        { name: 'The Rooftop at 1 Hotel', category: 'Rooftop Bar', vibe: 'Sustainable cocktails with Manhattan views' },
        { name: 'Smorgasburg', category: 'Food Market', vibe: 'Weekend food market with artisanal vendors' }
      ];
    } else if (locationLower.includes('san francisco') || locationLower.includes('sf')) {
      return [
        { name: 'City Lights Bookstore', category: 'Bookstore', vibe: 'Historic Beat Generation literary landmark' },
        { name: 'The Mill', category: 'Coffee Shop', vibe: 'Artisanal coffee and toast in converted mill' },
        { name: 'SFMOMA Café', category: 'Museum Café', vibe: 'Modern art-inspired dining experience' }
      ];
    } else if (locationLower.includes('london')) {
      return [
        { name: 'Sketch', category: 'Restaurant', vibe: 'Avant-garde dining in pink pod-like booths' },
        { name: 'Daunt Books', category: 'Bookstore', vibe: 'Travel-focused bookstore in Edwardian setting' },
        { name: 'The Shard Bar', category: 'Cocktail Bar', vibe: 'Sky-high cocktails with panoramic city views' }
      ];
    }
    
    // Default local places for other locations
    return [
      { name: 'Local Artisan Café', category: 'Coffee Shop', vibe: 'Community gathering spot with local art' },
      { name: 'The Corner Bookshop', category: 'Bookstore', vibe: 'Curated selection with cozy reading nooks' },
      { name: 'Farm Table Restaurant', category: 'Restaurant', vibe: 'Seasonal menu featuring local ingredients' }
    ];
  }
}

export const qlooService = new QlooService();