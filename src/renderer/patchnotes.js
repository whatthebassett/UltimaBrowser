// Patch notes, newest first, shown in Settings → About. Add an entry for each release (version as in package.json).
// The first release describes what Ultima is (intro + features, no labels); later ones list changes by section.
// Each item is [what, one short plain sentence on it]; sections without items are left out.
// A big feature can get its own area at the top of its release (`highlights`): { title, icon, text: a few plain
// sentences on what it is, items: [what, one short sentence] for its parts }.
const PATCH_NOTES = [
  {
    version: '0.7.1',
    date: '2026-12-15',
    new: [
      ['App icons', 'Ultraviolet is the new default. In Settings → Appearance → App icon, you can switch to Porcelain, Eclipse, Solstice or the original Classic icon.'],
      ['Zoom with Ctrl + scroll', 'Hold Ctrl and scroll to zoom smoothly. The zoom percentage appears next to the pointer.'],
      ['Folder icons', 'Give any tab folder an emoji. Right-click a folder and choose Icon, then pick one or search by name.'],
      ['Liquid Glass', 'The Control Palette now has a glass effect. Turn it off in Settings → Address bar → Control Palette.'],
    ],
    improved: [
      ['Control Palette history', 'Recent pages appear below your open tabs. Scroll or arrow down to load ten more at a time.'],
    ],
    fixed: [
      ['Windows icons', 'Your app icon choice now applies to the taskbar, shortcuts and Ultima’s installation folder.'],
      ['Mac Dock icon', 'The icon uses more of the available space and keeps its corners transparent.'],
    ],
  },
  {
    version: '0.7.0',
    date: '2026-12-09',
    highlights: [
      {
        title: 'The Side Page',
        icon: 'sidebar',
        text: 'Press Alt+Right and a second page slides in beside the one you’re on. Keep your lists, your extensions or a whole website open next to your tabs while you browse. Press Alt+Right again to tuck it away.',
        items: [
          ['Waypoints, History and Downloads', 'Your lists stay open beside the page as you browse.'],
          ['Websites', 'Press + to keep the site you’re on open in the Side Page, like chat or music.'],
          ['Extensions', 'See all your extensions, and pin their buttons along the top.'],
          ['Extension side panels', 'Extensions with their own side panel open here too.'],
          ['Picks up where you left off', 'It opens on whatever it showed last.'],
          ['Any width', 'Drag its edge to make it wider or narrower.'],
        ],
      },
      {
        title: 'A cleaner window',
        icon: 'window',
        text: 'The header is gone. Your page is a rounded card that runs nearly to the top of the window. Point at the top edge and a thin strip slides down with your Waypoints and the window buttons.',
        items: [
          ['Address bar tools', 'Zoom, passwords, translate and the other header buttons now sit in the address bar.'],
          ['Centered Waypoints', 'Your Waypoints sit in the middle of the strip.'],
        ],
      },
    ],
    new: [
      ['Hide the sidebar with Alt+Left', 'Press it again to bring the sidebar back.'],
      ['Intensity per color', 'Each color in a theme now has its own intensity.'],
      ['Same for every color', 'A checkbox in the theme editor sets lightness and intensity for all colors at once.'],
      ['Pin from the page', 'Right-click a page to pin its tab or add it to Essentials.'],
    ],
    improved: [
      ['Back and Forward', 'Now Ctrl+[ and Ctrl+] (Cmd on Mac). Your mouse’s back and forward buttons still work.'],
      ['Split view', 'Dragging a page to the other side shows it as a card.'],
      ['Essentials icon', 'Essentials have their own icon, so they aren’t mixed up with Waypoints.'],
    ],
    fixed: [
      ['Sign-ins', 'Sign-ins that open in a new tab, like YouTube Studio’s “Verify it’s you”, now finish.'],
      ['Maximized windows', 'The top strip is easier to reach when the window is maximized.'],
    ],
  },
  {
    version: '0.6.5',
    date: '2026-12-08',
    fixed: [
      ['Mouse scrolling', 'Scrolling with a mouse no longer goes back or reloads the page when trackpad gestures are set to Trackpad only.'],
    ],
  },
  {
    version: '0.6.4',
    date: '2026-12-08',
    new: [
      ['Addresses and cards', 'Ultima saves your addresses and payment cards and fills them in at checkout.'],
      ['Import from password managers', 'Bring your logins, cards and addresses from Bitwarden, 1Password, LastPass and more.'],
      ['Trackpad gestures setting', 'Turn swipes off, keep them to a trackpad, or use them with a mouse wheel too.'],
      ['Clear tabs', 'A Clear button beside New Tab closes the tabs below it, except the one you’re on.'],
    ],
    improved: [
      ['Download progress', 'A half ring over the Downloads button fills as your downloads come in.'],
      ['Edit sidebar', 'The Edit sidebar panel now opens in the bottom left corner, beside the sidebar.'],
    ],
    fixed: [
      ['Security', 'Ultima now runs on Chromium 156.0.8078.109, with its latest security fixes.'],
    ],
  },
  {
    version: '0.6.3',
    date: '2026-11-13',
    highlights: [
      {
        title: 'Chromium 156',
        icon: 'bolt',
        text: 'Ultima moves up four Chromium versions, from 152 to 156, with all of their security fixes.',
        items: [
          ['JPEG XL images', 'Pages can show JPEG XL, a newer image format that looks sharp at small file sizes.'],
          ['Spatial audio', 'Sites can stream immersive 3D sound in the open IAMF format.'],
          ['Menus stay open', 'Pop-up menus on sites no longer close when you scroll by touch or right-click.'],
          ['Fewer broken pages', 'A page that hits a network hiccup can try loading its missing parts again.'],
          ['Sturdier site storage', 'Data that sites save in your browser uses a new, more reliable engine.'],
          ['Safer pages and images', 'SVG images and XML are now read by memory-safe code.'],
        ],
      },
    ],
    fixed: [
      ['Fewer robot checks', 'Ultima tells sites which browser it is the way Chrome does, so Google asks less often whether you’re human.'],
    ],
  },
  {
    version: '0.6.2',
    date: '2026-11-12',
    highlights: [
      {
        title: 'A new password menu',
        icon: 'key',
        text: 'The menu that offers your saved logins has a new, cleaner look, and it fills sign-in forms on far more sites, however they’re built.',
        items: [
          ['Embedded sign-ins', 'Logins fill inside sign-in forms embedded from another site.'],
          ['Two-step sign-ins', 'The login you picked for your username is ready on the password page.'],
          ['Modern sites', 'Forms in pop-ups, forms that appear later and fields inside web components all fill.'],
          ['Keyboard', 'Use the arrow keys, Enter and Esc without leaving the page.'],
          ['Safer', 'A login only fills on its own site, never into another site’s frame.'],
        ],
      },
    ],
    new: [
      ['Open all folders', 'Ctrl+Shift+A opens every folder in your orbit, or closes them all.'],
    ],
    improved: [
      ['Extension updates', 'You can update an extension right away, without restarting Ultima.'],
      ['Click-to-use extensions', 'Extensions like Google Translate now work on the page you use them on.'],
    ],
    fixed: [
      ['Typing in extensions', 'Typing in an extension’s text boxes no longer sets off Ultima’s shortcuts.'],
      ['Mouse side buttons', 'Your mouse’s back and forward buttons switch orbits again anywhere on the sidebar.'],
      ['Tabs onto orbits', 'Dropping a tab on an orbit’s button moves it to that orbit.'],
    ],
  },
  {
    version: '0.6.1',
    date: '2026-11-10',
    highlights: [
      {
        title: 'Tabs in the taskbar',
        icon: 'monitor',
        text: 'Right-click Ultima in the Windows taskbar to see your open tabs, and pick one to jump straight to it.',
        items: [
          ['Every window', 'Tabs from all your windows show there, the window you used last first.'],
          ['Kept up to date', 'The list follows your tabs as you open, close, rename and switch them.'],
          ['Private stays private', 'Private tabs and windows are never listed.'],
          ['Works with recent items off', 'Your tabs still show if Windows is set not to show recent items.'],
        ],
      },
    ],
    improved: [
      ['Moving the window', 'Empty space in the sidebar works like the title bar: drag it to move or snap the window, or double-click to maximize.'],
      ['Top buttons', 'Dragging a button at the top of the sidebar snaps the window too.'],
      ['Browser icons', 'Import shows each browser with its own app icon instead of a letter.'],
      ['More browsers to import from', 'Import now brings over Safari, Opera, Opera GX, Arc and Dia, plus Beta, Dev, Canary and Nightly versions.'],
    ],
    fixed: [
      ['Security', 'Ultima now runs on Chromium 152.0.7977.169, with its latest security fixes.'],
    ],
  },
  {
    version: '0.6.0',
    date: '2026-11-06',
    highlights: [
      {
        title: 'Dangerous site warnings',
        icon: 'shield',
        text: 'Ultima warns you before you open a known phishing site, one that poses as your bank, your email or a shop to steal your password or card.',
        items: [
          ['Checked on your computer', 'Nothing you visit is sent anywhere to be checked.'],
          ['Downloads too', 'A download from a phishing site is stopped.'],
          ['Your call', 'Go back to safety, or carry on if you trust the site.'],
        ],
      },
      {
        title: 'Faster start',
        icon: 'bolt',
        text: 'Ultima opens about twice as fast. Its window appears right away, with your theme and tabs already in place.',
        items: [
          ['Ad blocker', 'The ad and tracker lists are ready in a fraction of the time.'],
          ['Extensions', 'Extensions no longer hold up the start.'],
        ],
      },
      {
        title: 'Crash reports',
        icon: 'activity',
        text: 'You can choose to send a report when Ultima crashes, to help fix problems faster.',
        items: [
          ['Off by default', 'Nothing is sent unless you turn it on.'],
        ],
      },
    ],
    improved: [
      ['Mini player in the sidebar', 'You can resize a video docked in the sidebar, so your tabs stay in view.'],
      ['Window buttons', 'The minimize, maximize and close buttons have Ultima\'s own icons.'],
    ],
    fixed: [
      ['Mini player', 'The mini player opens only when you send a video to it.'],
      ['Portrait videos', 'You can resize a portrait video in the mini player.'],
      ['Dragging the window', 'You can drag the window from anywhere in the row of buttons at the top of the sidebar, even between buttons and on greyed-out ones.'],
    ],
  },
  {
    version: '0.5.0',
    date: '2026-11-03',
    highlights: [
      {
        title: 'Translate pages',
        icon: 'translate',
        text: 'Ultima translates a page into your language in one click. When a page is in another language, a translate button appears in the address bar.',
        items: [
          ['Stays working', 'Links, buttons and formatting keep working on the translated page.'],
          ['New text too', 'Text the page adds later, like new comments, is translated as it appears.'],
          ['Always translate', 'Pick a language to translate every time its pages open.'],
          ['Show original', 'Go back to the page as it was in one click.'],
        ],
      },
      {
        title: 'Reader view',
        icon: 'book',
        text: 'Read articles without the ads, menus and clutter around them. A book appears in the address bar on pages that are articles.',
        items: [
          ['Your way', 'Make the text bigger or smaller, and pick light, sepia or dark.'],
          ['F9', 'Opens and closes Reader view.'],
        ],
      },
      {
        title: 'Screenshots',
        icon: 'camera',
        text: 'Take a screenshot of part of a page, what’s on screen, or the whole page, even the parts you’d have to scroll to.',
        items: [
          ['Copied and saved', 'Every screenshot is copied, ready to paste, and saved as a file.'],
          ['Your folder', 'Choose where screenshots go in Settings.'],
          ['Ctrl+Shift+X', 'Takes a screenshot (Cmd+Shift+X on a Mac).'],
        ],
      },
      {
        title: 'Import your open tabs',
        icon: 'import',
        text: 'Your open tabs now come over from Chrome, Edge, Brave and Vivaldi, along with your bookmarks and history.',
        items: [
          ['Pinned stays pinned', 'Pinned tabs come over as pinned tabs.'],
          ['Right where you were', 'Each tab opens on the page it was showing.'],
        ],
      },
    ],
    new: [
      ['Mac menu bar', 'On a Mac, the menu bar has Ultima’s commands and shortcuts, like Chrome’s.'],
      ['Glow loading animation', 'A new loading style: a glowing line that fills the address bar as the page loads.'],
    ],
    improved: [
      ['Loading status', 'With the loading animation off, a small status at the bottom shows the page loading.'],
      ['Spaces are now Orbits', 'Same feature, new name.'],
      ['Ultima in the title', 'The page’s title at the top now ends with Ultima’s logo and name.'],
      ['A new look for the name', 'The Ultima name is set in Michroma, in the welcome, Settings and the installer.'],
      ['Top buttons', 'Back, Forward and Reload stretch across the top of the sidebar, and dragging one moves the window.'],
    ],
    fixed: [
      ['Collapsed sidebar', 'Everything in the collapsed sidebar lines up in the middle, and your tabs always have room.'],
    ],
  },
  {
    version: '0.4.0',
    date: '2026-11-02',
    new: [
      ['Automatic updates', 'Ultima downloads new versions by itself and installs them when you close it.'],
      ['Mini player', 'Control what your other tabs are playing, and watch their videos, from a small player you can put anywhere.'],
      ['Browser sounds', 'An experimental soft tick when you click things in Ultima.'],
    ],
    improved: [
      ['Address bar menu', 'With tabs across the top, the address bar menu opens under its button.'],
    ],
    fixed: [
      ['Passkey pop-ups', 'Windows’ passkey prompt no longer pops up when your password manager extension handles passkeys.'],
      ['Data folder in Settings', 'A long folder path no longer squeezes its name in Settings → About.'],
    ],
  },
  {
    version: '0.3.1',
    date: '2026-10-30',
    fixed: [
      ['Middle-clicking Waypoints', 'Middle-clicking a Waypoint in a folder’s menu opens it in a new tab.'],
      ['Middle-clicking closed pinned tabs', 'Middle-clicking a closed pinned tab removes it from the sidebar.'],
    ],
  },
  {
    version: '0.3.0',
    date: '2026-10-29',
    highlights: [
      {
        title: 'Chrome extensions, working properly',
        icon: 'puzzle',
        text: 'Far more Chrome extensions now work in Ultima, and they behave as they do in Chrome. Popups and options pages open every time instead of getting stuck loading, extensions that need Chrome-only features start up, and they run on every tab, including the ones Ultima reopens when it starts.',
        items: [
          ['Side panels', 'Extensions like Claude open their side panel next to the page.'],
          ['Updates', 'Extensions from the Chrome Web Store keep themselves up to date.'],
          ['Desktop apps', 'Extensions can talk to their desktop apps, like Bitwarden’s.'],
          ['Shortcuts', 'Extensions’ keyboard shortcuts work, and you can change them in Settings.'],
          ['Menu items', 'Extensions can add items to the right-click menu.'],
        ],
      },
      {
        title: 'A password manager, built in',
        icon: 'key',
        text: 'Ultima now saves your logins as you sign in, fills them in for you, and keeps them all in a vault you can search and organize. Nothing to install, and it works on every site.',
        items: [
          ['Password vault', 'See, search, add and edit every saved login, with folders and favorites.'],
          ['Pick a login', 'Click a login field to choose from every login you saved for that site.'],
          ['Save passwords', 'After you sign in, Ultima offers to save a new password or update a changed one.'],
          ['Password generator', 'Make a strong password or passphrase, and use it right in a sign-up form.'],
          ['Weak and reused passwords', 'The vault shows which passwords are weak or used on more than one site.'],
        ],
      },
      {
        title: 'Work with many tabs at once',
        icon: 'layers',
        text: 'Choose several tabs and act on them together. Ctrl+click tabs to add them one by one, or Shift+click to choose a whole run of them. Press Esc or click anywhere else to let them go.',
        items: [
          ['One menu for all of them', 'Right-click any of them to close, reload, unload, duplicate, pin or mute them all.'],
          ['Keep them together', 'Put them in a new folder, another space, a split view, a new window or a folder of Waypoints.'],
          ['Drag them together', 'Drag one and the rest come along, in the same order.'],
        ],
      },
    ],
    new: [
      ['Sleeping tabs', 'Tabs you haven’t used in a while can go to sleep to save memory. Turn it on in Settings → General.'],
      ['Screen sharing', 'Sites can share a tab, a window or your whole screen. You choose which.'],
    ],
    improved: [
      ['Page messages', 'Alerts and questions from pages and extensions look like the rest of Ultima.'],
      ['Pop-ups', 'Sites can’t open windows or tabs unless you click, as in Chrome.'],
      ['Sign-in windows', 'Windows like “Sign in with Microsoft” look like Ultima and show the site’s address.'],
      ['Blank spaces in the sidebar', 'They stretch with the sidebar, so your buttons stay in place when you resize it.'],
      ['Compact sidebar button', 'You can move it or take it off in Edit sidebar, like the other buttons.'],
      ['Ultima’s pages in split view', 'Settings, History, Downloads and Ultima’s other pages can sit beside any tab.'],
      ['Names for automatic folders', 'Work app folders are named for what their tabs share, like a Jira project or a document’s topic.'],
    ],
    fixed: [
      ['No more stray New Tabs', 'Closing your last tab closes the window, and an empty space shows the new tab page without adding a tab.'],
      ['Closing a tab opens the next one', 'Your tabs come first, even asleep ones, then open pinned tabs, then open Essentials. Closing the last one closes the window.'],
      ['Moving the window with horizontal tabs', 'There’s always room after the + button to drag the window, however many tabs are open.'],
      ['Sites asking for permission', 'Sites ask for things you haven’t decided on yet, like notifications, instead of acting as if you said no.'],
      ['Blocking JavaScript and images', 'Blocking now works on every site, including ones that work offline.'],
      ['Buttons at the top of a hidden sidebar', 'Pointing at them no longer slides the sidebar away.'],
      ['Sites broken by ad blocking', 'Sites like weather.com show their forecasts again with ads blocked.'],
      ['Frames inside pages', 'Ad blocking, saved logins and Ultima’s dialogs work inside a page’s frames too.'],
      ['Claude in Chrome', 'Its side panel connects: sites like claude.ai can now talk to their extension.'],
      ['Extension buttons on Ultima’s pages', 'Clicking an extension’s button on the new tab page no longer breaks it.'],
      ['Two questions at once', 'A site’s second question waits its turn instead of canceling the first.'],
      ['Recording a shortcut', 'Esc cancels it instead of becoming the shortcut.'],
      ['Downloads page', 'It no longer jumps to the top while a file downloads.'],
      ['Private browsing', 'Glances, site choices and sleeping tabs in private windows stay private.'],
      ['Renaming spaces with horizontal tabs', 'Rename space now works there too.'],
    ],
  },
  {
    version: '0.2.3',
    date: '2026-10-29',
    new: [
      ['Edit Waypoints as you add them', 'Adding a Waypoint opens a popup to change its name, link and folder, or remove it.'],
      ['Save your loading colors', 'Keep as many custom address bar colors as you like, name and change them, and remove the ones you don’t want.'],
      ['Reorder your colors', 'Drag a custom color to move it.'],
      ['Snow Cone', 'A new white, blue and pink choice for the address bar’s loading colors.'],
      ['Edit the sidebar in place', 'Drag buttons from a panel at the bottom straight onto the top or bottom of the sidebar.'],
      ['Sidebar button grids', 'Put as many buttons as you like at the top and bottom of the sidebar, in rows, with dividers and blank spaces between them.'],
    ],
    improved: [
      ['Back and Forward in the page menu', 'Back and Forward sit as buttons at the top of the right-click menu, and Copy and Paste are back in the list.'],
      ['Frosted notifications', 'Pop-up messages are frosted glass with a touch of your accent color.'],
      ['Spaces with horizontal tabs', 'One button shows the space you’re in. Click it for your spaces, or scroll over it to switch.'],
    ],
    fixed: [
      ['Opening web pages from files', 'Web pages you open from a file open in Ultima again, even while it’s running.'],
      ['New window from the taskbar', 'The taskbar’s right-click menu opens a new window, or a new private one.'],
      ['Opening new windows', 'A new window opens once, without a blank flash first.'],
    ],
  },
  {
    version: '0.2.2',
    date: '2026-10-29',
    new: [
      ['Tear off tabs', 'Drag a tab out of the window to give it a window of its own, or onto another window’s tabs to move it there.'],
      ['Swipe to go back', 'Swipe sideways with two fingers on a touchpad to go back or forward.'],
      ['Pull to reload', 'Swipe down past the top of a page with two fingers to reload it.'],
    ],
    fixed: [
      ['Closing the window with Ctrl+W', 'Ctrl+W on your last New Tab closes the window again, even with other spaces open.'],
    ],
  },
  {
    version: '0.2.1',
    date: '2026-10-28',
    new: [
      ['Horizontal tabs', 'Tabs across the top, with the address bar under them. Press Alt+S to switch.'],
      ['Three kinds of address bar', 'The Control Palette, an extended address bar, or a classic one. Pick in Settings → Address bar.'],
      ['Back and Forward history', 'Press and hold Back or Forward to jump to any page in the tab’s history.'],
      ['Full screen with F11', 'Press F11 to fill the screen with the page.'],
    ],
    improved: [
      ['Quick dropdowns', 'Waypoints, History and Downloads open as dropdowns from their buttons.'],
      ['Loading line', 'Show page loading as a thin line under the toolbar instead.'],
      ['Smoother full screen', 'Full screen fades in and out.'],
      ['Title badge', 'The page title in the top bar sits in a bold badge.'],
      ['Task manager window', 'The task manager opens in its own window.'],
      ['Folder animation', 'Folders slide open and closed.'],
      ['Scrollbars', 'Thin, rounded scrollbars that match Ultima.'],
      ['Spaces with the mouse', 'The mouse’s back and forward buttons switch spaces over the sidebar.'],
      ['Closing tabs in folders', 'Closing a tab in a folder opens the next one in that folder.'],
    ],
    fixed: [
      ['Mouse back and forward buttons', 'Your mouse’s side buttons work everywhere again.'],
    ],
  },
  {
    version: '0.2.0',
    date: '2026-10-27',
    new: [
      ['Automatic tab groups', 'Tabs from the same app or site gather in a folder. Set it up in Settings → Productivity.'],
      ['Accessibility settings', 'Zoom, text size, contrast, color filters and more, in Settings → Accessibility.'],
      ['Welcome film', 'A short guided setup the first time you open Ultima. Replay it from Settings → About.'],
      ['Task manager', 'Press Shift+Esc to see what each tab uses and end the ones you don’t need.'],
      ['Sidebar style', 'Pick the sidebar’s font, text size and tab height in Settings → Appearance.'],
      ['Performance settings', 'Turn hardware acceleration on or off in Settings → General.'],
      ['Glance', 'Alt+click or press and hold a link to preview it without leaving the page.'],
      ['Ad and tracker blocking', 'Ads and trackers are blocked. Turn it off for a site from the shield in the address bar.'],
      ['Tracking protection', 'Links lose their tracking codes, and sites are asked not to sell your data.'],
      ['Multiple windows', 'Press Ctrl+N for a new window. Spaces, Essentials and pinned tabs stay in sync.'],
      ['Private windows and tabs', 'Ctrl+Shift+N for a private window, Alt+Shift+N for a private tab.'],
      ['Essentials per space', 'Give any space its own Essentials from its menu.'],
      ['Pinned folders', 'Folders work in the pinned area too.'],
    ],
    improved: [
      ['Bookmarks are now Waypoints', 'Same features, new name.'],
      ['Page menu quick actions', 'Copy, Paste, Waypoints and Reload sit as buttons at the top of the right-click menu.'],
      ['Split views', 'A cleaner close button and an easier-to-see divider.'],
      ['Settings in sections', 'Settings pages are grouped so they’re quicker to find.'],
      ['Sidebar settings in one place', 'All sidebar options now live in Settings → Appearance.'],
      ['Dropdowns', 'Dropdowns use Ultima’s own menus and work with the keyboard.'],
      ['Pinned tabs stay put', 'Pinned tabs and Essentials come back even without restoring tabs.'],
      ['Closing the last tab', 'Leaves a new tab page instead of opening a pinned tab.'],
      ['Clearing a site’s data', 'Clear a site’s cache, cookies or all its data from the address bar menu.'],
    ],
    fixed: [
      ['Folders and split views after a restart', 'They now come back when Ultima restarts.'],
    ],
  },
  {
    version: '0.1.3',
    date: '2026-10-26',
    fixed: [
      ['Network and site sign-ins', 'Ultima now asks for your username and password instead of quietly refusing.'],
    ],
  },
  {
    version: '0.1.2',
    date: '2026-10-26',
    new: [
      ['Site settings', 'Choose what each site may do, from the address bar menu or Settings → Site settings.'],
    ],
    improved: [
      ['Camera and microphone', 'Each is now its own permission.'],
    ],
    fixed: [
      ['Signing in to Google', 'Google no longer says Ultima may not be secure.'],
    ],
  },
  {
    version: '0.1.1',
    date: '2026-10-25',
    fixed: [
      ['Copying a page’s address', 'Copy page URL and Copy link work again.'],
      ['Netflix on Mac', 'Protected video now plays on Mac.'],
    ],
  },
  {
    version: '0.1.0',
    date: '2026-10-25',
    title: 'The first release of Ultima',
    intro: 'A browser that keeps your tabs organized, gives each part of your life its own space, and puts everything a keystroke away.',
    features: [
      ['Spaces', 'Keep work, home and play apart, each with its own tabs and colors.'],
      ['Essentials', 'Pin the sites you use most at the top of the sidebar.'],
      ['Control Palette', 'Press Ctrl+K to open pages, find tabs and run commands.'],
      ['Split view and folders', 'Put up to four tabs side by side, and group tabs into folders.'],
      ['Hide the sidebar', 'Give the page the whole window.'],
      ['Tab History', 'See every page a tab has been through and jump back.'],
      ['Easy import', 'Bring bookmarks and history from other browsers. Chrome extensions work too.'],
    ],
  },
];

