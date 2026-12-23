import { getTranslations } from 'next-intl/server';
import { TeamCarousel } from './TeamCarousel';

const SOCIAL_HREFS = {
  twitter: 'https://twitter.com',
  instagram: 'https://instagram.com',
  linkedin: 'https://linkedin.com',
} as const;

type SocialKey = keyof typeof SOCIAL_HREFS;

const MEMBERS: {
  key: 'tom' | 'emma' | 'will';
  name: string;
  image: string;
  socials: SocialKey[];
}[] = [
  { key: 'tom', name: 'Tom Cruise', image: '/images/team-tom.jpg', socials: ['twitter', 'instagram', 'linkedin'] },
  { key: 'emma', name: 'Emma Watson', image: '/images/team-emma.jpg', socials: ['twitter', 'instagram', 'linkedin'] },
  { key: 'will', name: 'Will Smith', image: '/images/team-will.jpg', socials: ['twitter', 'instagram', 'linkedin'] },
];


export async function TeamSection({ locale }: { locale: string }) {
  const t = await getTranslations('aboutPage.team');

  const members = MEMBERS.map((member) => ({
    name: member.name,
    role: t(`${member.key}Role`),
    image: member.image,
    socials: member.socials.map((social) => ({
      label: t(`social.${social}`),
      href: SOCIAL_HREFS[social],
      kind: social,
    })),
  }));

  return (
    <section aria-labelledby="team-heading" className="py-12 lg:py-20">
      <h2 id="team-heading" className="sr-only">
        {t('heading')}
      </h2>
      <TeamCarousel members={members} dir={locale === 'ar' ? 'rtl' : 'ltr'} />
    </section>
  );
}
