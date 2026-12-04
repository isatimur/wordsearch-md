// Chalk: a classroom handout. A green slate title board and a slate puzzle board, both in wooden
// frames, chalk-white letters, and a handwritten word list with tick boxes on white paper.
// All sizes scale with --k (page width / 210 mm), so one design fills A4 and US Letter.

const SLATE = '#25443b';
const WOOD = '#b6844c';
const WOOD_DARK = '#7f5830';
const CHALK = '#f4f2e8';
const INK = '#1f3a32';
const PAPER = '#fcfcfa';
const HL = ['#ffd166', '#ff8fab', '#7bdff2', '#9be564', '#ffa552', '#c9a7ff'];

const marks = HL.map((c, i) => `.theme-chalk .hl.c${i}{fill:${c}33;stroke:${c}}\n.theme-chalk.kind-key .wl li.c${i}::before{background:${c};border-color:${c}}`).join('\n');

export default {
  id: 'chalk',
  label: 'Chalkboard classroom',
  mood: 'A school handout: a slate board in a wooden frame, chalk letters, a handwritten word list.',
  fonts: ['Caveat:wght@500;700', 'Patrick+Hand', 'Neucha'],
  css: `
.theme-chalk{background:${PAPER};color:${INK};font-family:"Patrick Hand","Neucha","Caveat","Segoe Print",system-ui,sans-serif;padding:calc(var(--k)*11mm) calc(var(--k)*12mm) calc(var(--k)*10mm)}
.theme-chalk .head{margin-bottom:calc(var(--k)*5mm);padding:calc(var(--k)*4.5mm) calc(var(--k)*6mm) calc(var(--k)*5mm);text-align:center;color:${CHALK};background-color:${SLATE};
  background-image:radial-gradient(ellipse at 18% 28%,rgba(255,255,255,.09),transparent 55%),radial-gradient(ellipse at 84% 74%,rgba(255,255,255,.06),transparent 50%);
  border:calc(var(--k)*2.8mm) solid ${WOOD};border-radius:calc(var(--k)*1.4mm);box-shadow:inset 0 0 calc(var(--k)*7mm) rgba(0,0,0,.4),0 calc(var(--k)*.9mm) 0 ${WOOD_DARK}}
.theme-chalk .subtitle{font-family:"Patrick Hand","Neucha",sans-serif;font-size:1.25em;letter-spacing:.16em;text-transform:uppercase;color:#9fd8e8;margin-bottom:calc(var(--k)*.8mm)}
.theme-chalk .title{font-family:"Caveat","Neucha","Patrick Hand",cursive;font-weight:700;font-size:4.2em;line-height:.98;letter-spacing:.005em;transform:rotate(-.7deg)}
.theme-chalk .how{margin-top:calc(var(--k)*2.2mm);font-size:1.3em;line-height:1.3;color:#ffe9a3}
.theme-chalk .stamp{display:inline-block;margin-top:calc(var(--k)*2.2mm);padding:calc(var(--k)*.6mm) calc(var(--k)*3.4mm);font-family:"Caveat","Neucha",cursive;font-weight:700;font-size:2em;line-height:1.2;color:#ffd166;border:calc(var(--k)*.55mm) solid #ffd166;border-radius:calc(var(--k)*5mm);transform:rotate(-2deg)}
.theme-chalk .board{padding:calc(var(--k)*2.6mm);background-color:${SLATE};background-image:radial-gradient(ellipse at 25% 20%,rgba(255,255,255,.08),transparent 60%),radial-gradient(ellipse at 80% 85%,rgba(255,255,255,.05),transparent 55%);
  border:calc(var(--k)*3.2mm) solid ${WOOD};border-radius:calc(var(--k)*1.4mm);box-shadow:inset 0 0 calc(var(--k)*8mm) rgba(0,0,0,.45),0 calc(var(--k)*1.1mm) 0 ${WOOD_DARK},0 calc(var(--k)*3mm) calc(var(--k)*4mm) rgba(0,0,0,.18)}
.theme-chalk .cells{font-size:calc(100cqw / var(--n) * .66);font-family:"Patrick Hand","Neucha","Caveat",sans-serif;color:${CHALK};text-shadow:0 0 .06em rgba(255,255,255,.55);letter-spacing:.01em}
.theme-chalk .cells .in{color:#fff;font-weight:700}
.theme-chalk .hl{stroke-width:.075}
${marks}
.theme-chalk .cells .m{text-decoration:underline;text-decoration-thickness:.07em;text-underline-offset:.12em}
.theme-chalk .list{margin-top:calc(var(--k)*5mm)}
.theme-chalk .lh,.theme-chalk .mh{font-family:"Caveat","Neucha",cursive;font-weight:700;font-size:2em;line-height:1.1;color:${SLATE};padding-bottom:calc(var(--k)*.8mm);border-bottom:calc(var(--k)*.45mm) dashed ${SLATE};margin-bottom:calc(var(--k)*1.8mm)}
.theme-chalk .wl{font-size:calc(1.5em*var(--ls,1));line-height:1.42}
.theme-chalk .wl li{position:relative;padding-inline-start:1.35em;text-transform:uppercase;letter-spacing:.04em}
.theme-chalk .wl li::before{content:"";position:absolute;inset-inline-start:0;top:.3em;width:.82em;height:.82em;border:calc(var(--k)*.4mm) solid ${SLATE};border-radius:.2em;background:#fff}
.theme-chalk .msg{margin-top:calc(var(--k)*4mm)}
.theme-chalk .blanks{column-gap:calc(var(--k)*5mm);--bg:calc(var(--k)*1mm);font-family:"Caveat","Neucha",cursive;font-weight:700;font-size:1.7em;color:${SLATE};line-height:1}
.theme-chalk .blanks span{width:1.1em;height:1.5em;border-bottom:calc(var(--k)*.5mm) solid ${SLATE}}
.theme-chalk .hint{margin-top:calc(var(--k)*1.4mm);font-size:1.15em;line-height:1.25;color:#4d6a60}
.theme-chalk .foot{margin-top:calc(var(--k)*4mm);padding-top:calc(var(--k)*2mm);border-top:calc(var(--k)*.35mm) solid #d5dad6;text-align:center;font-size:1.2em;color:#4d6a60}
`,
};
