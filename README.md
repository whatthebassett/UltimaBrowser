<div align="center">

<img src="logos/ultima_browser_emblem_transparent.png" alt="Ultima" width="128">

# Ultima Browser

**The browser that moves at your speed.**

Vertical tabs, orbits for every part of your life, a built-in ad blocker and a palette that finds anything,
all on the Chromium engine your favorite sites already work with.

### [⬇ Download Ultima](https://github.com/whatthebassett/UltimaBrowser/releases/latest)

Windows 10 and 11 &nbsp;·&nbsp; macOS on Apple Silicon &nbsp;·&nbsp; Free

<br>

<img src="docs/images/browser.jpg" alt="Ultima with vertical tabs, Essentials and a tab folder" width="860">

</div>

<br>

## What's new in 0.6.5

Ultima now fills in your addresses and payment cards, and brings everything over from your password manager. 0.6.5 also fixes mouse scrolling setting off trackpad gestures. If you're already on Ultima, it updates itself next time you close it, or now from Settings → About.

### Addresses and cards

Ultima saves your addresses and cards and offers them at checkout, in the same menu as your logins.

- After you pay, Ultima offers to save the card or address you typed.
- Cards are encrypted on your computer. The security code is never saved.
- Manage them in Settings → Addresses and cards.

### Import from password managers

Bring your logins, cards and addresses from Bitwarden, 1Password, LastPass, Dashlane, Proton Pass and more.

### Also improved

- A Clear button beside New Tab closes the tabs below it, except the one you're on.
- Turn trackpad gestures off, keep them to a trackpad, or use them with a mouse wheel too.
- A half ring over the Downloads button fills as your downloads come in.
- The Edit sidebar panel opens in the bottom left corner, beside the sidebar.

### Fixed

- Scrolling with a mouse no longer goes back or reloads the page when trackpad gestures are set to Trackpad only.
- Ultima now runs on Chromium 156.0.8078.109, with its latest security fixes.

