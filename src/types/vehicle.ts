export interface Route {
  id: string;
  name: string;
  start: [number, number];
  end: [number, number];
  color: string;
  distance: number;
  duration: number;
  coordinates: [number, number][];
}

export interface Vehicle {
  id: string;
  routeId: string;
  name: string;
  currentPosition: [number, number];
  progress: number;
  speed: number;
  eta: Date;
  status: 'moving' | 'stopped' | 'arrived';
  color: string;
}
