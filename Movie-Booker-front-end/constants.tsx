
import { Movie, User, Promotion, Role, MPAA_RATING, AgeCategory } from './types';

export const MOVIES_DATA: Movie[] = [
  {
    id: 'm1',
    title: 'Dune: Part Two',
    category: ['Sci-Fi', 'Adventure', 'Action'],
    cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson'],
    director: 'Denis Villeneuve',
    producer: 'Mary Parent',
    synopsis: 'Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
    reviews: [{ author: 'Critico', content: 'A cinematic masterpiece.' }],
    posterUrl: 'https://picsum.photos/seed/dune2/400/600',
    trailerUrl: 'https://www.youtube.com/embed/U2Qp5pL3ovA',
    rating: MPAA_RATING.PG13,
    durationMinutes: 166,
    releaseDate: '2024-03-01',
    showtimes: [
      { id: 'st1', auditorium: 1, time: '2024-10-26T18:00:00', bookedSeats: ['C5', 'C6', 'D5'] },
      { id: 'st2', auditorium: 2, time: '2024-10-26T21:00:00', bookedSeats: ['A1', 'A2'] },
    ],
  },
  {
    id: 'm2',
    title: 'Oppenheimer',
    category: ['Biography', 'Drama', 'History'],
    cast: ['Cillian Murphy', 'Emily Blunt', 'Matt Damon'],
    director: 'Christopher Nolan',
    producer: 'Emma Thomas',
    synopsis: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
    reviews: [{ author: 'FilmFan', content: 'Intense and unforgettable.' }],
    posterUrl: 'https://picsum.photos/seed/oppenheimer/400/600',
    trailerUrl: 'https://www.youtube.com/embed/uYPbbksJxIg',
    rating: MPAA_RATING.R,
    durationMinutes: 180,
    releaseDate: '2023-07-21',
    showtimes: [
      { id: 'st3', auditorium: 3, time: '2024-10-26T19:30:00', bookedSeats: [] },
      { id: 'st4', auditorium: 1, time: '2024-10-26T22:00:00', bookedSeats: ['F8', 'F9', 'F10'] },
    ],
  },
   {
    id: 'm4',
    title: 'Toy Story',
    category: ['Animation', 'Adventure', 'Comedy'],
    cast: ['Tom Hanks', 'Tim Allen', 'Don Rickles'],
    director: 'John Lasseter',
    producer: 'Bonnie Arnold',
    synopsis: 'A cowboy doll is profoundly threatened and jealous when a new spaceman figure supplants him as top toy in a boy\'s room.',
    reviews: [{ author: 'Nostalgia Critic', content: 'An instant classic that redefined animation.' }],
    posterUrl: 'https://picsum.photos/seed/toystory/400/600',
    trailerUrl: 'https://www.youtube.com/embed/KYz2wyBy3kc',
    rating: MPAA_RATING.G,
    durationMinutes: 81,
    releaseDate: '1995-11-22',
    showtimes: [
      { id: 'st5', auditorium: 4, time: '2024-10-26T14:00:00', bookedSeats: ['B2', 'B3'] },
      { id: 'st6', auditorium: 4, time: '2024-10-26T16:30:00', bookedSeats: [] },
    ],
  },
  {
    id: 'm3',
    title: 'The Super Mario Bros. Movie',
    category: ['Animation', 'Adventure', 'Comedy'],
    cast: ['Chris Pratt', 'Anya Taylor-Joy', 'Jack Black'],
    director: 'Aaron Horvath',
    producer: 'Chris Meledandri',
    synopsis: 'A plumber named Mario travels through an underground labyrinth with his brother, Luigi, trying to save a captured princess.',
    reviews: [{ author: 'GamerGeek', content: 'A fun ride for fans!' }],
    posterUrl: 'https://picsum.photos/seed/mario/400/600',
    trailerUrl: 'https://www.youtube.com/embed/TnGl01FkMMo',
    rating: MPAA_RATING.PG,
    durationMinutes: 92,
    releaseDate: '2025-04-05', // Coming soon
    showtimes: [],
  },
];

export const USERS_DATA: User[] = [
  {
    id: 'u1',
    email: 'admin@cinebook.pro',
    name: 'Dr. Vance',
    phone: '123-456-7890',
    role: Role.ADMIN,
    subscribedToPromotions: true,
    bookings: [],
  },
  {
    id: 'u2',
    email: 'user@example.com',
    name: 'John Doe',
    phone: '098-765-4321',
    role: Role.USER,
    subscribedToPromotions: false,
    bookings: [],
    paymentMethods: [
        { id: 'pm1', cardType: 'Visa', cardNumber: '1111', expirationDate: '12/25' }
    ],
    address: { street: '123 Movie Ln', city: 'Cinetown', state: 'CA', zipCode: '90210' }
  },
];

export const PROMOTIONS_DATA: Promotion[] = [
  { id: 'p1', code: 'FALL20', description: '20% off for the fall season!', discountPercentage: 20 },
  { id: 'p2', code: 'WEEKDAY15', description: '15% off on weekday shows.', discountPercentage: 15 },
];

export const TICKET_PRICES: Record<AgeCategory, number> = {
  [AgeCategory.CHILD]: 8.50,
  [AgeCategory.ADULT]: 14.00,
  [AgeCategory.SENIOR]: 9.50,
};

export const ONLINE_BOOKING_FEE = 1.50;
export const SALES_TAX_RATE = 0.07; // 7%