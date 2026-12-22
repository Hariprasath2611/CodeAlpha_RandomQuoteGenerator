import type { Quote } from '../types/quote';

/**
 * Curated local collection of 60 meaningful quotes across four categories:
 * Motivation, Education, Inspiration, and Life.
 * Kept strictly separated from UI and business logic.
 */
export const LOCAL_QUOTES: readonly Quote[] = [
  // Motivation (15)
  {
    id: 'q-001',
    text: 'Start where you are. Use what you have. Do what you can.',
    author: 'Arthur Ashe',
    category: 'Motivation',
  },
  {
    id: 'q-002',
    text: 'Success is not final, failure is not fatal: it is the courage to continue that counts.',
    author: 'Winston Churchill',
    category: 'Motivation',
  },
  {
    id: 'q-003',
    text: 'The secret of getting ahead is getting started.',
    author: 'Mark Twain',
    category: 'Motivation',
  },
  {
    id: 'q-004',
    text: 'It does not matter how slowly you go as long as you do not stop.',
    author: 'Confucius',
    category: 'Motivation',
  },
  {
    id: 'q-005',
    text: 'Do not wait to strike till the iron is hot; but make it hot by striking.',
    author: 'William Butler Yeats',
    category: 'Motivation',
  },
  {
    id: 'q-006',
    text: 'Action is the foundational key to all success.',
    author: 'Pablo Picasso',
    category: 'Motivation',
  },
  {
    id: 'q-007',
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
    author: 'Will Durant',
    category: 'Motivation',
  },
  {
    id: 'q-008',
    text: 'Small daily improvements over time lead to stunning results.',
    author: 'Robin Sharma',
    category: 'Motivation',
  },
  {
    id: 'q-009',
    text: 'Discipline is the bridge between goals and accomplishment.',
    author: 'Jim Rohn',
    category: 'Motivation',
  },
  {
    id: 'q-010',
    text: 'You miss 100% of the shots you do not take.',
    author: 'Wayne Gretzky',
    category: 'Motivation',
  },
  {
    id: 'q-011',
    text: 'Energy and persistence conquer all things.',
    author: 'Benjamin Franklin',
    category: 'Motivation',
  },
  {
    id: 'q-012',
    text: 'Do the hard jobs first. The easy jobs will take care of themselves.',
    author: 'Dale Carnegie',
    category: 'Motivation',
  },
  {
    id: 'q-013',
    text: 'Setting goals is the first step in turning the invisible into the visible.',
    author: 'Tony Robbins',
    category: 'Motivation',
  },
  {
    id: 'q-014',
    text: 'What you do today can improve all your tomorrows.',
    author: 'Ralph Marston',
    category: 'Motivation',
  },
  {
    id: 'q-015',
    text: 'He who has a why to live can bear almost any how.',
    author: 'Friedrich Nietzsche',
    category: 'Motivation',
  },

  // Education (15)
  {
    id: 'q-016',
    text: 'Education is the most powerful weapon which you can use to change the world.',
    author: 'Nelson Mandela',
    category: 'Education',
  },
  {
    id: 'q-017',
    text: 'An investment in knowledge pays the best interest.',
    author: 'Benjamin Franklin',
    category: 'Education',
  },
  {
    id: 'q-018',
    text: 'The beautiful thing about learning is that no one can take it away from you.',
    author: 'B.B. King',
    category: 'Education',
  },
  {
    id: 'q-019',
    text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.',
    author: 'Mahatma Gandhi',
    category: 'Education',
  },
  {
    id: 'q-020',
    text: 'Tell me and I forget. Teach me and I remember. Involve me and I learn.',
    author: 'Xunzi',
    category: 'Education',
  },
  {
    id: 'q-021',
    text: 'Education is not the filling of a pail, but the lighting of a fire.',
    author: 'William Butler Yeats',
    category: 'Education',
  },
  {
    id: 'q-022',
    text: 'The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.',
    author: 'Brian Herbert',
    category: 'Education',
  },
  {
    id: 'q-023',
    text: 'Wisdom is not a product of schooling but of the lifelong attempt to acquire it.',
    author: 'Albert Einstein',
    category: 'Education',
  },
  {
    id: 'q-024',
    text: 'I am still learning.',
    author: 'Michelangelo',
    category: 'Education',
  },
  {
    id: 'q-025',
    text: 'The only true wisdom is in knowing you know nothing.',
    author: 'Socrates',
    category: 'Education',
  },
  {
    id: 'q-026',
    text: 'Curiosity is the wick in the candle of learning.',
    author: 'William Arthur Ward',
    category: 'Education',
  },
  {
    id: 'q-027',
    text: 'Develop a passion for learning. If you do, you will never cease to grow.',
    author: 'Anthony J. D’Angelo',
    category: 'Education',
  },
  {
    id: 'q-028',
    text: 'Change is the end result of all true learning.',
    author: 'Leo Buscaglia',
    category: 'Education',
  },
  {
    id: 'q-029',
    text: 'A reader lives a thousand lives before he dies. The person who never reads lives only one.',
    author: 'George R.R. Martin',
    category: 'Education',
  },
  {
    id: 'q-030',
    text: 'The purpose of education is to replace an empty mind with an open one.',
    author: 'Malcolm Forbes',
    category: 'Education',
  },

  // Inspiration (15)
  {
    id: 'q-031',
    text: 'Keep your face always toward the sunshine—and shadows will fall behind you.',
    author: 'Walt Whitman',
    category: 'Inspiration',
  },
  {
    id: 'q-032',
    text: 'Believe you can and you are halfway there.',
    author: 'Theodore Roosevelt',
    category: 'Inspiration',
  },
  {
    id: 'q-033',
    text: 'Turn your wounds into wisdom.',
    author: 'Oprah Winfrey',
    category: 'Inspiration',
  },
  {
    id: 'q-034',
    text: 'Act as if what you do makes a difference. It does.',
    author: 'William James',
    category: 'Inspiration',
  },
  {
    id: 'q-035',
    text: 'In the middle of every difficulty lies opportunity.',
    author: 'Albert Einstein',
    category: 'Inspiration',
  },
  {
    id: 'q-036',
    text: 'Everything you can imagine is real.',
    author: 'Pablo Picasso',
    category: 'Inspiration',
  },
  {
    id: 'q-037',
    text: 'Nothing will work unless you do.',
    author: 'Maya Angelou',
    category: 'Inspiration',
  },
  {
    id: 'q-038',
    text: 'What lies behind us and what lies before us are tiny matters compared to what lies within us.',
    author: 'Ralph Waldo Emerson',
    category: 'Inspiration',
  },
  {
    id: 'q-039',
    text: 'I have not failed. I have just found ten thousand ways that will not work.',
    author: 'Thomas Edison',
    category: 'Inspiration',
  },
  {
    id: 'q-040',
    text: 'Be yourself; everyone else is already taken.',
    author: 'Oscar Wilde',
    category: 'Inspiration',
  },
  {
    id: 'q-041',
    text: 'It is never too late to be what you might have been.',
    author: 'George Eliot',
    category: 'Inspiration',
  },
  {
    id: 'q-042',
    text: 'Go confidently in the direction of your dreams. Live the life you have imagined.',
    author: 'Henry David Thoreau',
    category: 'Inspiration',
  },
  {
    id: 'q-043',
    text: 'Darkness cannot drive out darkness: only light can do that. Hate cannot drive out hate: only love can do that.',
    author: 'Martin Luther King Jr.',
    category: 'Inspiration',
  },
  {
    id: 'q-044',
    text: 'No one can make you feel inferior without your consent.',
    author: 'Eleanor Roosevelt',
    category: 'Inspiration',
  },
  {
    id: 'q-045',
    text: 'The best way to predict the future is to invent it.',
    author: 'Alan Kay',
    category: 'Inspiration',
  },

  // Life (15)
  {
    id: 'q-046',
    text: 'Life is what happens to you while you are busy making other plans.',
    author: 'John Lennon',
    category: 'Life',
  },
  {
    id: 'q-047',
    text: 'In the end, it is not the years in your life that count. It is the life in your years.',
    author: 'Abraham Lincoln',
    category: 'Life',
  },
  {
    id: 'q-048',
    text: 'Simplicity is the ultimate sophistication.',
    author: 'Leonardo da Vinci',
    category: 'Life',
  },
  {
    id: 'q-049',
    text: 'Happiness depends upon ourselves.',
    author: 'Aristotle',
    category: 'Life',
  },
  {
    id: 'q-050',
    text: 'The unexamined life is not worth living.',
    author: 'Socrates',
    category: 'Life',
  },
  {
    id: 'q-051',
    text: 'Do not dwell in the past, do not dream of the future, concentrate the mind on the present moment.',
    author: 'Buddha',
    category: 'Life',
  },
  {
    id: 'q-052',
    text: 'Life is really simple, but we insist on making it complicated.',
    author: 'Confucius',
    category: 'Life',
  },
  {
    id: 'q-053',
    text: 'Peace comes from within. Do not seek it without.',
    author: 'Buddha',
    category: 'Life',
  },
  {
    id: 'q-054',
    text: 'To live is the rarest thing in the world. Most people exist, that is all.',
    author: 'Oscar Wilde',
    category: 'Life',
  },
  {
    id: 'q-055',
    text: 'We do not see things as they are, we see them as we are.',
    author: 'Anaïs Nin',
    category: 'Life',
  },
  {
    id: 'q-056',
    text: 'He who conquers himself is the mightiest warrior.',
    author: 'Confucius',
    category: 'Life',
  },
  {
    id: 'q-057',
    text: 'Kindness is a language which the deaf can hear and the blind can see.',
    author: 'Mark Twain',
    category: 'Life',
  },
  {
    id: 'q-058',
    text: 'It is not how much we have, but how much we enjoy, that makes happiness.',
    author: 'Charles Spurgeon',
    category: 'Life',
  },
  {
    id: 'q-059',
    text: 'You have power over your mind—not outside events. Realize this, and you will find strength.',
    author: 'Marcus Aurelius',
    category: 'Life',
  },
  {
    id: 'q-060',
    text: 'It is not the critic who counts; not the one who points out how the strong person stumbles. The credit belongs to the one who is actually in the arena, whose face is marred by dust and sweat and blood; who strives valiantly, who errs, and comes short again and again.',
    author: 'Theodore Roosevelt',
    category: 'Life',
  },
];
