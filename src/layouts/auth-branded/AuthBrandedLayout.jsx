import { Link, Outlet } from "react-router-dom";
import { Fragment } from "react";
import { toAbsoluteUrl } from "@/utils";
import useBodyClasses from "@/hooks/useBodyClasses";
import { AuthBrandedLayoutProvider } from "./AuthBrandedLayoutProvider";

const Reindeer = ({ x, lead = false, delay = 0 }) => (
  <g transform={`translate(${x} 40)`}>
    <g className="fs-gallop" style={{ animationDelay: `${delay}s` }}>
      {/* back legs */}
      <g className="fs-leg-back" fill="none" stroke="#6B4023" strokeWidth="5" strokeLinecap="round">
        <path d="M14 38 L2 54 L-6 62" />
        <path d="M22 40 L14 58 L8 68" />
      </g>
      {/* front legs */}
      <g className="fs-leg-front" fill="none" stroke="#6B4023" strokeWidth="5" strokeLinecap="round">
        <path d="M52 38 L66 50 L64 62" />
        <path d="M46 40 L56 56 L52 68" />
      </g>
      <ellipse cx="33" cy="32" rx="28" ry="15" fill="url(#fs-fur)" />
      <path d="M6 26 q-9 -8 -2 -12 q6 3 9 10z" fill="#F3E3CF" />
      <path d="M48 28 L60 2 L74 8 L60 36z" fill="url(#fs-fur)" />
      <ellipse cx="73" cy="6" rx="15" ry="9" transform="rotate(18 73 6)" fill="url(#fs-fur)" />
      <path d="M63 -1 L55 -10 L68 -4z" fill="#8A5530" />
      <path d="M67 -3 C64 -18 54 -20 52 -30 M63 -17 L71 -28 M57 -22 L47 -23" fill="none" stroke="#C49A6C" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="75" cy="3" r="2" fill="#1F130B" />
      <circle cx="87" cy="11" r={lead ? 5 : 3} fill={lead ? "#FF2D2D" : "#2B1B10"} className={lead ? "fs-nose" : undefined} />
      <path d="M52 20 q4 12 10 14" fill="none" stroke="#C62828" strokeWidth="4" />
      <circle cx="58" cy="32" r="3.5" fill="#FFC83D" />
    </g>
  </g>
);

