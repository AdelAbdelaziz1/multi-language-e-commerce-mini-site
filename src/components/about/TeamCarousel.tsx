'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';

export type TeamMember = {
  name: string;
  role: string;
  image: string;
  socials: { label: string; href: string; kind: 'twitter' | 'instagram' | 'linkedin' }[];
};

const TOTAL = 15;
const WIDE_QUERY = '(min-width: 1024px)';
const MEDIUM_QUERY = '(min-width: 640px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function perSlideFor(width: number) {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

function SocialIcon({ kind }: { kind: 'twitter' | 'instagram' | 'linkedin' }) {
  if (kind === 'twitter') {
    return (
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.657l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    );
  }
  if (kind === 'linkedin') {
    return (
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4v12h-4V8zm7.5 0h3.8v1.7h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.65 4.78 6.1V20h-4v-5.3c0-1.27-.02-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.8V20H8V8z" />
    );
  }
  return (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.5" cy="6.5" r="1.1" />
    </>
  );
}

export function TeamCarousel({ members, dir }: { members: TeamMember[]; dir: 'ltr' | 'rtl' }) {
  const [perSlide, setPerSlide] = useState(1);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const wide = window.matchMedia(WIDE_QUERY);
    const medium = window.matchMedia(MEDIUM_QUERY);
    const apply = () => {
      const next = perSlideFor(window.innerWidth);
      setPerSlide((current) => {
        if (current !== next) setIndex(0);
        return next;
      });
    };
    apply();
    wide.addEventListener('change', apply);
    medium.addEventListener('change', apply);
    return () => {
      wide.removeEventListener('change', apply);
      medium.removeEventListener('change', apply);
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const apply = () => setReduceMotion(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  const total = members.length === 0 ? 0 : Math.ceil(TOTAL / perSlide);

  const go = useCallback(
    (next: number) => setIndex(total === 0 ? 0 : ((next % total) + total) % total),
    [total],
  );

  useEffect(() => {
    if (paused || reduceMotion || total < 2) return;
    const id = window.setInterval(() => setIndex((current) => (current + 1) % total), 6000);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion, total]);

  if (total === 0) return null;

  return (
    <div
      className="relative"
      role="group"
      aria-roledescription="carousel"
      aria-label={members.map((member) => member.name).join(', ')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(dir === 'rtl' ? index - 1 : index + 1);
        if (event.key === 'ArrowLeft') go(dir === 'rtl' ? index + 1 : index - 1);
      }}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchStart.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(delta) > 50) {
          const step = delta < 0 ? 1 : -1;
          go(index + (dir === 'rtl' ? -step : step));
        }
        touchStart.current = null;
      }}
    >
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${(dir === 'rtl' ? 1 : -1) * index * 100}%)` }}
        >
          {Array.from({ length: total }).map((_, slide) => (
            <div
              key={slide}
              className="w-full shrink-0"
              aria-hidden={slide !== index}
              inert={slide !== index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slide + 1} / ${total}`}
            >
              <div
                className={`mx-auto grid gap-8 lg:gap-[30px] ${
                  perSlide === 3
                    ? 'max-w-[1170px] grid-cols-3'
                    : perSlide === 2
                      ? 'max-w-[770px] grid-cols-2'
                      : 'max-w-[370px] grid-cols-1'
                }`}
              >
                {Array.from({ length: perSlide }).map((_, position) => {
                  const member = members[(slide * perSlide + position) % members.length];
                  return (
                    <article key={`${slide}-${position}`} className="flex flex-col gap-8">
                      <div className="relative h-[320px] w-full overflow-hidden rounded bg-[#F5F5F5] sm:h-[380px] lg:h-[430px]">
                        <Image
                          src={member.image}
                          alt={member.name}
                          fill
                          sizes="(max-width: 640px) 100vw, 370px"
                          className="object-cover object-top"
                        />
                      </div>

                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                          <h3 className="text-2xl font-medium leading-[30px] tracking-[0.04em] text-black lg:text-[32px]">
                            {member.name}
                          </h3>
                          <p className="text-base leading-6 text-black">{member.role}</p>
                        </div>

                        <div className="flex items-center gap-4">
                          {member.socials.map((social) => (
                            <a
                              key={social.label}
                              href={social.href}
                              aria-label={`${member.name} · ${social.label}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-black transition-colors hover:text-[#DB4444] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB4444]"
                            >
                              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="currentColor">
                                <SocialIcon kind={social.kind} />
                              </svg>
                            </a>
                          ))}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        {Array.from({ length: total }).map((_, dot) => (
          <button
            key={dot}
            type="button"
            onClick={() => go(dot)}
            aria-label={`${dot + 1} / ${total}`}
            aria-current={dot === index}
            className={`inline-block rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ${
              dot === index ? 'size-4 border-2 border-black/30 bg-[#DB4444]' : 'size-3 bg-black/30 hover:bg-black/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
