import type { SceneName } from './projects';
/** What each 3D object shows, and how far it is in its still picture (0 is the start of its play, 1 the end). */
export const scenes: Record<SceneName, { rest: number; alt: string }> = {
  kiyoo: { rest: 1, alt: 'A parcel lifted out of a pile of 1,083 and cut into three trays that show the average order: ads Rp24,128 with a megaphone, product cost Rp47,174 with two fluffy pouches, profit Rp45,104 with 45 gold coins.' },
  docs: { rest: 1, alt: 'A finished price quote taken apart: the number, the letter and the price table float in front of the page, below the chat message that asked for it and next to the three files it reads.' },
  trina: { rest: 1, alt: 'An orange filing cabinet with four drawers: Finance, Sales, Food expo and Skills. The drawers Mina may open slide out with her key in the lock; Finance stays shut and dark.' },
  pages: { rest: .13, alt: 'The two finished websites standing upright: the ZELKA Labs page in a gold frame behind a red velvet rope, the YVYLORA page next to its pink cream bottle and falling petals.' },
  badges: { rest: 1, alt: 'Five work badges on bright lanyards, each with the logo of the company as an enamel pin. In front Potenlab: Software Engineer Lead, 2025 to now. Behind it Sovware Data Mandiri: Software Engineer, 2023 to 2025, and AKASIA: Frontend Developer, 2023 to 2024. At the back Disketsa: Lead Software Engineer, 2023 to now, and Braga Technologies: Frontend Developer, 2022 to 2023. A brass plate that says Lead hangs from the Potenlab and the Disketsa badge.' },
  stamp: { rest: 1, alt: 'A small white robot arm with the words AI agent on it has just stamped You’re hired in blue on an application. Two boxes are ticked on it: a role and a project.' },
};
