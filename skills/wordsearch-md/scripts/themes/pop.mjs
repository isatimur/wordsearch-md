// Pop: a kids' activity sheet. Sunny yellow page, a tilted sticker title, a chunky white board
// with a hard navy shadow, multicoloured letters and a word list of bright pills.

const NAVY = '#1b1b4b';
const SUN = '#ffd23f';
const PINK = '#ff6b9d';
const BLUE = '#3aa7ff';
const GREEN = '#2fc27a';
const ORANGE = '#ff8a2b';
const PURPLE = '#8e5cf5';
const HL = [PINK, BLUE, GREEN, ORANGE, PURPLE, '#ffd23f'];
const LETTER = ['#e0245e', '#1769d6', '#0f8a56', '#d9480f', '#7b2cbf'];

const marks = HL.map((c, i) => `.theme-pop .hl.c${i}{fill:${c}88;stroke:${NAVY}}\n.theme-pop.kind-key .wl li.c${i}{background:${c}}`).join('\n');
const letters = LETTER.map((c, i) => `.theme-pop .cells>:nth-child(5n+${i + 1}){color:${c}}`).join('\n');
const pills = [PINK, BLUE, GREEN, ORANGE, PURPLE].map((c, i) => `.theme-pop .wl li:nth-child(5n+${i + 1}){background:${c}}`).join('\n');

export default {
  id: 'pop',
  label: 'Kids pop',
  mood: 'A bold activity sheet: sunny page, sticker title, chunky tiles in bright colours, pill-shaped words.',
  fonts: ['Fredoka:wght@500;600;700', 'Nunito:wght@700;900'],
  css: `
.theme-pop{background:${SUN};color:${NAVY};font-family:"Fredoka","Nunito","Rubik",system-ui,sans-serif;padding:calc(var(--k)*11mm) calc(var(--k)*12mm) calc(var(--k)*10mm);
  background-image:radial-gradient(circle at 100% 0,${PINK} 0,${PINK} calc(var(--k)*30mm),transparent calc(var(--k)*30.2mm)),radial-gradient(circle at 0 100%,${BLUE} 0,${BLUE} calc(var(--k)*17mm),transparent calc(var(--k)*17.2mm)),radial-gradient(circle at 96% 92%,${GREEN} 0,${GREEN} calc(var(--k)*13mm),transparent calc(var(--k)*13.2mm)),radial-gradient(circle at 3% 5%,#fff 0,#fff calc(var(--k)*7mm),transparent calc(var(--k)*7.2mm))}
.theme-pop .head{text-align:center;margin-bottom:calc(var(--k)*5.5mm)}
.theme-pop .subtitle{display:inline-block;margin-bottom:calc(var(--k)*2.4mm);padding:calc(var(--k)*.9mm) calc(var(--k)*3.4mm);background:${NAVY};color:#fff;font-weight:600;font-size:1.05em;letter-spacing:.06em;text-transform:uppercase;border-radius:calc(var(--k)*5mm);transform:rotate(1.2deg)}
.theme-pop .title{display:block;width:fit-content;max-width:100%;margin:0 auto;padding:calc(var(--k)*2.4mm) calc(var(--k)*6mm) calc(var(--k)*3mm);background:#fff;border:calc(var(--k)*1.2mm) solid ${NAVY};border-radius:calc(var(--k)*6mm);box-shadow:calc(var(--k)*2mm) calc(var(--k)*2mm) 0 ${NAVY};
  font-weight:700;font-size:3.9em;line-height:1;letter-spacing:.005em;transform:rotate(-1.6deg);text-wrap:balance}
.theme-pop .how{margin:calc(var(--k)*4.4mm) auto 0;max-width:88%;font-weight:600;font-size:1.3em;line-height:1.3}
.theme-pop .stamp{display:inline-block;margin-top:calc(var(--k)*4mm);padding:calc(var(--k)*.8mm) calc(var(--k)*5mm);background:${PINK};color:#fff;border:calc(var(--k)*1mm) solid ${NAVY};border-radius:calc(var(--k)*6mm);box-shadow:calc(var(--k)*1.2mm) calc(var(--k)*1.2mm) 0 ${NAVY};font-weight:700;font-size:1.9em;line-height:1.2;transform:rotate(1.5deg)}
.theme-pop .board{padding:calc(var(--k)*2.2mm);background:#fff;border:calc(var(--k)*1.2mm) solid ${NAVY};border-radius:calc(var(--k)*5mm);box-shadow:calc(var(--k)*2.4mm) calc(var(--k)*2.4mm) 0 ${NAVY}}
.theme-pop .cells{font-family:"Fredoka","Nunito","Rubik",sans-serif;font-weight:600;font-size:calc(100cqw / var(--n) * .62)}
${letters}
.theme-pop .cells .in{font-weight:700;color:${NAVY}}
.theme-pop .cells .m{text-decoration:underline;text-decoration-thickness:.1em;text-underline-offset:.1em}
.theme-pop .hl{stroke-width:.08}
${marks}
.theme-pop .list{margin-top:calc(var(--k)*6mm)}
.theme-pop .lh,.theme-pop .mh{display:inline-block;margin-bottom:calc(var(--k)*2.6mm);padding:calc(var(--k)*.7mm) calc(var(--k)*4mm);background:${NAVY};color:#fff;font-weight:700;font-size:1.35em;line-height:1.2;border-radius:calc(var(--k)*5mm)}
.theme-pop .wl{column-gap:calc(var(--k)*2.4mm);font-size:calc(1.28em*var(--ls,1));font-weight:600}
.theme-pop .wl li{margin-bottom:calc(var(--k)*1.7mm);padding:calc(var(--k)*.8mm) calc(var(--k)*3.2mm);border:calc(var(--k)*.7mm) solid ${NAVY};border-radius:calc(var(--k)*5mm);color:${NAVY};text-transform:uppercase;letter-spacing:.04em;line-height:1.25;text-align:center}
${pills}
.theme-pop .wl li:nth-child(3n){transform:rotate(-1.2deg)}
.theme-pop .wl li:nth-child(3n+1){transform:rotate(.9deg)}
.theme-pop.kind-key .wl li{transform:none}
.theme-pop .msg{margin-top:calc(var(--k)*3.4mm)}
.theme-pop .blanks{column-gap:calc(var(--k)*4.5mm);row-gap:calc(var(--k)*2mm);--bg:calc(var(--k)*1.4mm);font-weight:700;font-size:1.3em;color:${NAVY};line-height:1}
.theme-pop .blanks span{width:1.45em;height:1.65em;background:#fff;border:calc(var(--k)*.7mm) solid ${NAVY};border-radius:calc(var(--k)*1.6mm);box-shadow:calc(var(--k)*.7mm) calc(var(--k)*.7mm) 0 ${NAVY};align-items:center}
.theme-pop .hint{margin-top:calc(var(--k)*2.4mm);font-weight:600;font-size:1.1em;line-height:1.25}
.theme-pop .foot{margin-top:calc(var(--k)*3.4mm);text-align:center;font-weight:600;font-size:1.15em}
`,
};
