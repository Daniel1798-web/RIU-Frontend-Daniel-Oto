export interface Hero {
  id: number;
  name: string;
  universe: string;
  image: string;
  roomPreference: 'Single' | 'Double' | 'Suite' | 'Deluxe';
  checkIn: Date;
  checkOut: Date;
  branch: string;
  description: string;
}
