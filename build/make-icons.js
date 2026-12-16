// Makes every Ultima icon from the artwork in logos/: run `npm run icons` after changing it. Each picture is cropped to a
// square round its visible pixels, then each size is drawn from the full resolution picture, so the small taskbar sizes
// stay crisp.
//   logos/variants/ and the original purple badge (Classic): each gets the same three outputs with its own base name
//     assets/icon.ico            exe, window and taskbar icon (16…256)
//     assets/icon.png            256 px, for electron-builder and anything that wants a PNG
//     assets/icon-mac.png        1024 px, the same tight transparent crop for the .icns and custom Dock icons
//   logos/ultima_browser_emblem_transparent.png    the bare emblem
//     src/renderer/logo.png      the welcome screen
//     installer/ui/emblem.png    the installer's title card
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { APP_ICONS } = require('../src/renderer/appicons');

const root = path.resolve(__dirname, '..');
const pictures = {
  classic: { file: path.join(root, 'logos', '1_purple_gradient_badge_transparent.png'), margin: 1.03 },
  emblem: { file: path.join(root, 'logos', 'ultima_browser_emblem_transparent.png'), margin: 1.08 },
};
const icoSizes = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ultima-icons-'));

// [size, file, picture]
const pngs = [
  [128, path.join(root, 'src', 'renderer', 'logo.png'), 'emblem'],
  [640, path.join(root, 'installer', 'ui', 'emblem.png'), 'emblem'],
];
for (const { id, file } of APP_ICONS) {
  if (id !== 'classic') pictures[id] = { file: path.join(root, 'logos', 'variants', id + '.png'), margin: 1.03 };
  pngs.push([256, path.join(root, 'assets', file + '.png'), id],
    [1024, path.join(root, 'assets', file + '-mac.png'), id]);
}
const jobs = [...pngs];
for (const { id } of APP_ICONS) {
  for (const size of icoSizes) jobs.push([size, path.join(tmp, `${id}-${size}.png`), id]);
}
const ps = `Add-Type -AssemblyName System.Drawing
  # a picture and the square round its visible pixels, with room to spare (margin: the square's size over theirs)
  function Load($file, $margin) {
    $b = [System.Drawing.Bitmap]::FromFile($file)
    $data = $b.LockBits((New-Object System.Drawing.Rectangle 0, 0, $b.Width, $b.Height), 'ReadOnly', 'Format32bppArgb')
    $bytes = New-Object byte[] ($data.Stride * $b.Height); [Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length); $b.UnlockBits($data)
    $minX = $b.Width; $minY = $b.Height; $maxX = 0; $maxY = 0
    for ($y = 0; $y -lt $b.Height; $y++) { $row = $y * $data.Stride; for ($x = 0; $x -lt $b.Width; $x++) {
      if ($bytes[$row + $x * 4 + 3] -gt 8) { if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }; if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y } } } }
    $side = [int]([Math]::Max($maxX - $minX + 1, $maxY - $minY + 1) * $margin)
    return @{ Bitmap = $b; Crop = (New-Object System.Drawing.Rectangle ([int](($minX + $maxX - $side) / 2)), ([int](($minY + $maxY - $side) / 2)), $side, $side) }
  }
  $pictures = @{ ${Object.entries(pictures).map(([k, p]) => `'${k}' = (Load '${p.file}' ${p.margin})`).join('; ')} }
  # Solstice is full bleed. Round its corners at source resolution before rendering the smaller sizes.
  $sun = $pictures.solstice.Bitmap
  $tile = New-Object System.Drawing.Bitmap $sun.Width, $sun.Height
  $g = [System.Drawing.Graphics]::FromImage($tile)
  $g.SmoothingMode = 'AntiAlias'
  $shape = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = [int]($sun.Width * 0.42)
  $shape.AddArc(0, 0, $d, $d, 180, 90)
  $shape.AddArc(($sun.Width - $d), 0, $d, $d, 270, 90)
  $shape.AddArc(($sun.Width - $d), ($sun.Height - $d), $d, $d, 0, 90)
  $shape.AddArc(0, ($sun.Height - $d), $d, $d, 90, 90)
  $shape.CloseFigure()
  $brush = New-Object System.Drawing.TextureBrush $sun
  $g.FillPath($brush, $shape)
  $brush.Dispose(); $shape.Dispose(); $g.Dispose(); $sun.Dispose()
  $pictures.solstice.Bitmap = $tile
  foreach ($job in @(${jobs.map(([s, out, pic]) => `@(${s}, '${out}', '${pic}')`).join(', ')})) {
    $s = $job[0]; $pic = $pictures[$job[2]]
    $d = New-Object System.Drawing.Bitmap $s, $s, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($d)
    $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
    $g.DrawImage($pic.Bitmap, (New-Object System.Drawing.Rectangle 0, 0, $s, $s), $pic.Crop, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    if ($s -eq 1024) {
      # Clear stray barely visible pixels in the transparent margin, including their matte color.
      $bits = $d.LockBits((New-Object System.Drawing.Rectangle 0, 0, $s, $s), 'ReadWrite', 'Format32bppArgb')
      $pixels = New-Object int[] ($s * $s)
      [Runtime.InteropServices.Marshal]::Copy($bits.Scan0, $pixels, 0, $pixels.Length)
      for ($i = 0; $i -lt $pixels.Length; $i++) {
        if ((($pixels[$i] -shr 24) -band 255) -le 8) { $pixels[$i] = 0 }
      }
      [Runtime.InteropServices.Marshal]::Copy($pixels, 0, $bits.Scan0, $pixels.Length)
      $d.UnlockBits($bits)
    }
    $d.Save($job[1], [System.Drawing.Imaging.ImageFormat]::Png); $d.Dispose() }
  foreach ($p in $pictures.Values) { $p.Bitmap.Dispose() }`;
execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });

// The .ico: PNG-compressed entries, as Windows has read since Vista
function writeIco({ id, file }) {
  const images = icoSizes.map((s) => fs.readFileSync(path.join(tmp, `${id}-${s}.png`)));
  const header = Buffer.alloc(6 + 16 * icoSizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(icoSizes.length, 4);
  let offset = header.length;
  icoSizes.forEach((s, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(s % 256, e);
    header.writeUInt8(s % 256, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(images[i].length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += images[i].length;
  });
  fs.writeFileSync(path.join(root, 'assets', file + '.ico'), Buffer.concat([header, ...images]));
}
APP_ICONS.forEach(writeIco);
fs.rmSync(tmp, { recursive: true, force: true });

for (const f of [...APP_ICONS.map(({ file }) => 'assets/' + file + '.ico'), ...pngs.map(([, p]) => path.relative(root, p))]) {
  console.log(`  ${f.replace(/\\/g, '/')}  ${(fs.statSync(path.join(root, f)).size / 1024).toFixed(0)} KB`);
}
