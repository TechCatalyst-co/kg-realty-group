import React, { useCallback, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Award, Calendar, CheckCircle2, Send, Star, UserRound, X } from 'lucide-react';
import { BUSINESS_DATA } from '../data/realtyData';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';
import { submitLeadForm } from '../lib/formspree';

const EMPTY_BOOKING_FORM = { name: '', email: '', phone: '', message: '' };

interface TeamProfile {
  id: string;
  name: string;
  role: string;
  image?: string;
  objectPosition?: string;
  zillowUrl: string;
  bio: string[];
}

const TEAM_PROFILES: TeamProfile[] = [
  {
    id: 'edwin-villalba',
    name: 'Edwin Villalba',
    role: 'Realtor',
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
    image: 'https://photos.zillowstatic.com/fp/9122a6dbf4108492a3517e691e7b4d5d-h_l.jpg',
    zillowUrl: 'https://www.zillow.com/profile/Vanessa%20V%20Corona',
    bio: ['Profile details coming soon.'],
  },
];

const TeamMemberPortrait: React.FC<{ profile: TeamProfile; className: string }> = ({ profile, className }) => {
  const [imageUnavailable, setImageUnavailable] = useState(false);

  if (!profile.image || imageUnavailable) {
    return (
      <span className={`${className} flex items-center justify-center bg-neutral-800`} aria-hidden="true">
        <UserRound className="h-1/2 w-1/2 text-brand-gold-light" strokeWidth={1.5} />
      </span>
    );
  }

  return (
    <img
      src={profile.image}
      alt=""
      className={className}
      style={{ objectPosition: profile.objectPosition ?? 'center' }}
      referrerPolicy="no-referrer"
      onError={() => setImageUnavailable(true)}
    />
  );
};

