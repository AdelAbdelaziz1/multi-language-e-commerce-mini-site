import { Banknote, CircleDollarSign, ShoppingBag, Store } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

type StatKey = 'sellers' | 'monthlySales' | 'activeCustomers' | 'annualSales';

const stats: { key: StatKey; value: string; Icon: typeof Store }[] = [
  { key: 'sellers', value: '10.5k', Icon: Store },
  { key: 'monthlySales', value: '33k', Icon: CircleDollarSign },
  { key: 'activeCustomers', value: '45.5k', Icon: ShoppingBag },
  { key: 'annualSales', value: '25k', Icon: Banknote },
];

export async function StatsSection() {
  const t = await getTranslations('aboutPage.stats');

  return (
    <section
      aria-label={t('ariaLabel')}
      className="mt-10 grid grid-cols-1 gap-6 pb-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-[30px]"
    >
      {stats.map(({ key, value, Icon }) => (
        <div
          key={key}
          className="group flex flex-col items-center justify-center gap-6 rounded border border-black/30 bg-white px-4 py-8 text-black transition-colors duration-300 hover:border-[#DB4444] hover:bg-[#DB4444] hover:text-white"
        >
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#2F2E30]/30 transition-all duration-300 group-hover:scale-105 group-hover:bg-white/30">
            <div className="flex h-[58px] w-[58px] items-center justify-center rounded-full bg-black text-white transition-colors duration-300 group-hover:bg-white group-hover:text-black">
              <Icon size={28} strokeWidth={1.6} aria-hidden />
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 text-center">
            <p dir="ltr" className="text-[32px] font-bold leading-[30px] tracking-[0.04em]">
              {value}
            </p>
            <p className="max-w-[220px] text-base leading-6">{t(key)}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