const FlyingSanta = () => (
  <div aria-hidden="true" className="fs-track">
    <style>{`
      .fs-track { position: fixed; top: 8px; left: 0; z-index: 9999; pointer-events: none;
        animation: fs-fly 16s linear infinite; }
      .fs-track svg { display: block; width: min(520px, 90vw); height: auto; overflow: visible;
        animation: fs-bob 2.4s ease-in-out infinite; }
      .fs-gallop { animation: fs-bob 0.7s ease-in-out infinite; }
      .fs-leg-back, .fs-leg-front { transform-box: fill-box; animation: fs-kick 0.7s ease-in-out infinite alternate; }
      .fs-leg-back { transform-origin: 100% 0; }
      .fs-leg-front { transform-origin: 0 0; animation-direction: alternate-reverse; }
      .fs-nose { filter: drop-shadow(0 0 6px #ff2d2d); }
      .fs-spark { animation: fs-twinkle 1.2s ease-in-out infinite; }
      @keyframes fs-fly { from { transform: translateX(-100%); } to { transform: translateX(100vw); } }
      @keyframes fs-bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -7px; } }
      @keyframes fs-kick { from { transform: rotate(-18deg); } to { transform: rotate(20deg); } }
      @keyframes fs-twinkle { 0%, 100% { opacity: 0.15; } 50% { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) { .fs-track { display: none; } }
    `}</style>

    <svg viewBox="0 -35 760 160">
      <defs>
        <linearGradient id="fs-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B5773F" />
          <stop offset="1" stopColor="#6E4022" />
        </linearGradient>
        <linearGradient id="fs-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E53935" />
          <stop offset="1" stopColor="#8E1414" />
        </linearGradient>
      </defs>

      {/* greeting banner towed behind the sleigh */}
      <path d="M190 72 L232 78" stroke="#8D6E63" strokeWidth="2" />
      <path d="M4 56 H190 V90 H4 L18 73z" fill="url(#fs-red)" />
      <text x="105" y="79" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="700">Merry Christmas!</text>

      {/* magic dust */}
      <g fill="#F5B301">
        {[[215, 108], [250, 118], [300, 112], [345, 122], [200, 40], [130, 108], [60, 40]].map(([x, y], i) => (
          <path key={i} className="fs-spark" style={{ animationDelay: `${i * 0.17}s` }}
            d={`M${x} ${y - 6}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z`} />
        ))}
      </g>

      {/* reins */}
      <path d="M300 56 Q390 92 458 72 T570 72 T680 68" fill="none" stroke="#7A1F1F" strokeWidth="2.5" />

      {/* gift sack */}
      <path d="M236 62 C220 34 238 20 252 24 L250 14 L266 18 L262 26 C280 34 282 52 270 66z" fill="#2E7D32" />
      {/* Santa */}
      <path d="M262 72 C262 42 276 34 290 36 C306 40 308 56 306 74z" fill="url(#fs-red)" />
      <path d="M288 50 Q302 58 304 56" stroke="#C62828" strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx="304" cy="56" r="5" fill="#222" />
      <circle cx="289" cy="28" r="11" fill="#F2C3A0" />
      <path d="M278 30 C276 48 294 54 302 42 C304 36 302 32 298 32 C292 38 284 36 278 30z" fill="#fff" />
      <path d="M277 22 C282 6 296 4 302 22z" fill="url(#fs-red)" />
      <path d="M281 14 C272 10 264 16 264 24 C270 18 276 20 280 22z" fill="#C62828" />
      <circle cx="264" cy="26" r="5" fill="#fff" />
      <rect x="275" y="19" width="29" height="6" rx="3" fill="#fff" />
      <circle cx="294" cy="28" r="1.7" fill="#222" />
      <circle cx="299" cy="32" r="3" fill="#E59A86" />
      {/* sleigh */}
      <path d="M228 56 C232 84 244 92 268 92 H320 C340 90 346 76 344 58 C336 70 326 70 314 68 H262 C248 68 236 64 228 56z" fill="url(#fs-red)" stroke="#F5B301" strokeWidth="3" />
      <path d="M250 92 L246 104 M318 92 L322 104 M228 100 Q232 106 246 105 H330 Q356 104 352 84 Q350 76 342 82" fill="none" stroke="#D99A00" strokeWidth="4" strokeLinecap="round" />

      <Reindeer x={396} delay={0} />
      <Reindeer x={508} delay={-0.23} />
      <Reindeer x={620} delay={-0.46} lead />
    </svg>
  </div>
);

const Layout = () => {
  // Applying body classes to manage the background color in dark mode
  useBodyClasses("dark:bg-coal-500");
  return (
    <Fragment>
      {/* Flying Santa: crosses the whole page */}
      {/* <FlyingSanta /> */}

      <div className="grid lg:grid-cols-2 grow">
        <div className="relative lg:rounded-xl w-full order-1 lg:order-1 flex items-center justify-center">
          {/* Center Card */}
          <div className="w-full px-8 py-10 md:pb-0 text-center rounded-sm flex flex-col items-center justify-center">
            {/* Christmas greeting */}


            {/* Heading */}
            <h3 className="text-3xl font-semibold text-black mb-2">
              Welcome to <span className="text-[#005BA8]">Just Catering</span>
            </h3>

            {/* Subheading */}
            <p className="text-md text-gray-800 mb-3">
              One platform. Total control. Complete automation.
            </p>

            {/* Image */}
            <img
              src={toAbsoluteUrl("/images/christmas_one_tree.svg")}
              alt="Just Catering Illustration"
              className="w-[500px] mb-3 md:hidden sm:hidden lg:flex"
            />

            {/* Description */}
            <p className="text-md text-gray-700 leading-relaxed px-5 md:hidden sm:hidden lg:block">
              This festive season, serve joy with ease. Manage orders, streamline
              your kitchen, and grow your hospitality business with our{" "}
              <span className="font-semibold">all-in-one digital solution</span>
              .
            </p>
          </div>
        </div>

        <div className="flex justify-center flex-col items-center p-4 md:p-0 lg:p-10 order-2 lg:order-2">
          <Link to="/" className="ms-auto me-auto mt-auto mb-5 lg:hidden">
            <img
              src={toAbsoluteUrl("/images/logo_big_ribbon.svg")}
              className="h-[28px] max-w-none"
              alt=""
            />
          </Link>
          <Outlet />
        </div>
      </div>
    </Fragment>
  );
};

// AuthBrandedLayout component that wraps the Layout component with AuthBrandedLayoutProvider
const AuthBrandedLayout = () => (
  <AuthBrandedLayoutProvider>
    <Layout />
  </AuthBrandedLayoutProvider>
);

export { AuthBrandedLayout };