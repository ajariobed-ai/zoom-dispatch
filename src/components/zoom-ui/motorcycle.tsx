import styles from "./motorcycle.module.css";

// The ellipses follow the inside edge of each photographed rim in image pixels.
const wheels = [
  { x: 195, y: 664, rx: 144, ry: 153, tireX: 192, tireY: 211, exposed: "M0 546 Q57 501 104 490 L202 477 L220 497 L260 535 L319 540 L354 573 L365 650 L388 712 L403 716 L403 880 H0 Z" },
  { x: 1036, y: 658, rx: 146, ry: 159, tireX: 210, tireY: 218, exposed: "M819 744 L883 748 L908 722 L930 692 L922 637 L895 605 L900 565 L943 521 L931 480 L985 469 Q1095 427 1198 516 L1257 596 L1260 880 H819 Z" },
];

export function Motorcycle() {
  return (
    <svg className={styles.bike} viewBox="0 0 1320 880" role="img" aria-label="A navy dispatch motorcycle carrying a strapped parcel">
      <defs>
        {wheels.map(w => <clipPath key={w.x} id={`exposed-tread-${w.x}`}><path d={w.exposed} /></clipPath>)}
        <g id="dispatch-tread">
          <image href="/images/ring-road-tread.webp" x="-100" y="-100" width="200" height="200" />
          {/* Short rubber mould marks make the sidewall's rotation readable at phone scale. */}
          <g fill="none" stroke="#aaa499" strokeOpacity=".8" strokeWidth="1.7">
            <path d="M-16 88 Q-10 89 -4 89.5 M-1 89.5 L2 89.5" />
            <path d="M77 -45 l3 5" />
          </g>
        </g>
        <mask id="motorcycle-frame" maskUnits="userSpaceOnUse" x="0" y="0" width="1320" height="880">
          <rect width="1320" height="880" fill="white" />
          {wheels.map(w => <ellipse key={w.x} cx={w.x} cy={w.y} rx={w.rx} ry={w.ry} fill="black" />)}
          {wheels.map(w => (
            <ellipse key={w.x} cx={w.x} cy={w.y} rx={w.rx * 1.07} ry={w.ry * 1.07} fill="black" clipPath={`url(#exposed-tread-${w.x})`} />
          ))}
          {/* Keep the fork, brake cable, hubs, suspension, drive chain and guards still. */}
          <g fill="white">
            <ellipse cx="197" cy="665" rx="57" ry="63" />
            <path d="M214 495 L304 474 L223 677 Q212 692 192 680 L187 665 Z" />
            <path d="M208 677 Q290 718 339 599 Q360 544 349 482" fill="none" stroke="white" strokeWidth="8" />
            <path d="M865 568 L1019 575 Q1112 576 1132 618 L1116 626 L867 614 Z M878 638 L1034 640 L1088 655 L1088 681 L1050 694 L876 672 Z M875 694 L1045 719 L1084 708 L1080 726 L1048 736 L875 709 Z M935 471 L975 463 L1032 633 L1011 650 L994 630 Z" />
            <ellipse cx="1057" cy="675" rx="56" ry="55" />
          </g>
        </mask>
        <linearGradient id="dispatch-alloy" x2=".35" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#807e77" /><stop offset=".36" stopColor="#d5cec0" />
          <stop offset=".55" stopColor="#9b9991" /><stop offset="1" stopColor="#bebbb2" />
        </linearGradient>
        <g id="dispatch-spokes" fill="none">
          <circle r="103.5" stroke="url(#dispatch-alloy)" strokeWidth="7.2" />
          {Array.from({ length: 18 }, (_, index) => (
            <g key={index} transform={`rotate(${index * 20})`} strokeWidth=".95">
              <path d="M2 -16 L31 -95" stroke="#c8c5bc" />
              <path d="M-2 -16 L-31 -95" stroke="#747674" />
              <path d="M31 -95 l.8 -2.4 M-31 -95 l-.8 -2.4" stroke="#696861" strokeWidth="1.8" />
            </g>
          ))}
          <path d="M0 101 v-6" stroke="#403f39" strokeWidth="2.6" />
          <path d="M0 100 v-4" stroke="#b7b3a7" strokeWidth="1" />
        </g>
      </defs>
      {wheels.map(w => (
        <g key={w.x} transform={`translate(${w.x} ${w.y}) scale(${w.rx / 100} ${w.ry / 100})`}>
          <g className={styles.wheel}><use href="#dispatch-spokes" /></g>
        </g>
      ))}
      <image href="/images/ring-road-motorcycle.webp" width="1320" height="880" mask="url(#motorcycle-frame)" />
      {wheels.map(w => (
        <g key={w.x} clipPath={`url(#exposed-tread-${w.x})`}>
          <g transform={`translate(${w.x} ${w.y}) scale(${w.tireX / 100} ${w.tireY / 100})`}>
            <g className={styles.wheel}><use href="#dispatch-tread" /></g>
          </g>
        </g>
      ))}
    </svg>
  );
}
