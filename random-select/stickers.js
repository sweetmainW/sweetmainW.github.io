// Original vector drawings share an 80 × 80 viewBox with the result badge.
const stickers = {
  火锅: `
    <path d="M26 21c-7-7 6-8 0-16M41 17c-5-6 6-8 1-14M55 21c-5-6 6-8 1-14" fill="none"/>
    <path d="M20 62q19 6 40 0l2 8q-20 8-44 0Z" fill="#4f5666"/>
    <path d="M19 39C-1 33-3 51 17 53m44-14c20-6 22 12 2 14" stroke-width="5" fill="none"/>
    <path d="M8 38q1 30 32 30t32-30" fill="#ff5a40"/>
    <path d="M15 52q7 12 25 12t25-12q-22 12-50 0Z" stroke="none" fill="#d83830"/>
    <path d="M18 51q1 3 6 5" stroke-width="3.6" stroke="#ffb188" fill="none"/>
    <ellipse cx="40" cy="37" rx="32" ry="13" fill="#fff4d3"/>
    <ellipse cx="40" cy="38" rx="27" ry="9" fill="#ff9e28" stroke-width="2.2"/>
    <path d="M18 40q-2-5 4-8l4-6q5-5 8 2l4 8q-5 10-20 4Z" fill="#fff" stroke-width="2.7"/>
    <path d="M44 36q-3-12 5-14 5-2 6 5 10-3 8 4-1 5-13 9Z" fill="#7ed246" stroke-width="2.7"/>
    <path d="m49 35 4-3" stroke-width="2.2"/>
    <path d="M30 34q10-3 14 1t11 5q-6 7-14 2t-11-8Z" fill="#ff4e41" stroke-width="2.6"/>
    <circle cx="28" cy="39" r="2" fill="#242020" stroke="none"/>
  `,
  汉堡: `
    <path d="M10 55h60q2 17-13 17H23Q8 72 10 55Z" fill="#ffac32"/>
    <path d="M14 60q1 6 7 6h39q5 0 6-6Z" fill="#ffcb5a" stroke="none"/>
    <rect x="7" y="43" width="66" height="17" rx="8.5" fill="#a8502c"/>
    <path d="M15 52h5m26 1h5" stroke="#692e1f" stroke-width="3"/>
    <path d="m10 43 19 14 14-9 16 7 12-13Z" fill="#ffde32" stroke-width="3"/>
    <rect x="11" y="33" width="58" height="12" rx="6" fill="#ff5144"/>
    <path d="M10 31q-10 7-3 12 4 4 9 0 5-5 10 0t10 0q5-5 10 0t10 0q5-5 10 0c9 6 15-6 5-12Z" fill="#80ce48" stroke-width="3"/>
    <path d="M10 34q-4 0-3-5Q12 7 40 7t33 22q1 5-3 5Z" fill="#ffb43a"/>
    <path d="M13 29q5-18 27-18t28 18Z" fill="#ffcb5d" stroke="none"/>
    <path d="m22 24 3-3m9-4 3-1m3 10h3m7-9 3 1m5 6 2 2" stroke="#fffbee" stroke-width="3.6"/>
  `,
  寿司: `
    <g transform="rotate(-13 35 38)">
      <rect x="8" y="28" width="54" height="30" rx="12" fill="#fffdf5"/>
      <path d="m15 46 2 1m4 5h2m7-6 2-1" stroke="#c3b6a7" stroke-width="2.5"/>
      <path d="M5 40Q3 13 21 13h29q16 0 18 23-5-2-12 0-24-6-51 4Z" fill="#ff7258" stroke="none"/>
      <path d="M22 14Q11 28 17 36m19-22q-10 11-6 20m20-19q-10 9-6 19m17-14q-6 5-5 15" stroke="#ffe4ca" fill="none" stroke-width="4"/>
      <path d="M5 40Q3 13 21 13h29q16 0 18 23-5-2-12 0-24-6-51 4Z" fill="none"/>
    </g>
    <path d="M35 47v14c0 17 40 17 40 0V47" fill="#405164"/>
    <path d="M42 57v8" stroke="#8ca1ac"/>
    <ellipse cx="55" cy="47" rx="20" ry="13" fill="#fffef6"/>
    <ellipse cx="55" cy="47" rx="10" ry="6.7" fill="#ff9a25" stroke-width="2.6"/>
    <path d="m56 41-3 12q-9-2-8-7 2-6 11-5Z" fill="#87d348" stroke-width="2.2"/>
  `,
  拉面: `
    <path d="m42 19 30-14m-29 19 33-10" stroke-width="4.5"/>
    <path d="M58 41V19q0-4-4-3l-15 6q-5 2-5 7v15" fill="#ffd85e" stroke-width="3"/>
    <path d="M41 27v13m5-16v15m6-17v17" fill="none" stroke-width="2.2"/>
    <path d="M29 62h22v8q-11 5-22 0Z" fill="#fff"/>
    <ellipse cx="40" cy="42" rx="34" ry="10" fill="#ffc753"/>
    <path d="M17 42c-9-14 11-24 18-11l5 12" fill="#fffbef" stroke-width="3"/>
    <circle cx="26" cy="37" r="5" fill="#ffaf1f" stroke-width="2.3"/>
    <path d="M42 43q3-12 9-5 8-13 12 3" fill="#7ec950" stroke-width="3"/>
    <path d="M31 42q5-8 10-3t8-1" fill="none" stroke-width="2.6"/>
    <path d="M6 42q4 25 34 25t34-25Z" fill="#65bfff"/>
    <path d="M6 42h68l-3 8H9Z" fill="#fff"/>
    <path d="M20 55q4 5 12 6" fill="none" stroke="white" stroke-width="3"/>
    <path d="M15 21c-6-6 5-7 1-13m10 9c-5-5 5-7 1-13" fill="none" stroke-width="3"/>
  `,
  披萨: `
    <g transform="rotate(-19 40 40)">
      <path d="m9 21 28 51q3 5 6 0l16-33v7q0 7 6 5 2-1 2-6V31l4-10Q40 6 9 21Z" fill="#ffbf27"/>
      <path d="M13 22 36 61q6 0 8-8l13-25q6-4 11 0l2-7Q40 10 13 22Z" fill="#ffe263" stroke="none"/>
      <path d="M7 26q-6-8 3-12 30-15 59 0 9 5 3 12-4 4-11 0-22-11-43 0-7 4-11 0Z" fill="#f79333"/>
      <path d="M15 18q20-9 37-5" stroke="#ffd78a" fill="none"/>
      <g fill="#ff523f" stroke-width="2.8">
        <circle cx="30" cy="33" r="6.5"/><circle cx="50" cy="30" r="6"/>
        <circle cx="40" cy="49" r="6.4"/>
      </g>
      <path d="m39 25 1 3m9 13 3-2M36 60l2 2" stroke-width="2.5"/>
    </g>
  `,
  炸鸡: `
    <path d="M26 43 14 54c-8-2-13 6-9 11q2 3 7 3c1 10 16 9 15-3l12-11Z" fill="#fffbe9"/>
    <path d="m16 60 9-10 7 6-9 9" fill="#ecdfd1" stroke="none"/>
    <path d="M24 52c-7-1-9-10-4-14-2-5 1-10 7-11C29 13 47 4 61 10c15 6 18 25 8 36q-5 8-14 9-2 8-10 6-6 8-14 1-5 0-7-10Z" fill="#ffb039"/>
    <path d="M26 48q11 8 18 4 7-2 7-6 17-3 19-20 6 18-17 26-2 7-9 5-5 7-11 2-5-1-7-11Z" fill="#e47824" stroke="none"/>
    <path d="M35 25q6-11 19-10" fill="none" stroke="#ffe290" stroke-width="4.5"/>
    <path d="m51 26 1 2m11 4-2 2m-28 4 2-1m9 9 1-2" stroke-width="3.1"/>
  `,
  star: `
    <path d="M36 7q4-8 8 0l9 17 19 3q8 1 2 8L60 49l4 20q1 7-6 4l-18-9-18 9q-7 3-6-4l4-20L6 35q-6-7 2-8l19-3Z" fill="#ffda36"/>
    <path d="M30 36v4m20-4v4m-15 7q5 6 10 0" fill="none"/>
  `
};

function sticker(name) {
  const shape = Object.hasOwn(stickers, name) ? stickers[name] : '';
  return shape && `<g stroke="#211f20" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${shape}</g>`;
}
