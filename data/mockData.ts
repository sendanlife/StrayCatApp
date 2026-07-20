export interface Feeder {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  fullness: number; // 0 to 100
  isAvailable: boolean;
  lastUpdated: string;
}

export interface Post {
  id: string;
  author: string;
  avatar: string;
  image: string;
  content: string;
  likes: number;
  upvotes: number;
  downvotes: number;
  comments: number;
  timeAgo: string;
}

//generate feeders for an area
const area = (prefix: string, baseLat: number, baseLng: number, count: number, startId: number): Feeder[] => {
  const feeders: Feeder[] = [];
  const statuses = ['2 mins ago', '10 mins ago', '30 mins ago', '1 hour ago', '2 hours ago', '3 hours ago', '5 hours ago', '1 day ago'];
  for (let i = 0; i < count; i++) {
    const offsetLat = (Math.random() - 0.5) * 0.012;
    const offsetLng = (Math.random() - 0.5) * 0.012;
    const fullness = Math.floor(Math.random() * 101);
    feeders.push({
      id: String(startId + i),
      name: `${prefix} Feeder ${String.fromCharCode(65 + i)}`,
      latitude: baseLat + offsetLat,
      longitude: baseLng + offsetLng,
      fullness,
      isAvailable: Math.random() > 0.15, // 85% chance available
      lastUpdated: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }
  return feeders;
};

export const initialFeeders: Feeder[] = [
  // Bishan Park area (~10)
  ...area('Bishan Park', 1.3610, 103.8400, 10, 1),
  // Toa Payoh (~10)
  ...area('Toa Payoh', 1.3321, 103.8475, 10, 11),
  // Ang Mo Kio (~10)
  ...area('Ang Mo Kio', 1.3691, 103.8490, 10, 21),
  // Yishun (~10)
  ...area('Yishun', 1.4170, 103.8370, 10, 31),
  // Pasir Ris (~10)
  ...area('Pasir Ris', 1.3730, 103.9490, 10, 41),
  // East Coast Park (~10)
  ...area('East Coast', 1.3010, 103.9020, 10, 51),
  // Jurong (~10)
  ...area('Jurong', 1.3370, 103.7270, 10, 61),
  // Clementi (~10)
  ...area('Clementi', 1.3150, 103.7650, 10, 71),
  // Woodlands (~10)
  ...area('Woodlands', 1.4380, 103.7860, 10, 81),
  // Tampines (~10)
  ...area('Tampines', 1.3530, 103.9440, 10, 91),
  // Bukit Batok (~10)
  ...area('Bukit Batok', 1.3490, 103.7490, 10, 101),
  // Queenstown (~10)
  ...area('Queenstown', 1.2940, 103.7890, 10, 111),
];

export const initialPosts: Post[] = [
  {
    id: 'p1',
    author: 'LiewHuiShong',
    avatar: 'https://i.pravatar.cc/150?u=catlover',
    image: 'https://cataas.com/cat',
    content: 'spotted an ugly ass cat today!!! 😻🐈',
    likes: 124,
    upvotes: 4,
    downvotes: 245,
    comments: 12,
    timeAgo: '2 hours ago',
  },
  {
    id: 'p2',
    author: 'karissaGoh',
    avatar: 'https://i.pravatar.cc/150?u=admin',
    image: 'https://placekitten.com/600/401',
    content: 'i dont want to study so i refil the feeder.',
    likes: 89,
    upvotes: 8000,
    downvotes: 0,
    comments: 5,
    timeAgo: '5 hours ago',
  },
  {
    id: 'p3',
    author: 'Mustafa Shafik',
    avatar: 'https://i.pravatar.cc/150?u=rescuer',
    image: 'https://placekitten.com/601/400',
    content: 'allahu ak bar',
    likes: 56,
    upvotes: 30,
    downvotes: 1,
    comments: 3,
    timeAgo: '1 day ago',
  },
  {
    id: 'p4',
    author: 'Bong Si Kai',
    avatar: 'https://i.pravatar.cc/150?u=meow',
    image: 'https://placekitten.com/602/400',
    content: 'Im the real kitten 🥰',
    likes: 230,
    upvotes: 12022,
    downvotes: 0,
    comments: 28,
    timeAgo: '3 hours ago',
  },
  {
    id: 'p5',
    author: 'LordHaveMercy',
    avatar: 'https://i.pravatar.cc/150?u=volunteer',
    image: 'https://placekitten.com/603/401',
    content: ':(',
    likes: 178,
    upvotes: 95,
    downvotes: 1,
    comments: 15,
    timeAgo: '6 hours ago',
  },
];
