import { UserIdentity, AppConfig } from './types';

export const SUB_IDENTITIES: Record<UserIdentity, string[]> = {
  Student: ['School student', 'College student', 'JEE Aspirant', 'NEET Aspirant', 'UPSC Aspirant', 'CA Aspirant', 'Other'],
  'Exam aspirant': ['UPSC Civil Services', 'SSC CGL', 'Bank PO / Clerk', 'GATE / ESE', 'State PCS', 'Other'],
  Freelancer: ['Web Developer', 'App Developer', 'Video Editor', 'Graphic Designer', 'Content Writer', 'Social Media Manager', 'Motion Designer', 'Other'],
  'Content creator': ['YouTuber', 'Instagram Creator', 'Reels Editor', 'Blogger / Substack', 'Podcaster', 'Indie Artist', 'Other'],
  Professional: ['Software Engineer', 'Product Manager', 'Consultant', 'Designer', 'Marketing Exec', 'Data Analyst', 'HR Specialist', 'Other'],
  Gamer: ['Mobile Gamer (BGMI/FreeFire)', 'PC/Console Gamer', 'Streamer', 'Esports Athlete', 'Casual Gamer'],
  Parent: ['Work-from-Home Parent', 'Stay-at-Home Parent', 'Professional with kids', 'Other'],
  Other: ['General Focus', 'Digital Detox Practitioner', 'Freelance Learner'],
};

export interface HumorQuote {
  quote: string;
  author: string;
  category: string;
}

export const PRELOADED_QUOTES: HumorQuote[] = [
  {
    quote: "Aaj thoda zyada scroll ho gaya, but kal ka comeback solid ho sakta hai 😄",
    author: "Focus Bro",
    category: "general"
  },
  {
    quote: "Bas 25 min focus aur phir jo marzi kar lena. Cheat code hai ye!",
    author: "Shaktimaan",
    category: "general"
  },
  {
    quote: "Bhai, dimaag toh strong hai, bas phone ko thoda calm karte hain.",
    author: "Sasta Philosopher",
    category: "general"
  },
  {
    quote: "Instagram par reels dekhkar kisi ki Coding nahi seekhi jaati. Padhle!",
    author: "Your Senior",
    category: "Freelancer"
  },
  {
    quote: "UPSC pre niklega toh log puchenge. Reels scroll karne se sirf battery khtam hogi.",
    author: "Sharma Ji Ka Beta",
    category: "Exam aspirant"
  },
  {
    quote: "Sarkari naukri ki taiyari chal rahi hai ya WhatsApp status update ki?",
    author: "Chacha Chaudhary",
    category: "Exam aspirant"
  },
  {
    quote: "Client ko 'I am on it' bolke Netflix dekhna band karo bro. Bill kaise pay hoga?",
    author: "Senior Freelancer",
    category: "Freelancer"
  },
  {
    quote: "Trending audio pe thumke lagane se views aayenge, content improve karne se audience aayegi.",
    author: "Alakh Devta",
    category: "Content creator"
  },
  {
    quote: "Professional ho ke pro-crastinator ban gaye ho kya? Slack notification wait kar raha hai.",
    author: "HR Manager",
    category: "Professional"
  },
  {
    quote: "BGMI me 'Rush' karne ka dimaag padhai me lagao, toh next semester top karoge.",
    author: "Angry Papa",
    category: "Gamer"
  },
  {
    quote: "Bacche dekh rahe hain mummy-papa kitna phone chala rahe hain. Role model banna hai ya scroll model?",
    author: "Family Group Admin",
    category: "Parent"
  }
];

export const DISTRACTING_APPS: AppConfig[] = [
  {
    name: "Instagram",
    category: "Social Media",
    suggestedPrompt: "Bhai/Behen, please stop. Ek aur reel dekhne se Elon Musk ameer hoga, tu nahi. Chalo focus window me wapas!"
  },
  {
    name: "YouTube Shorts / Reels",
    category: "Video Streaming",
    suggestedPrompt: "Shorts ka loop maut ka kuan hai. Ek baar ghuse toh 2 ghante gayab. Niklo turant!"
  },
  {
    name: "BGMI / FreeFire",
    category: "Gaming",
    suggestedPrompt: "Chicken Dinner baad me kha lena, pehle thoda career ka dinner bana lo. Focus shuru karo!"
  },
  {
    name: "Netflix",
    category: "Entertainment",
    suggestedPrompt: "Next Episode dekhte-dekhte tumhari degree/career ka season finale ho jayega. Pause dabao!"
  },
  {
    name: "Twitter / X",
    category: "Social Media",
    suggestedPrompt: "Twitter par gyaan dene se ghar ka kharch nahi chalta. Padhai ya kaam karo, tabhi check milega."
  },
  {
    name: "WhatsApp",
    category: "Messaging",
    suggestedPrompt: "Wo blue tick tumhara career nahi banayenge. Chat off karo, focus zone me aao!"
  },
  {
    name: "Reddit",
    category: "Social Media",
    suggestedPrompt: "Sabhi subreddits ke paas answers hain, par tumhare exams/projects ke nahi. Padhne baitho!"
  },
  {
    name: "Facebook",
    category: "Social Media",
    suggestedPrompt: "Aunty aur Uncle logon ke posts baad me like karna. Focus karo, kaam bacha hai!"
  }
];

export const REFLECTION_QUESTIONS = [
  "Bhai, sach batana, abhi screen open kyu ki?",
  "Kya ye sachme urgent hai, ya bas dopamine ki bhook hai?",
  "Agle 20 min focus kar liya toh kya maza aayega?",
  "Mummy-Papa ki umeedon ko thoda aur scroll karein ya padhai shuru karein?",
  "Is task ko khatam karke jo sukoon milega, wo socha hai?"
];

export const FUNNY_HABIT_LABELS = {
  low: ["Sanskari Focus Student", "Discipline Master", "Ghar Ka Chirag"],
  medium: ["Chalta-Phirta Scroll Machine", "Moderate Dopamine Junkie", "Aadha Focus, Aadha Shorts"],
  high: ["Procrastination Champion", "Phone Se Vivah User", "Nirbhay Scroller", "UPSC Aspirant (but on Reels)"]
};
