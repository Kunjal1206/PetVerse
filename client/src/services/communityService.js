import api from './api';

const STORAGE_KEY = 'petverse_happy_tails_stories';

export const DEFAULT_STORIES = [
  {
    id: 'story-uuid-1',
    author_name: 'Neha & Aryan Sharma',
    author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Chandigarh',
    pet_name: 'Leo',
    pet_breed: 'Indie Dog',
    shelter_name: 'Chandigarh Animal Welfare',
    adopted_date: 'October 2025',
    title: 'From street survivor to our little shadow!',
    content:
      "When we brought Leo home from the shelter, he was terrified of doorways and loud footsteps. Eight months later, he owns the sofa and won't sleep without his plush yellow duck. Adopting an Indie was the single best decision we ever made.",
    category: 'Before & After Transformations',
    tags: ['#IndieLove', '#GotchaDay', '#AdoptDontShop'],
    before_image_url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=700',
    after_image_url: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=700',
    likes: 184,
    user_has_liked: false,
    comments: [
      { id: 'c1', user_name: 'Priya P.', comment: 'Such an incredible transformation! Look at those bright, confident eyes.', created_at: '2 hours ago' },
      { id: 'c2', user_name: 'Rahul S.', comment: 'Indie dogs really have the biggest hearts once they feel safe!', created_at: '5 hours ago' }
    ],
    created_at: '2026-10-20T10:30:00Z'
  },
  {
    id: 'story-uuid-2',
    author_name: 'Priya Patel',
    author_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Bangalore',
    pet_name: 'Snowbell',
    pet_breed: 'Persian Mix Cat',
    shelter_name: 'Bangalore Pet Sanctuary',
    adopted_date: 'April 2026',
    title: 'Six months of patience turned a shy rescue into a purring cloud',
    content:
      'Snowbell was found malnourished with severely matted fur behind an Indiranagar market. After vet treatment and six months of home-cooked meals and brushing, she now greets every guest at the door and naps on my laptop during work calls.',
    category: 'Before & After Transformations',
    tags: ['#CatRescue', '#BangaloreCats', '#HappyTails'],
    before_image_url: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&q=80&w=700',
    after_image_url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=700',
    likes: 156,
    user_has_liked: false,
    comments: [
      { id: 'c3', user_name: 'Neha K.', comment: 'Her coat looks so shiny and healthy now! Great job Priya.', created_at: '1 day ago' }
    ],
    created_at: '2026-10-18T14:15:00Z'
  },
  {
    id: 'story-uuid-3',
    author_name: 'Rahul & Meera Verma',
    author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Delhi',
    pet_name: 'Sherlock',
    pet_breed: 'Indian Pariah Dog',
    shelter_name: 'Delhi Paws Haven',
    adopted_date: 'November 2024',
    title: 'Celebrating 2 Years of Joy with Our Highway Rescue!',
    content:
      'Rescued near the Gurgaon expressway at 4 months old. The PetVerse AI Match quiz paired us with Sherlock because of our morning running routine. Two years later, he has completed three 5K charity runs with us and never misses a morning cuddle.',
    category: 'Adoption Milestones',
    tags: ['#2YearGotchaDay', '#DelhiPaws', '#IndiePride'],
    before_image_url: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&q=80&w=700',
    after_image_url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=700',
    likes: 219,
    user_has_liked: false,
    comments: [
      { id: 'c4', user_name: 'Siddharth R.', comment: 'Happy 2nd Gotcha Day Sherlock! What an inspiring story.', created_at: '3 hours ago' }
    ],
    created_at: '2026-10-22T09:00:00Z'
  },
  {
    id: 'story-uuid-4',
    author_name: 'Amit Joshi',
    author_avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Mumbai',
    pet_name: 'Peanut',
    pet_breed: 'Indie Pup (Tripawd)',
    shelter_name: 'Mumbai Hope Rescue',
    adopted_date: 'July 2026',
    title: 'Walking again with wheels, hydrotherapy, and endless spirit!',
    content:
      'Peanut arrived at Mumbai Hope Rescue with spinal nerve trauma after a monsoon road accident. With custom front-wheel support and physiotherapy, he zooms across Juhu Beach every Sunday morning faster than most four-legged pups!',
    category: 'Before & After Transformations',
    tags: ['#SpecialNeedsDog', '#MumbaiRescues', '#MiraclePup'],
    before_image_url: 'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?auto=format&fit=crop&q=80&w=700',
    after_image_url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&q=80&w=700',
    likes: 274,
    user_has_liked: false,
    comments: [
      { id: 'c5', user_name: 'Kriti M.', comment: 'Tears of joy reading this. Thank you for giving Peanut a fighting chance!', created_at: '6 hours ago' }
    ],
    created_at: '2026-10-24T17:45:00Z'
  },
  {
    id: 'story-uuid-5',
    author_name: 'Siddharth & Kavya Rao',
    author_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Pune',
    pet_name: 'Barnaby',
    pet_breed: 'Senior Golden Retriever Mix (8 yrs)',
    shelter_name: 'Pune Animal Rescue',
    adopted_date: 'January 2026',
    title: 'Why adopting an 8-year-old senior dog brought peace to our home',
    content:
      'Everyone passes by senior kennels looking for puppies, but Barnaby already knew house manners, sleeps peacefully beside my parents, and has the gentlest soul. Senior dogs love with a gratitude you can feel every single day.',
    category: 'Senior Dogs & Cats',
    tags: ['#AdoptASenior', '#GoldenOldies', '#PunePets'],
    before_image_url: null,
    after_image_url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=700',
    likes: 138,
    user_has_liked: false,
    comments: [],
    created_at: '2026-10-16T11:20:00Z'
  },
  {
    id: 'story-uuid-6',
    author_name: 'Ananya Deshmukh',
    author_avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Hyderabad',
    pet_name: 'Mochi & Boba',
    pet_breed: 'Bonded Tabby Kittens',
    shelter_name: 'Hyderabad Happy Tails',
    adopted_date: 'August 2026',
    title: 'Double the whiskers, zero boredom! Our bonded kitten twins',
    content:
      'We originally planned to adopt just one kitten, but seeing Mochi and Boba curled up together at the shelter melted our hearts. Having a sibling pair keeps them entertained all afternoon while we work from home.',
    category: 'Puppies & Kittens',
    tags: ['#BondedPair', '#KittensOfIndia', '#TwoIsBetter'],
    before_image_url: null,
    after_image_url: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=700',
    likes: 112,
    user_has_liked: false,
    comments: [
      { id: 'c6', user_name: 'Aarav T.', comment: 'Adopting bonded pairs is the best advice for new cat parents!', created_at: '2 days ago' }
    ],
    created_at: '2026-10-14T16:10:00Z'
  },
  {
    id: 'story-uuid-7',
    author_name: 'Rohan Malhotra',
    author_avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Jaipur',
    pet_name: 'Biscoot',
    pet_breed: 'Indie Puppy (4 months)',
    shelter_name: 'Jaipur Royal Paws',
    adopted_date: 'September 2026',
    title: 'First month home: following the 3-3-3 rule changed everything',
    content:
      'The first three days Biscoot hid under our dining table. Using the 3-3-3 guide on PetVerse, we gave him quiet space and positive reinforcement treats. By week three, he learned sit, stay, and wait before his evening kibble!',
    category: 'Puppies & Kittens',
    tags: ['#333Rule', '#PuppyTraining', '#JaipurIndie'],
    before_image_url: null,
    after_image_url: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&q=80&w=700',
    likes: 94,
    user_has_liked: false,
    comments: [],
    created_at: '2026-10-12T12:00:00Z'
  },
  {
    id: 'story-uuid-8',
    author_name: 'Dr. Kavita Nair',
    author_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Delhi',
    pet_name: 'Ginger',
    pet_breed: 'Senior Ginger Tabby (10 yrs)',
    shelter_name: 'Delhi Paws Haven',
    adopted_date: 'October 2025',
    title: '1-Year Gotcha Day for our 10-year-old gentleman!',
    content:
      'Ginger spent nearly a year waiting at the shelter after his previous elderly owner passed away. Today marks 365 days of sunny window naps, vet-checked renal health, and gentle companionship in our quiet apartment.',
    category: 'Senior Dogs & Cats',
    tags: ['#SeniorCatClub', '#GotchaDay', '#ForeverHome'],
    before_image_url: null,
    after_image_url: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&q=80&w=700',
    likes: 165,
    user_has_liked: false,
    comments: [],
    created_at: '2026-10-10T08:45:00Z'
  },
  {
    id: 'story-uuid-9',
    author_name: 'Vikram & Tara Sengupta',
    author_avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: 'Bangalore',
    pet_name: 'Coco',
    pet_breed: 'Cocker Spaniel Mix',
    shelter_name: 'Bangalore Pet Sanctuary',
    adopted_date: 'October 2023',
    title: '3 Years Strong: How PetVerse Reminders Kept Coco Healthy Through Three Monsoons',
    content:
      'Happy 3rd adoption anniversary to our curly-eared sweetheart! Between automated annual Rabies reminders and trusted cage-free homestays whenever we visit family, caring for Coco has been completely worry-free.',
    category: 'Adoption Milestones',
    tags: ['#3YearsAdopted', '#HealthyPets', '#CageFreeCare'],
    before_image_url: null,
    after_image_url: 'https://images.unsplash.com/photo-1588943211346-0908a1fb0b01?auto=format&fit=crop&q=80&w=700',
    likes: 128,
    user_has_liked: false,
    comments: [],
    created_at: '2026-10-05T18:30:00Z'
  }
];