export const TeamSection: React.FC = () => {
  const [selectedProfile, setSelectedProfile] = useState<TeamProfile | null>(null);
  const [isBookingFormOpen, setIsBookingFormOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState(EMPTY_BOOKING_FORM);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const closeProfileModal = useCallback(() => setSelectedProfile(null), []);
  const dialogRef = useDialogAccessibility<HTMLDivElement>(Boolean(selectedProfile), closeProfileModal);
  const openProfileModal = (profile: TeamProfile) => {
    setSelectedProfile(profile);
    setIsBookingFormOpen(false);
    setBookingForm(EMPTY_BOOKING_FORM);
    setBookingSubmitted(false);
    setBookingError('');
  };

  const handleBookingSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedProfile) return;
    setIsBookingSubmitting(true);
    setBookingError('');

    try {
      await submitLeadForm(`Appointment request for ${selectedProfile.name}`, bookingForm);
      setBookingForm(EMPTY_BOOKING_FORM);
      setBookingSubmitted(true);
    } catch {
      setBookingError('Your request could not be sent. Please try again.');
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  return (
    <section id="team" className="border-b border-neutral-800 bg-brand-ink py-16 text-white sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="mb-10 text-center sm:mb-14">
          <h2 className="text-2xl font-extrabold tracking-tight font-display sm:text-3xl lg:text-4xl">
            Meet Kevin and the team
          </h2>
          <div className="mx-auto mt-3 h-0.5 w-16 bg-brand-gold" />
          <p className="mx-auto mt-4 max-w-xl text-xs font-normal text-neutral-300 sm:text-sm">
            Local guidance for buyers and sellers in Chino Hills and nearby communities.
          </p>
        </div>

        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 border-y border-neutral-700 py-8 text-center sm:flex-row sm:items-start sm:gap-8 sm:py-10 sm:text-left">
          <div className="h-28 w-28 shrink-0 overflow-hidden rounded-full border-2 border-brand-gold/80 shadow-lg shadow-black/30 ring-1 ring-brand-gold/25 ring-offset-2 ring-offset-brand-ink/60 sm:h-32 sm:w-32 lg:h-36 lg:w-36">
            <img
              src="/kevin_gonzalez.jpg"
              alt="Kevin Gonzalez, team lead at KG Realty Group"
              className="h-full w-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="flex min-w-0 flex-col items-center sm:items-start">
            <div className="mb-4 flex items-center gap-2 text-brand-gold-light">
              <Award aria-hidden="true" className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Team leader</span>
            </div>
            <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {BUSINESS_DATA.lead}
            </h3>
            <div className="mt-4 max-w-2xl space-y-4 text-left text-sm leading-relaxed text-neutral-300 sm:text-base">
              <p>
                Whether you’re buying your first home, selling a place you love, or growing your investment portfolio, I’ll bring the local expertise, clear guidance, and energy to help you make your next move with confidence. I’ll listen to your goals, help you understand your options, and guide you through every step—from our first conversation to closing day and beyond.
              </p>
              <p>
                Real estate is more than a transaction. It’s the start of a new chapter and a relationship built on trust. My goal is to help you find the right opportunity, achieve results you feel good about, and be a resource you can count on long after the deal is done.
              </p>
            </div>
            <div className="mt-7 flex w-full flex-wrap justify-center gap-x-8 gap-y-4 border-t border-neutral-700 pt-5 sm:justify-start">
              <div className="flex items-center gap-2 text-sm text-neutral-200">
                <Star aria-hidden="true" className="h-4 w-4 fill-brand-gold-light text-brand-gold-light" />
                <span><strong className="text-white">{BUSINESS_DATA.rating.overall.toFixed(1)}</strong> from {BUSINESS_DATA.rating.total_reviews} reviews</span>
              </div>
              <div className="text-sm text-neutral-200">
                <strong className="text-white">{BUSINESS_DATA.experience_years} years</strong> of experience
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-3 sm:mt-16 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {TEAM_PROFILES.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onClick={() => openProfileModal(profile)}
              aria-haspopup="dialog"
              aria-label={`Read ${profile.name}'s bio`}
              className="flex min-h-40 cursor-pointer flex-col items-center justify-center border border-brand-gold/60 bg-neutral-900 px-3 py-6 text-center transition-colors hover:border-brand-gold hover:bg-neutral-800 active:translate-y-px focus-visible:outline-brand-gold sm:min-h-48"
            >
              <TeamMemberPortrait
                profile={profile}
                className="mb-3 h-16 w-16 rounded-full border-2 border-brand-gold/70 object-cover object-center"
              />
              <span className="text-sm font-bold text-white font-display">{profile.name}</span>
              <span className="mt-1 text-xs text-neutral-300">{profile.role}</span>
            </button>
          ))}

          {Array.from({ length: Math.max(0, 5 - TEAM_PROFILES.length) }, (_, index) => (
            <div
              key={index}
              className="flex min-h-40 flex-col items-center justify-center border border-neutral-700 bg-neutral-900 px-3 py-6 text-center sm:min-h-48"
            >
              <UserRound aria-hidden="true" className="mb-3 h-8 w-8 text-brand-gold-light" strokeWidth={1.5} />
              <h3 className="text-sm font-bold text-white font-display">Team member</h3>
              <p className="mt-1 text-xs text-neutral-300">Profile coming soon</p>
            </div>
          ))}
        </div>
      </div>

      {selectedProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-xs animate-in fade-in duration-200"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeProfileModal();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-member-dialog-title"
            tabIndex={-1}
            className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-neutral-700 bg-brand-ink shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-700 bg-neutral-900 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <TeamMemberPortrait
                  profile={selectedProfile}
                  className="h-12 w-12 rounded-full border border-brand-gold/70 object-cover"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-gold-light">{selectedProfile.role}</p>
                  <h3 id="team-member-dialog-title" className="font-display text-lg font-bold text-white sm:text-xl">
                    {selectedProfile.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={closeProfileModal}
                aria-label={`Close ${selectedProfile.name} profile`}
                className="p-2 text-neutral-300 transition-colors hover:text-white focus-visible:outline-brand-gold"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            {isBookingFormOpen ? (
              <div className="overflow-y-auto px-5 py-6 sm:px-7 sm:py-7">
                <button
                  type="button"
                  onClick={() => setIsBookingFormOpen(false)}
                  className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-neutral-300 transition-colors hover:text-white focus-visible:outline-brand-gold"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  Back to about
                </button>

                {bookingSubmitted ? (
                  <div className="py-6 text-center" role="status" aria-live="polite">
                    <CheckCircle2 aria-hidden="true" className="mx-auto h-10 w-10 text-brand-gold-light" />
                    <h4 className="mt-3 font-display text-xl font-bold text-white">Request received</h4>
                    <p className="mt-2 text-sm text-neutral-300">
                      {selectedProfile.name} will follow up with you about your real estate plans.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="ruben-booking-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-200">
                          Full name
                        </label>
                        <input
                          id="ruben-booking-name"
                          type="text"
                          autoComplete="name"
                          required
                          value={bookingForm.name}
                          onChange={(event) => setBookingForm({ ...bookingForm, name: event.target.value })}
                          placeholder="Your full name"
                          className="w-full border border-neutral-600 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="ruben-booking-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-200">
                          Email address
                        </label>
                        <input
                          id="ruben-booking-email"
                          type="email"
                          autoComplete="email"
                          required
                          value={bookingForm.email}
                          onChange={(event) => setBookingForm({ ...bookingForm, email: event.target.value })}
                          placeholder="you@example.com"
                          className="w-full border border-neutral-600 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ruben-booking-phone" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-200">
                          Phone number
                        </label>
                        <input
                          id="ruben-booking-phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          value={bookingForm.phone}
                          onChange={(event) => setBookingForm({ ...bookingForm, phone: event.target.value })}
                          placeholder="(909) 555-0123"
                          className="w-full border border-neutral-600 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="ruben-booking-note" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-200">
                        How can Ruben help?
                      </label>
                      <textarea
                        id="ruben-booking-note"
                        rows={4}
                        required
                        value={bookingForm.message}
                        onChange={(event) => setBookingForm({ ...bookingForm, message: event.target.value })}
                        placeholder="Tell Ruben what you’re looking for, your preferred area, or when you’d like to discuss buying or selling a home."
                        className="w-full resize-y border border-neutral-600 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-brand-gold focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isBookingSubmitting}
                      className="inline-flex min-h-11 items-center justify-center gap-2 bg-brand-gold px-5 py-2.5 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-gold-light disabled:cursor-wait disabled:opacity-70"
                    >
                      {isBookingSubmitting ? 'Sending request...' : 'Send appointment request'}
                      <Send aria-hidden="true" className="h-4 w-4" />
                    </button>
                    {bookingError && <p role="alert" className="text-sm font-medium text-red-300">{bookingError}</p>}
                    <p className="text-[11px] leading-relaxed text-neutral-400">
                      By submitting this form, you agree to our <a href="/privacy-policy" className="text-neutral-200 underline underline-offset-2">Privacy Policy</a>. California residents can review their rights under CCPA/CPRA <a href="/privacy-policy" className="text-neutral-200 underline underline-offset-2">here</a>.
                    </p>
                  </form>
                )}
              </div>
            ) : (
              <div className="overflow-y-auto px-5 py-6 text-sm leading-relaxed text-neutral-300 sm:px-7 sm:py-7 sm:text-base">
                <div className="space-y-4">
                  {selectedProfile.bio.map((paragraph, index) => <p key={`${selectedProfile.id}-bio-${index}`}>{paragraph}</p>)}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingSubmitted(false);
                      setBookingError('');
                      setIsBookingFormOpen(true);
                    }}
                    className="inline-flex min-h-11 items-center gap-2 bg-brand-gold px-4 py-2 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-gold-light focus-visible:outline-brand-gold"
                  >
                    <Calendar aria-hidden="true" className="h-4 w-4" />
                    Book Appointment
                  </button>
                  <a
                    href={selectedProfile.zillowUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 border border-brand-gold/70 px-4 py-2 text-sm font-bold text-brand-gold-light transition-colors hover:bg-brand-gold hover:text-brand-ink focus-visible:outline-brand-gold"
                  >
                    View Zillow profile
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
