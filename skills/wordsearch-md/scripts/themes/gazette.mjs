// Gazette: the puzzle page of a broadsheet. Heavy rules, a Didone headline, a hairline grid,
// small-caps word columns. Black ink on newsprint, with one spot red for the hidden message.

const INK = '#121212';
const PAPER = '#f4f4f0';
const RED = '#c4281c';
const HAIR = 'rgba(18,18,18,.3)';

export default {
  id: 'gazette',
  label: 'Newspaper puzzle page',
  mood: 'A broadsheet puzzle column: heavy rules, a Didone headline, a hairline grid, small-caps words.',
  fonts: ['Playfair+Display:ital,wght@0,700;0,900;1,500;1,700', 'Libre+Franklin:wght@500;600;800'],
  css: `
.theme-gazette{background:${PAPER};color:${INK};font-family:"Libre Franklin","Helvetica Neue",Arial,sans-serif;padding:calc(var(--k)*11mm) calc(var(--k)*13mm) calc(var(--k)*10mm)}
.theme-gazette .head{text-align:center;border-top:calc(var(--k)*1.6mm) solid ${INK};padding-top:calc(var(--k)*1.2mm);margin-bottom:calc(var(--k)*5mm)}
.theme-gazette .subtitle{display:block;border-top:calc(var(--k)*.3mm) solid ${INK};border-bottom:calc(var(--k)*.3mm) solid ${INK};padding:calc(var(--k)*1.3mm) 0 calc(var(--k)*1.1mm);font-weight:600;font-size:.82em;line-height:1;letter-spacing:.3em;text-transform:uppercase}
.theme-gazette .title{font-family:"Playfair Display","Libre Franklin",Georgia,serif;font-weight:900;font-size:4.6em;line-height:.98;letter-spacing:-.012em;margin:calc(var(--k)*3.2mm) 0 calc(var(--k)*2.6mm);text-wrap:balance}
.theme-gazette .how,.theme-gazette .stamp{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:500;font-size:1.22em;line-height:1.3;padding-bottom:calc(var(--k)*2.8mm);border-bottom:calc(var(--k)*1.1mm) double ${INK}}
.theme-gazette .stamp{font-weight:700;letter-spacing:.04em}
.theme-gazette .board{background:#fff;border:calc(var(--k)*1.2mm) solid ${INK};box-shadow:0 0 0 calc(var(--k)*.35mm) ${PAPER},0 0 0 calc(var(--k)*.7mm) ${INK}}
.theme-gazette .cells{font-family:"Libre Franklin","Helvetica Neue",Arial,sans-serif;font-weight:700;font-size:calc(100cqw / var(--n) * .58);
  background-image:linear-gradient(to right,${HAIR} 0,${HAIR} calc(var(--k)*.18mm),transparent calc(var(--k)*.18mm)),linear-gradient(to bottom,${HAIR} 0,${HAIR} calc(var(--k)*.18mm),transparent calc(var(--k)*.18mm));
  background-size:calc(100% / var(--n)) calc(100% / var(--n))}
.theme-gazette .cells .in{font-weight:800}
.theme-gazette .cells .m{color:${RED}}
.theme-gazette .hl{fill:rgba(18,18,18,.1);stroke:${INK};stroke-width:.07}
.theme-gazette .list{margin-top:calc(var(--k)*5mm)}
.theme-gazette .lh,.theme-gazette .mh{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:700;font-size:1.5em;line-height:1.1;padding-bottom:calc(var(--k)*1.2mm);border-bottom:calc(var(--k)*.3mm) solid ${INK};margin-bottom:calc(var(--k)*2mm)}
.theme-gazette .wl{column-gap:calc(var(--k)*6mm);column-rule:calc(var(--k)*.25mm) solid ${INK};font-size:calc(.95em*var(--ls,1))}
.theme-gazette .wl li{font-weight:600;letter-spacing:.14em;text-transform:uppercase;line-height:1.2;padding:calc(var(--k)*.95mm) 0;border-bottom:calc(var(--k)*.2mm) dotted #777}
.theme-gazette .msg{margin-top:calc(var(--k)*4mm)}
.theme-gazette .blanks{column-gap:calc(var(--k)*4mm);--bg:calc(var(--k)*.8mm);font-weight:800;font-size:1.25em;color:${RED};line-height:1}
.theme-gazette .blanks span{width:1.5em;height:1.7em;border:calc(var(--k)*.35mm) solid ${INK};background:#fff;align-items:center}
.theme-gazette .hint{margin-top:calc(var(--k)*1.6mm);font-style:italic;font-family:"Playfair Display",Georgia,serif;font-size:1.05em;line-height:1.3}
.theme-gazette .foot{margin-top:calc(var(--k)*4mm);padding-top:calc(var(--k)*1.6mm);border-top:calc(var(--k)*.3mm) solid ${INK};text-align:center;font-size:.78em;font-weight:600;letter-spacing:.2em;text-transform:uppercase}
`,
};
