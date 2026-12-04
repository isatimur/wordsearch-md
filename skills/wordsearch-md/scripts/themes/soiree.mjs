// Soiree: a party game on fine stationery. Italic Garamond title, a double gold frame, quiet
// letters, centred words with small diamonds. Plum ink, rose gold, blush and sage.

const PLUM = '#3d2340';
const GOLD = '#b27a6e';
const GOLD_SOFT = '#d9b9ad';
const PAPER = '#fdf9f7';
const HL = ['#f3c6d0', '#cfe3d1', '#e1d3f0', '#f4dfa8', '#c9e4ee', '#f7cdb3'];
const HL_LINE = ['#c06a86', '#6f9a78', '#8e6bb0', '#b8923a', '#5b95ab', '#c98458'];

const marks = HL.map((c, i) => `.theme-soiree .hl.c${i}{fill:${c}cc;stroke:${HL_LINE[i]}}`).join('\n');

export default {
  id: 'soiree',
  label: 'Elegant party',
  mood: 'Fine stationery for a shower or a garden party: italic Garamond, a double gold frame, blush and sage.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600', 'Cormorant+SC:wght@500;600'],
  css: `
.theme-soiree{background:${PAPER};color:${PLUM};font-family:"Cormorant Garamond","EB Garamond","Iowan Old Style",Georgia,serif;padding:calc(var(--k)*17mm) calc(var(--k)*18mm) calc(var(--k)*15mm);
  background-image:radial-gradient(ellipse at 50% 0,#f9e6e8 0,transparent 55%),radial-gradient(ellipse at 50% 100%,#e8f0e6 0,transparent 50%)}
.theme-soiree::before{content:"";position:absolute;inset:calc(var(--k)*7mm);border:calc(var(--k)*.45mm) solid ${GOLD};pointer-events:none;z-index:2}
.theme-soiree::after{content:"";position:absolute;inset:calc(var(--k)*9.2mm);border:calc(var(--k)*.2mm) solid ${GOLD_SOFT};pointer-events:none;z-index:2}
.theme-soiree .head{text-align:center;margin-bottom:calc(var(--k)*5mm)}
.theme-soiree .subtitle{font-family:"Cormorant SC","Cormorant Garamond",serif;font-weight:600;font-size:1.35em;letter-spacing:.32em;color:${GOLD};text-transform:lowercase;font-variant:small-caps;margin-bottom:calc(var(--k)*1.6mm)}
.theme-soiree .title{font-style:italic;font-weight:500;font-size:4.5em;line-height:1;letter-spacing:-.004em;text-wrap:balance}
.theme-soiree .head::after{content:"";display:block;width:calc(var(--k)*46mm);height:calc(var(--k)*2.4mm);margin:calc(var(--k)*3.4mm) auto 0;
  background:linear-gradient(${GOLD},${GOLD}) left center/calc(var(--k)*17mm) calc(var(--k)*.25mm) no-repeat,linear-gradient(${GOLD},${GOLD}) right center/calc(var(--k)*17mm) calc(var(--k)*.25mm) no-repeat,
  radial-gradient(circle at 50% 50%,${GOLD} 0,${GOLD} calc(var(--k)*.9mm),transparent calc(var(--k)*1mm))}
.theme-soiree .how{margin-top:calc(var(--k)*3mm);font-style:italic;font-weight:500;font-size:1.4em;line-height:1.3}
.theme-soiree .stamp{margin-top:calc(var(--k)*3mm);font-family:"Cormorant SC","Cormorant Garamond",serif;font-weight:600;font-size:1.7em;letter-spacing:.34em;color:${GOLD};font-variant:small-caps}
.theme-soiree .board{padding:calc(var(--k)*2.6mm);border:calc(var(--k)*.35mm) solid ${GOLD};outline:calc(var(--k)*.2mm) solid ${GOLD_SOFT};outline-offset:calc(var(--k)*1.2mm);background:rgba(255,255,255,.6)}
.theme-soiree .cells{font-weight:600;font-size:calc(100cqw / var(--n) * .64);letter-spacing:.02em}
.theme-soiree .cells .in{font-weight:700}
.theme-soiree .cells .m{color:#b04a6a;font-style:italic}
.theme-soiree .hl{stroke-width:.05}
${marks}
.theme-soiree .list{margin-top:calc(var(--k)*6mm);text-align:center}
.theme-soiree .lh,.theme-soiree .mh{font-family:"Cormorant SC","Cormorant Garamond",serif;font-weight:600;font-size:1.45em;letter-spacing:.3em;color:${GOLD};font-variant:small-caps;margin-bottom:calc(var(--k)*2mm)}
.theme-soiree .wl{column-gap:calc(var(--k)*3mm);font-size:calc(1.5em*var(--ls,1));font-weight:600;text-align:center}
.theme-soiree .wl li{padding:calc(var(--k)*.9mm) 0;font-style:italic;letter-spacing:.03em;line-height:1.15}
.theme-soiree .wl li::before{content:"";display:inline-block;width:.32em;height:.32em;margin-inline-end:.55em;background:${GOLD};transform:rotate(45deg);vertical-align:.14em}
.theme-soiree .msg{margin-top:calc(var(--k)*3.6mm);text-align:center}
.theme-soiree .blanks{justify-content:center;column-gap:calc(var(--k)*5mm);--bg:calc(var(--k)*1.2mm);font-weight:600;font-size:1.65em;font-style:italic;color:#b04a6a;line-height:1}
.theme-soiree .blanks span{width:1.1em;height:1.5em;border-bottom:calc(var(--k)*.35mm) solid ${GOLD}}
.theme-soiree .hint{margin-top:calc(var(--k)*1.6mm);font-style:italic;font-size:1.2em;line-height:1.25}
.theme-soiree .foot{margin-top:calc(var(--k)*3.6mm);text-align:center;font-family:"Cormorant SC","Cormorant Garamond",serif;font-weight:600;font-size:1.15em;letter-spacing:.2em;color:${GOLD}}
`,
};
