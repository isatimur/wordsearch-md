// Terminal: a retro screen. Near-black page, phosphor green monospace, a bracketed board,
// a word list like a checklist, and inverse-video highlights in ANSI colours on the key.
// It uses a lot of ink; the notes in themes.md say so.

const BG = '#09100b';
const GREEN = '#6dff9c';
const DIM = '#2f8a53';
const ANSI = ['#6dff9c', '#ffc233', '#5de4ff', '#ff7ad9', '#ff6b5e', '#8aa8ff'];

const marks = ANSI.map((c, i) => `.theme-terminal .hl.c${i}{fill:${c};stroke:none}\n.theme-terminal .cells .in.c${i}{color:${BG}}\n.theme-terminal.kind-key .wl li.c${i}::before{color:${c}}`).join('\n');

export default {
  id: 'terminal',
  label: 'Retro terminal',
  mood: 'A phosphor-green screen: monospace letters, a bracketed board, a checklist of words, inverse-video answers.',
  fonts: ['VT323', 'JetBrains+Mono:wght@400;700'],
  css: `
.theme-terminal{background-color:${BG};color:${GREEN};font-family:"JetBrains Mono","IBM Plex Mono",ui-monospace,Menlo,monospace;padding:calc(var(--k)*13mm) calc(var(--k)*14mm) calc(var(--k)*12mm);
  background-image:radial-gradient(ellipse at 50% 40%,rgba(109,255,156,.07),transparent 70%),repeating-linear-gradient(to bottom,rgba(0,0,0,0) 0,rgba(0,0,0,0) calc(var(--k)*.7mm),rgba(0,0,0,.18) calc(var(--k)*.7mm),rgba(0,0,0,.18) calc(var(--k)*.95mm))}
.theme-terminal .head{margin-bottom:calc(var(--k)*5mm);padding-bottom:calc(var(--k)*3.4mm);border-bottom:calc(var(--k)*.4mm) dashed ${DIM}}
.theme-terminal .subtitle{font-size:1em;letter-spacing:.06em;color:${DIM};text-transform:uppercase}
.theme-terminal .subtitle::before{content:"# "}
.theme-terminal .title{font-family:"VT323","JetBrains Mono",ui-monospace,monospace;font-weight:400;font-size:5.6em;line-height:.92;letter-spacing:.01em;text-transform:uppercase;text-shadow:0 0 calc(var(--k)*1.4mm) rgba(109,255,156,.55);margin:calc(var(--k)*1.4mm) 0 calc(var(--k)*2.4mm)}
.theme-terminal .title::before{content:"> "}
.theme-terminal .title::after{content:"_";margin-inline-start:.08em}
.theme-terminal .how{font-size:1em;line-height:1.45;color:#b8ffd0;max-width:92%}
.theme-terminal .stamp{display:inline-block;padding:calc(var(--k)*.4mm) calc(var(--k)*2.6mm);background:${GREEN};color:${BG};font-weight:700;font-size:1.2em;letter-spacing:.14em;text-transform:uppercase}
.theme-terminal .board{padding:calc(var(--k)*3mm);border:calc(var(--k)*.5mm) solid ${GREEN};box-shadow:0 0 calc(var(--k)*3mm) rgba(109,255,156,.3),inset 0 0 calc(var(--k)*5mm) rgba(109,255,156,.1)}
.theme-terminal .cells{font-weight:700;font-size:calc(100cqw / var(--n) * .6);text-shadow:0 0 calc(var(--k)*.9mm) rgba(109,255,156,.5)}
.theme-terminal .cells .in{font-weight:700;text-shadow:none}
.theme-terminal .cells .m{text-decoration:underline;text-underline-offset:.14em}
.theme-terminal .hl{opacity:.94}
${marks}
.theme-terminal .list{margin-top:calc(var(--k)*5mm)}
.theme-terminal .lh,.theme-terminal .mh{font-size:1.05em;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${DIM};margin-bottom:calc(var(--k)*1.8mm)}
.theme-terminal .lh::before,.theme-terminal .mh::before{content:"$ "}
.theme-terminal .wl{column-gap:calc(var(--k)*4mm);font-size:calc(1.05em*var(--ls,1));font-weight:700}
.theme-terminal .wl li{padding:calc(var(--k)*.7mm) 0;text-transform:uppercase;letter-spacing:.08em;line-height:1.25}
.theme-terminal .wl li::before{content:"[ ] ";color:${DIM};white-space:pre}
.theme-terminal.kind-key .wl li::before{content:"[x] "}
.theme-terminal .msg{margin-top:calc(var(--k)*4mm)}
.theme-terminal .blanks{column-gap:calc(var(--k)*4mm);--bg:calc(var(--k)*.8mm);font-weight:700;font-size:1.2em;color:${GREEN};line-height:1}
.theme-terminal .blanks span{width:1.4em;height:1.6em;border:calc(var(--k)*.35mm) solid ${DIM};align-items:center}
.theme-terminal .hint{margin-top:calc(var(--k)*1.8mm);font-size:.92em;line-height:1.4;color:${DIM}}
.theme-terminal .foot{margin-top:calc(var(--k)*4mm);padding-top:calc(var(--k)*2mm);border-top:calc(var(--k)*.4mm) dashed ${DIM};font-size:.9em;letter-spacing:.06em;color:${DIM}}
`,
};
