import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import QRCode from 'qrcode';
import sharp from 'sharp';
import {
  certificateUrl,
  formatIssueDate,
} from '@/components/learn/academy/certificates';

const W = 1200;
const H = 800;
const ink = '#0c1d3e';
const blue = '#135ccb';
const slate = '#465d79';
const dir = join(process.cwd(), 'public');
const fonts = [400, 700].map((weight) => {
  const data = readFileSync(
    join(dir, 'fonts/certificates/inter-' + weight + '.woff'),
  );
  return { data, font: fontkit.create(data) };
});
const logo = readFileSync(join(dir, 'lightLogo.png')).toString('base64');

// All displayed values are laid out once. The PNG uses glyph outlines so it
// also works on a minimal server with no system fonts. The PDF embeds text.
function line(value, x, y, size, weight = 0, color = ink, width = 1000) {
  const { font } = fonts[weight];
  const run = font.layout(value);
  const scale = Math.min(size / font.unitsPerEm, width / run.advanceWidth);
  return {
    value,
    x,
    y,
    size: scale * font.unitsPerEm,
    weight,
    color,
    run,
    scale,
  };
}

function outlines({ x, y, color, run, scale }) {
  let cursor = 0;
  const paths = run.glyphs.map((glyph, i) => {
    const pos = run.positions[i];
    const dx = cursor + pos.xOffset;
    cursor += pos.xAdvance;
    return (
      '<path transform="translate(' +
      dx +
      ' ' +
      pos.yOffset +
      ')" d="' +
      glyph.path.toSVG() +
      '"/>'
    );
  });
  return (
    '<g fill="' +
    color +
    '" transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    scale +
    ' ' +
    -scale +
    ')">' +
    paths.join('') +
    '</g>'
  );
}

function qr(url) {
  const { size, data } = QRCode.create(url, {
    errorCorrectionLevel: 'M',
  }).modules;
  const dots = [];
  data.forEach((on, i) => {
    if (on)
      dots.push('M' + (i % size) + ' ' + Math.floor(i / size) + 'h1v1h-1z');
  });
  return (
    '<g transform="translate(986 592) scale(' +
    130 / size +
    ')"><rect x="-4" y="-4" width="' +
    (size + 8) +
    '" height="' +
    (size + 8) +
    '" fill="white"/><path fill="' +
    ink +
    '" d="' +
    dots.join('') +
    '"/></g>'
  );
}

function background(url) {
  const curves = Array.from(
    { length: 38 },
    (_, i) =>
      '<path d="M ' +
      (610 + 12 * i) +
      ' -40 C ' +
      (955 + 5 * i) +
      ' 55 ' +
      (725 + 9 * i) +
      ' ' +
      (356 - 7 * i) +
      ' 1240 ' +
      (416 - 6 * i) +
      '"/>',
  ).join('');
  const rays = Array.from(
    { length: 48 },
    (_, i) =>
      '<path transform="rotate(' +
      i * 7.5 +
      ')" d="M0 -71V-78" stroke="#83b7f9" stroke-width="2"/>',
  ).join('');
  return (
    '<rect width="1200" height="800" fill="#ffffff"/>' +
    '<path fill="#edf4ff" d="M594 0H1200V425C763 370 941 63 594 0Z"/>' +
    '<g fill="none" stroke="#95b9ed" stroke-width="1.3" opacity=".50">' +
    curves +
    '</g>' +
    '<path fill="#1766d8" d="M0 0h1200v10H0z"/>' +
    '<image x="42" y="29" width="134" height="134" xlink:href="data:image/png;base64,' +
    logo +
    '"/>' +
    '<g transform="translate(1020 167)"><circle r="90" fill="#fff" stroke="#a5c4f8" stroke-width="2"/>' +
    '<circle r="83" fill="#113c8b"/>' +
    rays +
    '<circle r="65" fill="#155ac2" stroke="#80bafe" stroke-width="1.5"/>' +
    '<path d="M0-43L36-29V-2Q36 28 0 46Q-36 28-36-2V-29Z" stroke="white" stroke-width="5" fill="none" stroke-linejoin="round"/>' +
    '<path d="M-17-1L-5 11L19-13" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    '<path stroke="#c8d8ec" stroke-width="2" d="M76 557H1124"/>' +
    qr(url)
  );
}

function layout(certificate) {
  const url = certificateUrl(certificate);
  const name = Array.from(certificate.username).slice(0, 64).join('');
  const rows = [
    line('CTFGuide', 154, 110, 40, 1),
    line(
      'C E R T I F I C A T E   O F   C O M P L E T I O N',
      78,
      216,
      20,
      1,
      blue,
    ),
    line('@' + name, 74, 318, 76, 1, ink, 852),
    line('completed the CTFGuide lesson', 78, 382, 27, 0, slate),
    line(certificate.lessonTitle, 76, 452, 46, 1, ink, 1044),
    line(
      certificate.pathTitle + '   /   ' + certificate.moduleTitle,
      78,
      506,
      26,
      0,
      slate,
      1040,
    ),
    line('ISSUED', 78, 617, 16, 1, blue),
    line(formatIssueDate(certificate.issuedAt), 78, 656, 23, 1),
    line('CERTIFICATE ID', 376, 617, 16, 1, blue),
    line(certificate.id, 376, 656, 21, 1, ink, 565),
    line(
      'Verify at ' + url.replace(/^https?:\/\//, ''),
      78,
      718,
      19,
      0,
      slate,
      856,
    ),
  ];
  return { url, rows };
}

async function render(url, rows, width) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 800" width="' +
    width +
    '" height="' +
    Math.round((width * H) / W) +
    '">' +
    background(url) +
    rows.map(outlines).join('') +
    '</svg>';
  return sharp(Buffer.from(svg)).png().toBuffer();
}

export async function certificateImage(certificate, social) {
  const { url, rows } = layout(certificate);
  if (!social) return render(url, rows, 1800);
  const card = await render(url, rows, 900);
  return sharp({
    create: { width: 1200, height: 630, channels: 3, background: '#0e2142' },
  })
    .composite([{ input: card, gravity: 'center' }])
    .png()
    .toBuffer();
}

export async function certificatePdf(certificate) {
  const { PDFDocument, PDFName, PDFString, rgb } = await import('pdf-lib');
  const { url, rows } = layout(certificate);
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle('CTFGuide · ' + certificate.lessonTitle);
  pdf.setAuthor('CTFGuide');
  pdf.setSubject(certificate.id);
  const page = pdf.addPage([W, H]);
  const embedded = await Promise.all(
    fonts.map(({ data }) => pdf.embedFont(data, { subset: true })),
  );
  page.drawImage(await pdf.embedPng(await render(url, [], 2400)), {
    x: 0,
    y: 0,
    width: W,
    height: H,
  });
  for (const row of rows) {
    const [r, g, b] = row.color
      .match(/[a-f0-9]{2}/gi)
      .map((v) => parseInt(v, 16) / 255);
    page.drawText(row.value, {
      font: embedded[row.weight],
      size: row.size,
      x: row.x,
      y: H - row.y,
      color: rgb(r, g, b),
    });
  }
  const links = [
    [75, 68, 942, 106],
    [968, 60, 1130, 229],
  ].map((Rect) =>
    pdf.context.register(
      pdf.context.obj({
        Type: 'Annot',
        Subtype: 'Link',
        Rect,
        Border: [0, 0, 0],
        A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
      }),
    ),
  );
  page.node.set(PDFName.of('Annots'), pdf.context.obj(links));
  return Buffer.from(await pdf.save());
}
