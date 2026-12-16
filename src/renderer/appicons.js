// Shared by the icon build, main process and renderer. The first icon is also the packaged default.
const APP_ICONS = [
  { id: 'ultraviolet', name: 'Ultraviolet', file: 'icon' },
  { id: 'porcelain', name: 'Porcelain', file: 'icon-porcelain' },
  { id: 'eclipse', name: 'Eclipse', file: 'icon-eclipse' },
  { id: 'solstice', name: 'Solstice', file: 'icon-solstice' },
  { id: 'classic', name: 'Classic', file: 'icon-classic' },
];

function appIconChoice(id) {
  return APP_ICONS.find((choice) => choice.id === id) || APP_ICONS[0];
}

function setAppIconStyle(id) {
  document.documentElement.style.setProperty('--app-icon', `url("../../assets/${appIconChoice(id).file}.png")`);
}

if (typeof module === 'object' && module.exports) module.exports = { APP_ICONS, appIconChoice };
