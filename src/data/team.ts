/**
 * Agent roster for the "Meet the team" section.
 * To add an agent: add an entry here, then set VITE_LEADHUB_TOKEN_AGENT_<ID> in the environment
 * (id upper-cased, dashes → underscores; e.g. "jane-doe" → VITE_LEADHUB_TOKEN_AGENT_JANE_DOE).
 */
export interface TeamProfile {
  id: string;
  name: string;
  role: string;
  dreNumber: string;
  image?: string;
  objectPosition?: string;
  zillowUrl: string;
  bio: string[];
}

export const TEAM_PROFILES: TeamProfile[] = [
  {
    id: 'edwin-villalba',
    name: 'Edwin Villalba',
    role: 'Realtor',
    dreNumber: '02148576',
    image: '/edwin_vaillalbalara_headshot.png',
    objectPosition: 'center 12%',
    zillowUrl: 'https://www.zillow.com/profile/edwinkgrealtygroup',
    bio: [
      'I’m passionate about helping families achieve homeownership and making the real estate process as smooth and straightforward as possible. I work with first-time homebuyers, sellers, and investors, including those exploring down payment assistance programs. Whether buying, selling, or investing, I’m committed to providing the guidance, dedication, and support you deserve every step of the way.',
    ],
  },
  {
    id: 'ruben-mora-jr',
    name: 'Ruben Mora Jr.',
    role: 'Realtor',
    dreNumber: '02087898',
    image: 'https://photos.zillowstatic.com/fp/03d2545599ad01b9254b78f4d33a2863-h_l.jpg',
    zillowUrl: 'https://www.zillow.com/profile/Ruben%20Mora%20Jr',
    bio: [
      'I’m a dedicated and values-driven realtor committed to making your homeownership dreams a reality. With a passion for helping others, I prioritize transparency, integrity, and personalized service in every real estate transaction. I’m all about fostering relationships and creating positive experiences.',
      'With a strong moral compass, I aim to empower clients with the knowledge and support they need to confidently navigate the real estate journey.',
      'As your trusted realtor, I believe in open communication and have a client-centered mindset. Whether you’re a first-time homebuyer, an investor, or simply looking to upgrade, I’m here to guide you through the process.',
      'Let’s embark on this exciting journey together and get it done!',
    ],
  },
  {
    id: 'joseph-razo',
    name: 'Joseph Razo',
    role: 'Realtor',
    dreNumber: '01933396',
    image: 'https://photos.zillowstatic.com/fp/632fb161cc87591f52b389a23b8fd534-h_l.jpg',
    zillowUrl: 'https://www.zillow.com/profile/josephkgrealtygroup',
    bio: [
      'First and foremost, I am here to accomplish one thing: your family’s real estate objectives. Whether you are selling your home, buying for the first time, or looking for an investment property, I will be with you every step of the way.',
      'Integrity, tenacity, attention to detail, and a highly developed network of real estate professionals are how I will get the job done for you.',
      'Give me a call and let’s make your real estate intentions a reality.',
    ],
  },
  {
    id: 'jay-lopez',
    name: 'Jay Lopez',
    role: 'Realtor',
    dreNumber: '02162495',
    image: 'https://photos.zillowstatic.com/fp/442f736b153bcb5c29b5602fa844f113-h_l.jpg',
    zillowUrl: 'https://www.zillow.com/profile/juana857',
    bio: [
      'My name is Jay Lopez, and I am thrilled to be your real estate agent! My goal is to give you the best experience possible as you embark on this new journey. I pride myself on giving you the best customer service as I use my expertise in this industry to help fulfill all your wants and needs. I take pride in working all over Southern California because there is no other place out there like it. I will reside here for as long as I live.',
      'I enjoy hanging out with my son and family during my free time. I also love watching sports, traveling, and working out.',
      'I look forward to working with you as a team!',
    ],
  },
  {
    id: 'vanessa-corona',
    name: 'Vanessa Corona',
    role: 'Realtor',
    dreNumber: '01705594',
    image: 'https://photos.zillowstatic.com/fp/9122a6dbf4108492a3517e691e7b4d5d-h_l.jpg',
    zillowUrl: 'https://www.zillow.com/profile/Vanessa%20V%20Corona',
    bio: ['More Than Real Estate. Building Futures. With over 20 years of experience in the mortgage and real estate industry, I have built my career around one purpose: helping families achieve homeownership, build equity, and create lasting financial opportunities for future generations. My journey began in the mortgage industry, where I developed a deep understanding of home financing and the importance of making smart financial decisions. As my passion for helping people grew, I expanded into real estate, allowing me to bring together both sides of the homeownership journey. But my passion for this industry goes beyond business. It comes from my own story. I grew up in Mexico and lived there until I was 11 years old, when my parents made the courageous decision to move our family to the United States in pursuit of a better life and greater opportunities. Their sacrifices, dedication, and determination taught me the value of hard work, perseverance, and building a better future for the next generation. Those values continue to guide me today. I understand that purchasing a home is one of the biggest milestones in a family’s life. It’s more than a transaction or an investment. It’s a place to create memories, establish stability, build financial security, and create a legacy that can be passed down for generations. Whether you’re buying your first home, upgrading to accommodate your growing family, purchasing an investment property, or exploring your options, I’m committed to guiding you with knowledge, honesty, and personalized attention. With experience in both mortgage lending and real estate, I bring a unique perspective to every client relationship. I believe in educating, empowering, and advocating for my clients so they can make confident decisions every step of the way. To me, success isn’t simply about closing a transaction. It’s about earning your trust, building lasting relationships, and knowing I’ve helped make a meaningful difference in your family’s future. Your goals are my priority. Your homeownership journey is my passion. And helping families build a legacy through real estate is what drives me every day. I’d be honored to help you take the next step toward your real estate goals.'],
  },
];
