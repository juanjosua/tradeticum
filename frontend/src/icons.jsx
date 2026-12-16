// Line icons for the phone tab bar: 24px grid, 1.75 stroke, colour from the text (so the active tab tints them).
const P = {
  home: "M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9",
  learn: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Zm0 16a2 2 0 0 1 2-2h13M8 7h7",
  gym: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  trainer: "M4 20h16M7 16V9m0 0V6m5 10v-3m0 0V8m5 8v-6m0 0V7M5.5 9h3v4h-3zM10.5 8h3v5h-3zM15.5 10h3v4h-3z",
  journal: "M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6V3Zm0 0H4m2 5H4m2 5H4m2 5H4m6-10h5m-5 4h5",
  more: "M4 7h16M4 12h16M4 17h16",
};
export function Icon({ name }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]} /></svg>;
}