[Every release](https://github.com/whatthebassett/UltimaBrowser/releases)

<br>

## Your tabs, standing tall

Tabs live down the side, where long titles fit and dozens of tabs stay readable. Prefer them across the top? Switch to **horizontal tabs** in a click. The sites you use every day sit at the top as **Essentials**, one click away in every space. **Pinned tabs** stay put, folders keep projects together, and Ultima can even **group tabs for you**: your Google Docs, Jira tickets or Slack channels gather in their own named folder on their own.

## An orbit for everything

<img src="docs/images/spaces.jpg" alt="Making an orbit your own" width="100%">

Keep **Work**, **Personal** and **Play** apart, each with its own tabs, its own color gradient, and if you like, its own sign-ins, so your work and personal accounts never mix. Swipe between orbits with two fingers or a shortcut.

## Everything, one keystroke away

Press **Ctrl+K** and the **Control Palette** finds open tabs, history, Waypoints (your bookmarks) and every command in Ultima. Or type an address, or just search.

## Peek before you leap

**Glance** opens a link in a preview right over the page, with Alt+click, Shift+click or a long press. Read it, use it, then close it, keep it as a tab, or put it **side by side** in split view.

## Fewer ads, no one following you

Ultima blocks ads and trackers out of the box, including video ads and sponsored posts, using the same lists as uBlock Origin. It takes the tracking codes out of links you open and asks sites not to sell your data. One click on the shield turns it off for a site you want to support. Known phishing sites get a warning before they load.

## Ready from the first minute

<img src="docs/images/essentials.jpg" alt="Picking your Essentials" width="100%">

A short welcome sets Ultima up with you: light or dark, your colors, your first orbit, and **Essentials** picked from popular sites like Google Drive, Microsoft 365, Slack, Spotify, Apple Music, Netflix and dozens more. It brings over your bookmarks, history and open tabs from Chrome, Edge, Brave, Vivaldi or Firefox in one click, too.

## And a lot more

- **Movie night, sorted.** Netflix, Disney+, Prime Video and other streaming services play right in Ultima.
- **Chrome extensions.** Install them straight from the Chrome Web Store.
- **Read and translate.** Reader view strips an article down to its words, and one click translates a page into your language.
- **Screenshots** of part of a page, what's on screen, or the whole page, copied and saved in one go.
- **Private windows and tabs** that leave nothing behind when you close them.
- **Passwords** saved on your computer, encrypted with your Windows account or Mac Keychain.
- **Make it yours.** Accent colors, frosted-glass sidebar, your choice of font and tab size, and every keyboard shortcut is yours to change.
- **Accessibility** built in: page zoom, text size, contrast, color filters for color blindness, caret browsing and reduced motion.
- **Task manager** (Shift+Esc) to see what each tab uses and end the ones that misbehave.
- **Crash reports,** only if you want them, so problems get fixed sooner.
- **More than one window**, all sharing your orbits and Essentials, and everything comes back when you reopen Ultima.

<br>

## Install

**Windows 10 or 11**

1. Download **Ultima Browser Setup.exe** from the [latest release](https://github.com/whatthebassett/UltimaBrowser/releases/latest).
2. Open it and click **Install**. It installs just for you; no administrator rights needed.
3. If Windows shows *“Windows protected your PC”*, click **More info → Run anyway**. Ultima is new and not yet signed with a paid certificate.

**macOS (Apple Silicon)**

1. Download the **.dmg** from the [latest release](https://github.com/whatthebassett/UltimaBrowser/releases/latest) and drag Ultima to Applications.
2. The first time you open it, macOS asks you to allow it: go to **System Settings → Privacy & Security** and click **Open Anyway**.

**Updating:** Ultima updates itself. New versions download in the background and install when you close Ultima, or right away from **Settings → About → Restart to update**. Your tabs, Waypoints, passwords and settings stay right where they are.

## Roadmap

What's still to come, roughly in order.

**Safety**
- [x] Warnings for phishing sites and their downloads, checked on your computer.
- [ ] Warnings for malware sites and dangerous files.
- [ ] Signed installers, so Windows and macOS stop warning on first install.

**Everyday browsing**
- [x] Translate pages.
- [x] Reader view for articles.
- [x] Screenshots of a page or part of one.
- [x] Bring over open tabs from Chrome and Edge.

**Passwords and forms**
- [x] Fill logins inside embedded sign-in forms.
- [x] Save and fill addresses and payment cards.

**Extensions**
- [ ] Userscript managers like Tampermonkey.
- [x] Extensions that act on the current tab when you click them (activeTab), like Google Translate.
- [ ] Extension shortcuts that work when Ultima isn't in front.

**Your stuff everywhere**
- [ ] Sync Waypoints, passwords, orbits and settings across your devices, end-to-end encrypted.

**Under the hood**
- [x] Opt-in crash reports.
- [x] Automated tests for tabs, sessions, the ad blocker and import.

## Questions

**Is Ultima free?** Yes.

**Where is my data kept?** On your computer, in your user folder. Ultima has no account and no cloud; your history, Waypoints and passwords never leave your PC.

**Will my sites work?** Ultima runs on Chromium, the engine behind Chrome and Edge, so sites work as they do there.

**Why is Netflix limited to 720p?** Like Chrome, Ultima uses the software version of Widevine, which Netflix caps at 720p on desktop browsers.

**How do I uninstall it?** Windows: Settings → Apps → Ultima Browser → Uninstall. Your data is kept unless you choose to delete it.

<br>

<div align="center">

**[Download Ultima](https://github.com/whatthebassett/UltimaBrowser/releases/latest)** &nbsp;·&nbsp; [What's new](https://github.com/whatthebassett/UltimaBrowser/releases) &nbsp;·&nbsp; [For developers](DEVELOPING.md)

</div>
