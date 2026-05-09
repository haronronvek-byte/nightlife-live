export interface Venue {

    id: string;

    name: string;

    description?: string;

    address?: string;

    city?: string;

    category?: string;

    image?: string;

    gallery?: string[];

    music?: string;

    musicGenres?: string[];

    tags?: string[];

    openingHours?: string;

    instagram?: string;

    website?: string;

    latitude?: number;

    longitude?: number;

    rating?: number;

    featured?: boolean;

    verified?: boolean;

    active?: boolean;

    venueId?: string;

    createdAt?: any;

    updatedAt?: any;

    location?: {
        latitude: number;
        longitude: number;
    };
}