const PATCH_SECTIONS = [['new', 'New'], ['improved', 'Improved'], ['fixed', 'Fixed']];

function patchNotesHtml(current) {
  const date = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const list = (items) => `<ul class="pn-list">${items.map(([what, more]) => `<li><b>${esc(what)}</b>${more ? ` — ${esc(more)}` : ''}</li>`).join('')}</ul>`;
  const head = (n) => `<div class="pn-head"><span class="pn-version">Version ${esc(n.version)}</span>${n.version === current ? '<span class="s-badge">Current</span>' : ''}
      <span class="pn-date">${esc(date(n.date))}</span></div>${n.title ? `<div class="pn-title">${esc(n.title)}</div>` : ''}`;
  const highlight = (f) => `<div class="pn-highlight">
      <div class="pn-hl-title">${f.icon ? `<span class="pn-hl-icon">${icon(f.icon, 16)}</span>` : ''}${esc(f.title)}</div>
      ${f.text ? `<p class="pn-hl-text">${esc(f.text)}</p>` : ''}${f.items?.length ? list(f.items) : ''}</div>`;
  const body = (n) => (n.intro ? `<p class="pn-intro">${esc(n.intro)}</p>` : '')
    + (n.highlights?.length ? `<div class="pn-highlights">${n.highlights.map(highlight).join('')}</div>` : '')
    + (n.features?.length ? `<div class="pn-section">${list(n.features)}</div>` : '')
    + PATCH_SECTIONS.filter(([k]) => n[k]?.length).map(([k, label]) => `<div class="pn-section">
      <div class="pn-label pn-${k}">${label}</div>${list(n[k])}</div>`).join('');
  // the newest release open, the rest folded away
  return PATCH_NOTES.map((n, i) => (i === 0
    ? `<div class="pn-release">${head(n)}${body(n)}</div>`
    : `<details class="pn-release"><summary>${head(n)}</summary>${body(n)}</details>`)).join('');
}
