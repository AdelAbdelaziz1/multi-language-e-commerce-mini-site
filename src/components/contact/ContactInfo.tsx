import { getTranslations } from 'next-intl/server';

const PHONE = '+8801611112222';
const EMAILS = ['customer@exclusive.com', 'support@exclusive.com'];

function Circle({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#DB4444] text-white">
      {children}
    </span>
  );
}

const iconProps = {
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  className: 'size-5',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export async function ContactInfo() {
  const t = await getTranslations('contact');

  return (
    <aside
      aria-label={t('infoAria')}
      className="w-full shrink-0 rounded bg-white p-6 shadow-[0_1px_13px_rgba(0,0,0,0.05)] sm:p-[35px] lg:w-[340px]"
    >
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Circle>
              <svg {...iconProps}>
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </Circle>
            <h2 className="text-base font-medium text-black">{t('callTitle')}</h2>
          </div>

          <div className="flex flex-col gap-4 text-sm leading-[21px] text-black">
            <p>{t('callText')}</p>
            <p>
              {t('phoneLabel')}:{' '}
              <a href={`tel:${PHONE}`} dir="ltr" className="inline-block transition-colors hover:text-[#DB4444]">
                {PHONE}
              </a>
            </p>
          </div>
        </div>

        <hr className="border-t border-black/50" />

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Circle>
              <svg {...iconProps}>
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </Circle>
            <h2 className="text-base font-medium text-black">{t('writeTitle')}</h2>
          </div>

          <div className="flex flex-col gap-4 text-sm leading-[21px] text-black">
            <p>{t('writeText')}</p>
            {EMAILS.map((email) => (
              <p key={email}>
                {t('emailLabel')}:{' '}
                <a href={`mailto:${email}`} dir="ltr" className="inline-block break-all transition-colors hover:text-[#DB4444]">
                  {email}
                </a>
              </p>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
