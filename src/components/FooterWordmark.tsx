"use client";

/**
 * Full-width © MediConnect footer wordmark with a continuous diagonal cobalt sheen sweep,
 * honoring reduced-motion preferences.
 */
export function FooterWordmark() {
  return (
    <div className="mx-auto max-w-[1160px] px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <div
        aria-label="© MediConnect"
        className="mc-wordmark-sheen flex w-full select-none items-center justify-center whitespace-nowrap text-[clamp(2.3rem,10.8vw,8.2rem)] leading-[0.95] tracking-[-0.055em]"
      >
        <span className="sr-only">© MediConnect</span>
        <span aria-hidden="true" className="inline-flex items-baseline">
          <span className="mr-[0.14em] text-[0.72em] font-normal align-baseline">
            ©
          </span>
          <span className="font-semibold">Medi</span>
          <span className="font-normal">Connect</span>
        </span>
      </div>

      <style jsx>{`
        .mc-wordmark-sheen {
          background-image: linear-gradient(
            100deg,
            #0b2f7a 0%,
            #0b2f7a 20%,
            #1256d8 36%,
            #93c5fd 45%,
            #1256d8 54%,
            #0b2f7a 70%,
            #0b2f7a 100%
          );
          background-repeat: repeat-x;
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          animation: mc-wordmark-sweep 9s linear infinite;
        }

        @keyframes mc-wordmark-sweep {
          0% {
            background-position: 0% 50%;
          }
          100% {
            background-position: -200% 50%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .mc-wordmark-sheen {
            background-position: 45% 50%;
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
