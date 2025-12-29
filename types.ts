
export interface Relic {
  id: string;
  name: string;
  saint: string;
  location: string;
  city: string;
  coordinates: { lat: number; lng: number }; 
  description: string;
  century: string;
  category: 'Major' | 'Minor' | 'Apparition' | 'Discovery' | 'EucharisticMiracle' | 'Incorruptible';
  imageUrl: string;
}

export interface RelicHistory {
  history: string;
  miracles: string;
  pilgrimageInfo: string;
}