const getStoredStories = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STORIES));
      return DEFAULT_STORIES;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_STORIES;
  }
};

const saveStoredStories = (stories) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stories));
  } catch (err) {
    console.warn('Could not persist stories locally:', err);
  }
};

export const getStories = async ({ category = 'All Stories', sort = 'most_liked' } = {}) => {
  let stories;
  try {
    const response = await api.get('/community/stories', { params: { category, sort } });
    if (Array.isArray(response.data) && response.data.length > 0) {
      stories = response.data;
    } else {
      stories = getStoredStories();
    }
  } catch {
    stories = getStoredStories();
  }

  let filtered = [...stories];
  if (category && category !== 'All Stories') {
    filtered = filtered.filter(
      (s) => s.category && s.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (sort === 'most_liked') {
    filtered.sort((a, b) => (b.likes || 0) - (a.likes || 0));
  } else {
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  return filtered;
};

export const getStoryById = async (storyId) => {
  const local = getStoredStories();
  const localMatch = local.find((s) => s.id === storyId);
  try {
    const response = await api.get(`/community/stories/${storyId}`);
    if (response.data && response.data.id) {
      return localMatch
        ? {
            ...response.data,
            likes: localMatch.likes ?? response.data.likes,
            user_has_liked: localMatch.user_has_liked ?? response.data.user_has_liked,
            comments:
              (localMatch.comments?.length || 0) > (response.data.comments?.length || 0)
                ? localMatch.comments
                : response.data.comments
          }
        : response.data;
    }
  } catch {
    // Fall back cleanly to local stored stories
  }
  return localMatch || null;
};

export const createStory = async (storyData) => {
  const tags = Array.isArray(storyData.tags)
    ? storyData.tags
    : typeof storyData.tags === 'string' && storyData.tags.trim()
    ? storyData.tags
        .split(',')
        .map((t) => (t.trim().startsWith('#') ? t.trim() : `#${t.trim()}`))
        .filter((t) => t !== '#')
    : ['#HappyTails', '#AdoptDontShop'];

  const localStory = {
    id: `story-local-${Date.now()}`,
    author_name: storyData.author_name || 'PetVerse Adopter',
    author_avatar:
      storyData.author_avatar ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: storyData.city || 'Delhi NCR',
    pet_name: storyData.pet_name,
    pet_breed: storyData.pet_breed || 'Indie Companion',
    shelter_name: storyData.shelter_name || 'Verified Rescue Shelter',
    adopted_date: storyData.adopted_date || 'Recently Adopted',
    title: storyData.title,
    content: storyData.content,
    category: storyData.category || 'Before & After Transformations',
    tags,
    before_image_url: storyData.before_image_url || null,
    after_image_url:
      storyData.after_image_url ||
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=700',
    likes: 1,
    user_has_liked: true,
    comments: [],
    created_at: new Date().toISOString()
  };

  try {
    const response = await api.post('/community/stories', storyData);
    const created = response.data;
    const current = getStoredStories();
    saveStoredStories([created, ...current]);
    return created;
  } catch {
    const current = getStoredStories();
    saveStoredStories([localStory, ...current]);
    return localStory;
  }
};

export const toggleStoryLike = async (storyId) => {
  const current = getStoredStories();
  const updatedList = current.map((s) => {
    if (s.id !== storyId) return s;
    const liked = !s.user_has_liked;
    return {
      ...s,
      user_has_liked: liked,
      likes: Math.max(0, (s.likes || 0) + (liked ? 1 : -1))
    };
  });
  saveStoredStories(updatedList);

  try {
    const response = await api.post(`/community/stories/${storyId}/like`);
    return response.data;
  } catch {
    return updatedList.find((s) => s.id === storyId);
  }
};

export const addStoryComment = async (storyId, { comment, user_name }) => {
  const newComment = {
    id: `c-${Date.now()}`,
    user_name: user_name || 'PetVerse Member',
    comment,
    created_at: 'Just now'
  };

  const current = getStoredStories();
  const updatedList = current.map((s) => {
    if (s.id !== storyId) return s;
    return {
      ...s,
      comments: [...(s.comments || []), newComment]
    };
  });
  saveStoredStories(updatedList);

  try {
    const response = await api.post(`/community/stories/${storyId}/comment`, {
      comment,
      user_name
    });
    return response.data;
  } catch {
    return newComment;
  }
};
