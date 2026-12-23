import { getTranslations } from 'next-intl/server';

const iconProps = {
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  className: 'size-8 shrink-0',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export async function ProductMeta() {
  const t = await getTranslations('product');

  return (
    <div className="mt-6 divide-y divide-black/30 rounded border border-black/30">
      <div className="flex items-start gap-4 p-4">
        <svg {...iconProps}>
          <path d="M2 8h13v11H2z" />
          <path d="M15 11h4l3 3.5V19h-7z" />
          <circle cx="7" cy="19" r="1.8" />
          <circle cx="18" cy="19" r="1.8" />
        </svg>
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-medium text-black">{t('freeDelivery')}</h2>
          <p className="text-xs leading-[18px] text-black/80 underline underline-offset-2">
            {t('freeDeliveryHint')}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-4 p-4">
        <svg {...iconProps}>
          <path d="M4 10a8 8 0 1 1 0 5" />
          <path d="M4 4v6h6" />
        </svg>
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-medium text-black">{t('returnDelivery')}</h2>
          <p className="text-xs leading-[18px] text-black/80">
            {t('returnDeliveryHint')}{' '}
            <a href="#details" className="underline underline-offset-2 hover:text-[#DB4444]">
              {t('details')}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
