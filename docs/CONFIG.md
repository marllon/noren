# The settings file

Noren keeps its settings in one text file, `config.jsonc`. It is JSON that allows comments (`//` and `/* */`) and a comma after the last item, so it can be edited by hand and annotated. Nothing is stored anywhere else that you need to know about: this file is the place to look. You can edit it with any editor, or change the same settings in the settings screen of Noren, which writes this file and leaves your comments where they are.

## Where it is

| System  | Path                                                                 |
| ------- | -------------------------------------------------------------------- |
| Windows | `%APPDATA%\io.github.marllon.noren\config.jsonc`                     |
| macOS   | `~/Library/Application Support/io.github.marllon.noren/config.jsonc` |
| Linux   | `~/.config/io.github.marllon.noren/config.jsonc`                     |

It is the config folder of the app (Tauri `app_config_dir`), next to `state.json` on Windows. The file does not exist until something is saved: Noren creates it (and its folder) the first time you save the settings screen, import profiles or drag the sidebar handle, with only the settings you changed. Without it every setting has its default.

## The settings screen

The **Settings** button (the gear at the foot of the sidebar under the glass style, or in the title bar under the dense style and while the sidebar is folded), or **Open settings** in the command palette (`Ctrl+Shift+P`, then `>`), opens the screen. It has a search on top, a column of sections on the left and, on the right, every section in one column of rows (see [How the screen is laid out](#how-the-screen-is-laid-out)). The fifteen sections, in the order of the column:

- **Appearance**: the language of the interface (see [Language](#language)), the interface style (glass or dense, see [The interface style](#the-interface-style)), the side of the sidebar and its width, where the tabs are (the sidebar or a bar on top), where the favorites bar is (the top of the sidebar or a bar at the top of the window), density, compact mode, keeping the sidebar open, and the pane headers.
- **Themes**: a gallery of miniatures, one card for each theme (the eight that ship with Noren, then yours). A click on a card uses that theme **for the whole app** (it writes `appearance.theme`, like the palette does) or **only for the active space** (it is saved with the space, not in this file), as the choice above the gallery says; **Follow the system** (or, for a space, **Use the theme of the app**) takes the choice back. **Customize** (on a theme that ships with Noren) and **Edit** (on one of yours) open the theme editor, with every group of a theme (the accent, the background and text, the sidebar, the terminal with its sixteen colors, cursor and selection, the font, the corners, the transparency and the background picture) and a live preview, and **Save as my theme** writes `themes/<id>.json`; nothing is written until then and Cancel throws the changes away. **Duplicate** makes a copy of any theme under a new name and id, which is then yours; a theme of yours can also be **renamed** (the id stays, so the choices that name it keep working), **exported** to a file you choose with the save chooser of the system, and **deleted** after a question (its file in the `themes` folder is removed; the app and the spaces that used it fall back to the theme of the app or the system's). **Import theme...** reads a color scheme file or a theme file exported from Noren. These act at once, with a line under the gallery that tells what happened (the whole screen writes as you go; the theme editor is its own dialog and keeps its own **Save as my theme**). See [THEMING.md](THEMING.md).
- **Window**: the effect the system paints behind the window (None, Mica, Acrylic or Vibrancy) and how opaque the interface is. If the system could not paint the effect that is saved, the section says so under the choices, with the reason (see [The window and the background](#the-window-and-the-background)).
- **Background**: the picture file behind the terminals, how much of it shows and how blurred it is. **Choose image...** opens the file chooser of the system (the Windows one on Windows, listing the picture kinds below), a small preview shows the picture that was chosen, and **Remove** takes it away (the file has the change at once, like every setting here); the box under them still takes a path typed by hand, and a path is written only once Noren can read the file it names. The picture of one space is chosen in the menu of the space instead (see [The window and the background](#the-window-and-the-background)).
- **Terminal**: the font list (names separated by commas; an **Installed font** choice, from the monospaced fonts this computer has, writes that name followed by `monospace`), the font size, the line height, ligatures, the shape of the cursor and whether it blinks, the scrollback, what the bell does, what a right click does, how many panes a tab holds, and the screen reader mode. A saved change reaches the terminals that are open at once and leaves their sessions alone (see [The terminal](#the-terminal)).
- **Profiles**: the shells of your own (see [Profiles](#profiles)): each one has a name, a program, arguments (one to a line) and an optional start folder, which you can edit, and a button to remove it; **Add profile** adds an empty one. **Add SSH profile** adds one for a shell on another machine (see [A shell on another machine](#a-shell-on-another-machine-kind-ssh)): the boxes are the host, the user, the port, the key file and the known hosts file, and the program, arguments and start folder of the shell there, all optional but the host. There is no box for a password, a passphrase or the text of a key. A new profile gets the id of its name (`Build Box` is `build-box`, with a number added when another shell has the id). Saving a profile starts nothing.
- **Shortcuts**: which preset is in force (safe or browser), and a button that opens the screen to see and record the keys of every action (see [KEYBINDINGS.md](KEYBINDINGS.md)), and the switch **Register the noren:// link on this computer** (`deepLink.registered`, off by default): turning it on registers the link for your user so a click on a `noren://` link opens Noren, turning it off removes it (see [DEEP_LINKS.md](DEEP_LINKS.md)). The system is asked only when you change the switch, never when Noren opens; if it refuses, the screen says why and the switch stays as it was.
- **Notifications**: system notifications on or off, and how many seconds a command runs before it notifies when it ends out of sight.
- **Auto-archive**: the switch for putting idle tabs in the archive and the hours a tab is left alone before it goes (see [Auto-archive](#auto-archive)).
- **AI**: the switch for the AI (`ai.enabled`, off until you turn it on) and, for each function (Ask, Explain and Command), the provider (Ollama, or one listed under `ai.providers` in the file) and the model typed as text (`ai.defaults.ask`, `ai.defaults.explain` and `ai.defaults.command`). A function needs both: a provider with no model, or a model with no provider, is refused where you type it. Choose no provider and empty the model to take the function out of the file. Above them is **Providers** (see [The AI](#the-ai)): Ollama with the models found on this computer, the providers of `ai.providers` with their key and a connection test, a form that adds one and a button that removes one. Like the rest of the screen they act at once.
- **Mods**: the CSS files of the `mods` folder, a switch for each to turn it on for every space, and arrows that move the ones that are on earlier or later (the mod applied last wins). A name that is on but has no file in the folder stays listed, marked, so you can turn it off. Every switch and every arrow writes the whole `mods` list at once (see [Mods](#mods)).
- **Gallery**: the themes and mods other people published, each with its kind, version and state and an **Install** (or **Update**) button; every file is checked against the hash its index declares before anything is written (see [ARCHITECTURE.md](ARCHITECTURE.md#the-gallery)). It acts at once, like the rest of the screen.
- **Sync**: how to sync (`sync.method`: a git remote or a secret GitHub gist), the remote or the gist and its token, Connect, Pull and Push, and whether to push when Noren closes (see [Sync](#sync)). It acts at once, like the rest of the screen.
- **Updates**: **Check for updates** and, when there is a new version, its notes and a button that downloads and installs it only when you press it; nothing is checked or installed by itself. It acts at once, like the rest of the screen.
- **Import**: **Import color scheme...** (the same as the palette action: a theme from a color scheme file, see [THEMING.md](THEMING.md)) and **Import profiles...** (the shell profiles of another program's settings file, see [Profiles](#profiles)). Their steps are their own: a color scheme is added as soon as the file is read, and profiles are added when you confirm the preview. What happened is told under the buttons.

There is no Save button (NOR-F20-10c): **every change is written to `config.jsonc` as you make it**, and the line at the bottom of the screen says so. A change writes **only the setting it changed**: the rest of the file stays exactly as it was, with every comment, blank line and trailing comma in place, a setting you put back where it was is written back as it was, and a new setting is added where the list below puts it. The window follows the file, with no restart and no reload (what you can see change is also shown while you type, see [What shows in the window while you edit](#what-shows-in-the-window-while-you-edit)).

- **A choice is written at once**: a switch, a button of a row, an entry of a list, a path the chooser gave, a picture, a mod turned on or moved.
- **A text or a number is written when you pause** (half a second after the last key or the last move of a slider), **when you leave the box** and when you press Enter in it; Enter does not close the screen. A box whose text is not yet a value the file takes (half a number on the way) is simply not written yet.
- **A value the schema of the file would refuse** (a number outside its range, a font list that is not names, a profile with no name or program, a picture that is a web address or that Noren cannot read) says why under its box and is not written; every other setting still is, so one wrong box never holds the rest back. The box keeps what you typed, so you can fix it.
- **A new profile is written when you leave its row** (or close the screen): its id is made from its name, which is not final while you are still typing it. A profile of the file is edited box by box, as you type. **Remove profile** asks first, because there is no Cancel to take it back.
- **Closing the screen loses nothing**: Esc, the **X** at the top right and a click outside it all write what still waits before the screen goes. If the write cannot be made (the disk refuses it, or the file has a problem of its own) the screen stays, once, with the reason; closing again lets the change go.
- **If the file has a problem of its own** (see below), nothing is written and the screen says where the problem is: Noren does not edit a file it could not read. Fix the file, or delete it, and the next change is written again. If the disk refuses a write, the screen stays open with the reason and the change.

Closing the screen is the only thing left to do, so a value typed in a box that the schema refuses is the one thing that is not kept: it was never a setting.

The layout modes of the Appearance section can also be switched from the command palette without opening the screen (_Switch sidebar side_, _Widen sidebar_, _Narrow sidebar_, _Switch density_, _Toggle compact mode_, _Toggle keep sidebar open_, _Toggle tabs on top_, _Toggle favorites bar on top_, _Toggle interface style_; see [KEYBINDINGS.md](KEYBINDINGS.md)). Each writes only its own setting, the same way the settings screen does, and shows a notice if it cannot (the file has a problem, or the disk refused).

Dragging the handle on the edge of the sidebar (or pressing the arrow keys on it) saves `appearance.sidebar.width` the same way, when you let go. The handle does nothing while the file has a problem.

### How the screen is laid out

- **The column of sections** on the left has one button for each section, the current one marked. A click (or Enter or Space on it) scrolls that section to the top of the content and puts the keyboard on its heading, so the next Tab is the first control of the section; scrolling the content moves the mark along. The arrow keys move between the buttons, Home and End go to the first and the last, and the column is one stop for the Tab key (the current section). The sections are all on one page, in one column: nothing is unmounted by moving between them, so a box you typed in keeps what you typed.
- **The search** on top keeps the sections and the rows that have what you type: every word has to be there, in any order, in the label of a field, its explanation or the name of one of its choices (case and accents do not matter, so `sincronizacao` finds _Sincronização_). A word that is a section's title keeps the whole section, so `terminal` shows all of Terminal and `terminal cursor` only its cursor rows. The column lists only the sections that are left, the content starts at the top of what is left, a search with no result says so, and Esc in the box empties it (the next Esc closes the screen). Rows hidden by a search stay in the page: what you typed in them is still there and is written all the same.
- **The rows** are one grid for every section: the label of a field and, under it in gray, its explanation on the left (one or two lines, at most 130 characters; a test holds it); the control on the right. Every label starts at one line and every control at another, whatever the section and the language; the sizes of the layout (the column, the padding, the gaps, the height of a control, the width of the controls) are multiples of 8 px. The content never scrolls to the side: a long label wraps and a control gives way to the labels in a narrow window.

### The controls

Each field has the control that fits it (NOR-F20-10b), and each writes as you use it (NOR-F20-10c).

- **A yes or no is a switch** (40 by 24 px, a track with a knob; the accent when it is on). It is a native check box with the role `switch`, so a click and the Space key turn it, a screen reader says "on" or "off", and a switch that cannot be used now (_Keep sidebar open_ without compact mode) is dimmed and cannot be turned. The mods and the theme editor's _Ligatures_ use the same switch.
- **A number with a range in the schema is a box with a slider beside it**: the box (112 px) on the left, the slider (200 px) on its right, both in the control column. They are one number: typing moves the handle, dragging it (or the arrow keys, Home, End and Page Up or Down on it) writes the number into the box, and the handle always stays inside the range of the schema (a value past it, which the box refuses with the reason and does not write, leaves the handle at the end). An empty box (not set) or half a number leaves the handle where the window has the setting now, and the empty box shows that number in gray. The eight sliders: _Sidebar width_ (180 to 480), _Interface opacity_ (0.3 to 1), _Image opacity_ (0 to 1), _Image blur_ (0 to 100), _Font size_ (6 to 72), _Line height_ (1 to 3, in steps of 0.05), _Scrollback_ (0 to 100,000, in steps of 100) and _Panes per tab_ (2 to 16). A test holds each range to the schema: both ends are values the file takes and a step past either is refused. The numbers the schema bounds only below (_Long command limit_ in seconds, the hours of the auto-archive) have a box alone, and so has the **port** of an ssh profile: it has both ends in the schema (1 to 65535) but it is a name for a service, not a quantity, and dragging through 65,535 of them chooses nothing.
- **A path has a button that opens the chooser of the system.** The key file and the known hosts file of an ssh profile, and the program and the start folder of a shell profile, have **Choose...** under their box (a file chooser for the first three, a folder chooser for the start folder); what is chosen goes into the box, where it is checked like any text you type, and closing the chooser changes nothing. The background picture keeps its own **Choose image...**, which lists the picture kinds and shows a preview. On an ssh profile the program and the start folder are on the other machine, which no chooser here can see, so they are a box alone. The chooser is opened only from the Rust side (`path_pick`, like `background_image_pick`): no window is granted the commands of the dialog plugin.
- **A choice is a row of buttons or a list.** A choice of two or three short options is a row of buttons with the chosen one marked (_Sidebar side_, _Tab position_, _Favorites bar_, _Density_, _Cursor shape_, _Shortcut preset_ and, in the Themes section, _Use a theme for: The whole app or This space_, with the name of the space in the line under it); they are radio buttons, so the arrow keys move the choice. A choice of four or more options, or of long ones, is a drop-down list (_Language_, _Window effect_, _When a program rings the bell_, _Right click in the terminal_). The control of a field is the same in both languages: `CHOICE_CONTROLS` in `apps/desktop/src/settings-controls.ts` says which, and a test holds it to the options and to the width of their names in English and Portuguese.
- **A color is the swatch and the box of the theme editor**: the swatch opens the color picker of the system and the box takes the hex value, and the two are one value. The settings screen itself has no color field (`config.jsonc` has none: the colors live in the themes), so none was added to it.

### What shows in the window while you edit

What you can see change shows in the window at once, before the file has it (a text waits half a second to be written, the window does not): a preview, laid over the file while it is not written and gone once the file says the same. Closing the screen writes what waits first, so the window keeps what it showed. The settings that show at once:

- the three numbers of the window and the background (_Interface opacity_, _Image opacity_, _Image blur_) and the **background picture** (as soon as the file in the box can be read; a path that cannot be read, or that is half typed, shows nothing and raises no notice: the preview under the box says why);
- the layout: _Sidebar side_, _Sidebar width_, _Tab position_, _Favorites bar_, _Density_, _Compact mode_, _Keep sidebar open_ and _Pane headers_;
- the terminal: _Font list_, _Font size_, _Line height_, _Font ligatures_, _Cursor shape_ and _Cursor blinks_.

A box that holds a value the schema refuses (half a number on the way, a number out of its range) keeps the last good value in the window and tells why. The **picture** is the one path that is written only once Noren can read the file: a path that is half typed or that is not there is no picture to keep, so it is not written (the preview under the box says why) and the window never asks for it. The rest has no preview because there is nothing in the window to see change: the language (it is written at once, so the screen itself speaks the new language the moment you choose it), the window effect (the system paints it, and a system that cannot is told once it is written), the scrollback, the bell, the right click, the number of panes, the screen reader mode, the profiles, the shortcuts, the notifications, the auto-archive, the AI and the mods.

## Reload without a restart

Noren watches the folder of the file (and creates that folder, empty, when it is missing, so a file created later is seen too). When you save it, from an editor, a script or the settings screen, the new settings apply at once, with no restart and no reload of the window: move `appearance.sidebar.position` to `"right"` and the sidebar moves.

If the saved text has a problem (it is not JSON, a value is of the wrong kind or out of its range, a setting does not exist), **nothing changes**: Noren keeps the last valid settings and shows a notice in the corner that names the first problem with its line, for example:

```
The settings file has a problem, so the last valid settings stay in use.
config.jsonc, line 3, column 19: appearance.sidebar.position: Invalid option: expected one of "left"|"right"
```

The notice does not block anything; close it with its button. It goes away by itself when the file is valid again. A file that is wrong when the app starts means the defaults until it is fixed. Deleting the file puts the defaults back.

A setting that is missing is "not set here": it has its default. The file is the only place a setting lives, so a setting you take out of the file is back at its default.

## Settings

Every setting is optional. Unknown settings are an error, so a typo does not go unnoticed. The editor can complete and check the file with the schema: add `"$schema": "./config.schema.json"` (the schema is [config.schema.json](config.schema.json) in this folder of the repository).

```jsonc
{
  "language": "system", // "system" | "en" | "pt-BR", see Language below
  "appearance": {
    "theme": "system", // a theme id such as "noren-dusk"; "system" or no value follows the system
    "style": "glass", // "glass" | "dense": the look of the interface, see The interface style below
    "sidebar": {
      "position": "left", // "left" | "right"
      "width": 200, // whole pixels, 180 to 480
      "compact": false, // the sidebar hides and shows when the pointer touches the edge
      "keepOpen": false, // in compact mode, keeps it open
    },
    "density": "comfortable", // "comfortable" | "compact"
    "tabs": "sidebar", // "sidebar" | "top"
    "favorites": "sidebar", // "sidebar" | "top": where the favorites bar is, see The favorites bar below
    "paneHeaders": false, // a header on every pane
    "window": {
      "effect": "none", // "none" | "mica" | "acrylic" | "vibrancy"
      "opacity": null, // 0.3 to 1; null or missing: 0.62 in the glass style; else solid, the theme's with an effect, 0.55 with a picture
    },
    "background": {
      "image": null, // a picture file on this computer; null: none
      "opacity": null, // 0 to 1; null or missing: the theme says (0.6 in the built-in themes)
      "blur": null, // pixels, 0 to 100; null or missing: the theme says
    },
  },
  "terminal": {
    "font": {
      "family": "Cascadia Mono, Consolas, DejaVu Sans Mono, monospace", // font names; the first found is used
      "size": 14, // pixels, 6 to 72
      "lineHeight": 1, // times the font size, 1 to 3
      "ligatures": false, // accepted, no effect yet (see The terminal)
    },
    "cursor": {
      "style": "block", // "block" | "bar" | "underline"
      "blink": true,
    },
    "scrollback": 10000, // lines kept above the screen, 0 to 100000
    "bell": "none", // "none" | "visual" | "sound" | "both"
    "saveScrollback": true, // false: never save the lines of a pane, see Saved scrollback below
    "screenReaderMode": false, // true: screen reader support in the terminal, see The terminal
    "rightClick": "menu", // "menu" | "copy-or-paste" | "paste": what a right click in the terminal does, see The terminal
    "maxPanes": 8, // the most panes one tab holds, 2 to 16, see The terminal
  },
  "mods": [], // CSS files of the mods folder that are on for every space, see Mods below
  "profiles": [], // shells of your own, see Profiles below
  "keybindings": {
    "preset": "safe", // "safe" | "browser"
  },
  "notifications": {
    "enabled": true, // false: never ask the system for a notification
    "longCommandSeconds": 30, // a longer command that ends out of sight notifies
  },
  "deepLink": {
    "registered": false, // true: the noren:// link is registered on this computer; the switch in the settings sets it, see DEEP_LINKS.md
  },
  "archive": {
    "enabled": true, // false: never put a tab in the archive on its own
    "afterHours": 12, // hours a tab is left alone before it is archived; a fraction is fine
  },
  "agents": {
    "resumeOnRestore": false, // true: after a restart of the machine, a tab that had a catalog agent gets its "resume" command typed, see ARCHITECTURE.md
  },
  "sessions": {
    "keepOnClose": true, // false: closing the window ends every shell, see Sessions below
  },
  "sync": {
    "method": "git", // "git" or "gist": how Pull, Push and the push on close sync, see Sync below
    "pushOnClose": false, // true: closing Noren pushes to the connected git remote or gist first, see Sync below
  },
  "ai": {
    "enabled": false, // nothing is sent to any provider until this is true, see The AI below
    "providers": [], // providers of your own; no key goes here, it lives in the system keychain
    "defaults": {}, // { "ask": { "provider": "ollama", "model": "llama3" } } and the same for "explain" and "command"
  },
  "routing": {
    "rules": [], // where a new tab goes, by its folder or its command, see Routing below
  },
}
```

The values above are the defaults. The schema is the list of what exists now. Your own shortcuts (the keys you record for an action) and a few other preferences (the recent folders, the answers to the question about running a project action) are still kept in the browser storage of the window, not in this file, until their settings get a place here.

### The favorites bar

`appearance.favorites` says where the favorites bar is (see [ARCHITECTURE.md](ARCHITECTURE.md)): `"sidebar"` (the default) keeps it at the top of the sidebar, and `"top"` takes it out of the sidebar and draws it as a bar of its own at the top of the window, above the terminal, the way a browser shows its bookmarks bar. The settings screen has it as _Favorites bar_ in the Appearance section, a row of two buttons like _Tab position_ (_Sidebar_ or _Top of window_), and the command palette has _Toggle favorites bar on top_; both write only this setting, and the file wins like any other setting, so an edit of `config.jsonc` by another program moves the bar in the open window. A value that is neither of the two is refused with the line of the file (the bar stays where it was).

It is the same bar in both places: the same three kinds of tile (favorite tabs, shell profiles, project actions), the same line that teaches how to fill it while it is empty, the same drop place for a tab dragged from the tree (with the mouse or with the keyboard), the same right click and menus, the same accessible name (a region "Favorites"). Choosing the top takes it out of the sidebar, so it is in one place at a time, and the list of favorites in `state.json` does not change.

- **At the top of the window** the bar is the full width of the column beside the sidebar, above the terminal and **under the tab bar** when the tabs are on top as well (`appearance.tabs`: the tab bar first, the favorites bar under it, the terminal under both, nothing over anything). The tiles stay in one row and wrap onto another row when the window is too narrow, so none is hidden and none needs a scroll bar; with the compact density (`appearance.density`) the bar has less padding, like the tab bar.
- **With the tabs on top** the sidebar is out of the layout (it only slides in over the terminal when the pointer touches the edge), so with the bar in the sidebar the bar is hidden with it. `"top"` is what keeps it on screen with the tabs on top: the two bars sit at the top of the window and the sidebar only holds the spaces and the project actions.
- **In compact mode** (`appearance.sidebar.compact`) the sidebar hides in the same way; the bar at the top stays on screen across the whole width of the window, and the sidebar, when it slides in, goes over the terminal and over the bar without moving it. A menu of a tile and the question before the first run of an action, asked from a tile of the bar, do not bring the sidebar out: they do not come from it.
- The tabs of the bar on top are not dragged (they never were: only the tree of the sidebar is), so with the tabs on top a tab joins the bar with the right click of the tab (_Add to favorites_).

The place of the bar was never kept in the browser storage of the window, so there is nothing of it to move into the file.

### The interface style

`appearance.style` says how the whole window looks beyond its colors: `"glass"` (the default) is panels of glass over the picture of the window, rounded cards with a gap between them, Geist for the type and Geist Mono for shortcuts and code; `"dense"` is the technical look, square corners, 1 px lines, small controls and JetBrains Mono for everything. The three fonts ship inside the app, so nothing is fetched from the network to draw them. What each style sets, the token names and the dark and light values are in [THEMING.md](THEMING.md#the-interface-style-glass-and-dense).

The settings screen has it as _Interface style_ in the Appearance section, a row of two buttons (_Glass_ and _Dense technical_; in Portuguese _Estilo da interface_: _Vidro_ and _Técnico denso_), and the command palette has _Toggle interface style_. Both write only this setting, with the comments of the file in place, and the open window changes at once with no reload: the file wins like any other setting, so an edit of `config.jsonc` by another program changes it too. A value that is neither of the two is refused with the line of the file, and the window keeps the style it had.

The style never changes the colors: the theme (`appearance.theme`) still says them, in either style. It changes one thing the theme also has a say in, the corner radius (`--nr-radius`): under `"dense"` it is at most 3 px, whatever the theme asks for. The font of the terminal is a setting of its own (`terminal.font.family`) and the style does not change it. The style was never kept in the browser storage of the window, so there is nothing of it to move into the file. With `prefers-reduced-transparency` (or the transparency effects of the system off) the glass is opaque; see [THEMING.md](THEMING.md#reduced-transparency).

## The terminal

`terminal` sets how the text of every terminal looks and how much it keeps. A file without it gives the terminal what it had before these settings existed (the values in the example above).

- `terminal.font.family` is a list of font names separated by commas, such as `"Cascadia Code, Consolas, monospace"`. The first one installed on this computer is used, so end the list with a font every system has (`monospace`). A name can have quotes around it. **Only names of font families are accepted**: letters, digits, spaces and `. _ + & -`, at most 64 characters each, at most 12 names and 300 characters in all. A web address, `url(...)`, a semicolon, a brace, a quote or a backslash inside a name is an error of the file, shown with its line like any other, and the last valid settings stay in force. This is deliberate: the text of the file (and of a theme file somebody gave you) is never handed to the page as CSS. Noren writes each name between quotes in the value it gives the terminal, so nothing in it can be read as anything but a name. `monospace`, `serif`, `sans-serif` and the other generic families of CSS are accepted without quotes.
- `terminal.font.size` is the size of the text in pixels, 6 to 72 (a decimal such as 13.5 is fine). **Ctrl+=** makes the text one pixel bigger, **Ctrl+-** one pixel smaller and **Ctrl+0** goes back to this size, for every terminal of the window (the panes of a tab and the other tabs too, and the ones opened afterwards). The zoom stops at 6 and at 72, is also in the command palette (_Increase font size_, _Decrease font size_, _Reset font size_, see [KEYBINDINGS.md](KEYBINDINGS.md)), and is **never written to the file**: it only lasts as long as the window is open. If the file changes `size` while the window is zoomed, the zoom keeps its steps over the new size.
- `terminal.font.lineHeight` is the height of a row as a multiple of the font size, 1 to 3. 1 is the tightest the terminal can draw.
- `terminal.font.ligatures` is accepted but **has no effect yet**. Drawing the ligatures of a font (such as `=>` or `!=` as one sign) needs the terminal to read the font file, and the addon that does it for xterm.js looks the file up through Node.js or through a browser permission to read the installed fonts, neither of which the window of the app has. Noren does not draw its own text to get around that. The setting is kept in the schema so a file that already has it stays valid when the support arrives.
- `terminal.cursor.style` is `"block"`, `"bar"` or `"underline"`, and `terminal.cursor.blink` says whether it blinks.
- `terminal.scrollback` is how many lines the terminal keeps above the screen, 0 to 100000. Every line takes memory in every terminal that is open, so the ceiling is there on purpose. A smaller value than before drops the oldest lines at once.
- `terminal.bell` is what happens when a program rings the bell (`BEL`): `"none"` (the default), `"visual"` (the pane lights up for a moment), `"sound"` (a short quiet beep) or `"both"`. A tab in the background is marked as unread whichever it is (see [SHELL_INTEGRATION.md](SHELL_INTEGRATION.md)). The beep needs the system to let the page play sound; if it does not, there is silence and no error.
- `terminal.rightClick` is what a right click in the terminal does: `"menu"` (the default) opens a menu of the terminal with **Copy** (greyed out while nothing is selected), **Paste**, **Split right**, **Split down**, **Close pane** and **Maximize pane** (the last two are greyed out in a tab of one pane, where there is nothing to close or maximize apart from the tab itself; the maximized pane's entry reads **Restore pane**). `"copy-or-paste"` copies the selection and clears it, or pastes when nothing is selected, straight from the click, and `"paste"` always pastes. Whichever pastes goes through the same question a paste of several lines always asks. The setting is the **Right click in the terminal** choice of the settings screen and counts at once. The menu splits, closes or maximizes the pane that was clicked, not the one that had the focus. A page of Noren that has no menu of its own (the quick terminal, the window of a space) copies or pastes straight from the click whatever this says.
- `terminal.maxPanes` is the most panes one tab may hold, 2 to 16, `8` by default (it was 4 before this setting existed). A split past it (the shortcuts Ctrl+Shift+D and Ctrl+Shift+E, the menus of a tab and of a terminal, a link or a path opened beside a pane, a tab dropped on a pane, the local API) is refused with the notice _A tab holds at most N panes_ and nothing changes. **Lowering it closes nothing:** a tab that already holds more keeps its panes (and the saved state is read with them) and only refuses to grow. A value out of the range, or one that is not a whole number, is an error of the file shown with its line, like any other, and the default stays in force; the settings screen says _A whole number of panes, from 2 to 16_ where it is typed. The panes of a tab share one window, so the more there are, the smaller each is: past eight a pane is often too small to read.
- `terminal.screenReaderMode` (`false` by default) turns on the screen reader support of the terminal. The terminal then keeps a hidden copy of the text on screen, in the page, that a screen reader (NVDA, VoiceOver, Narrator) can read, and reads new output as it arrives; it makes the terminal slower, which is why it is off. It is a key in the Terminal section of the settings screen (**Screen reader mode**) and a command of the palette (**Toggle screen reader mode**, which writes this setting into the file), and like the rest of the terminal settings it reaches the terminals that are open at once, without starting a shell again. Whatever this setting says, Noren also tells a screen reader when you switch tab or space, when a command ends (with its exit code), when the bell rings, when a shell ends and what a Pull or a Push did, through a live region of its own (see [Screen reader support in ARCHITECTURE.md](ARCHITECTURE.md#screen-reader-support)).

The terminal follows the file like every other setting: save it and the terminals that are open change at once, with no restart, and **their sessions are not touched** (no shell starts again, nothing printed is lost). The font of a theme (the `font` of the theme format) is not used for the terminal: the terminal reads its font here only.

The list of the monospaced fonts installed on this computer comes from the Rust side (`Backend.listMonospaceFonts`, see For contributors); the Terminal section of the settings screen offers it as the **Installed font** choice.

### Saved scrollback

- `terminal.saveScrollback` is `true` unless the file says `false`. It is the switch for **everything below**, in every space.

Noren keeps what each pane showed, so that opening the app again does not start from a blank screen:

- **When it is saved.** The last 2,000 lines of every pane (the text and its colors) are saved when the window closes, and every minute for the panes that printed something since their last snapshot. A pane that has been quiet is not written again. The files are in the `scrollback` folder next to `state.json` (`scrollback/<paneId>.txt`), one per pane, written atomically like `state.json`, and at most 4 MiB each. Only the normal screen is kept: a program on the alternate screen (an editor, a pager) leaves the lines of the shell under it, which are what is saved.
- **What you see when the app opens.** The pane shows the saved lines dimmed, then the line `session restored <date and time>`, and under it the prompt of a new shell, started in the folder the old one was in. The shell is new: the processes that were running are not. The next snapshot keeps the old lines above the new ones, so the history grows across restarts, up to the 2,000 lines.
- **Never.** `terminal.saveScrollback: false` turns it off for the whole app; `saveScrollback: false` on a space (in `state.json`) turns it off for that space only. With either one off, **nothing is written** for that pane, a snapshot saved before is **not shown** and its **file is removed** (at the next start, or at once when the setting is turned off while the app runs). Nothing is read, either: a pane that is not allowed to have a snapshot never has one opened.
- **Leftover files.** When the app opens it removes the files in `scrollback` that no pane owns (an open, closed or archived tab), such as the ones a crash left; see [LIBRARY.md](LIBRARY.md#the-scrollback-folder-at-start). The library searches the text of these files, see [LIBRARY.md](LIBRARY.md#what-the-library-shows).
- **The file on disk is not trusted.** A snapshot is text that somebody could have changed, so what is read from it passes through a filter before it reaches the terminal: only printable text, tabs, line breaks and colors/styles get through. Every other escape sequence is dropped, so a snapshot cannot change a mode of the terminal (the alternate screen, mouse tracking), set the title, write to the clipboard, move the cursor, reset the terminal, or make it send an answer to the shell. The same filter runs before a snapshot is written, so the files only ever hold text and colors.
- **Where it is lost.** Closing the window waits (up to a couple of seconds) for the snapshots to be written; if the app is ended without that wait (the process is killed, the computer loses power, the system shuts down), what was printed since the last minute is not in the file. The cursor position, the selection and the state of a running program are not saved.

The space has no checkbox for this in the interface yet; until it does, a space that never saves is one with `"saveScrollback": false` in `state.json`.

## Auto-archive

`archive` decides which tabs Noren puts away on its own. A tab that nobody uses goes to the **archive**, keeping the place it had and the output it showed, and comes back from the library (see [LIBRARY.md](LIBRARY.md)).

- `archive.enabled` is `true` unless the file says `false`. Off, nothing is archived on its own (a tab you close yourself still goes to the closed ones, and the library still works).
- `archive.afterHours` is how many hours a tab has to be left alone before it is archived, `12` unless the file says otherwise. It must be above zero and a fraction is fine: `0.5` is half an hour, and a value of a few seconds' worth (such as `0.001`) is what the tests use. Zero, a negative number or text is an error of the file, shown with its line like any other.

A tab is **left alone** when none of these is true: a command is running in one of its panes (the shell said so through OSC 133, see [SHELL_INTEGRATION.md](SHELL_INTEGRATION.md)), a pane printed something, a pane is unread or has a bell nobody has looked at, or it is the tab on screen. A **pinned** tab and a **favorite** are never archived. The check runs every minute, so a tab goes within a minute of reaching the time. The time counts from the last output of the tab, from the moment it was last on screen and from the moment Noren opened, at the latest: a Noren that was closed for days does not archive every tab a minute after it opens.

The settings are read at every check, so a saved change applies without a restart. A shell without the Noren integration never reports a running command, so a program that prints nothing for hours looks quiet to the archive: turn the archive off, or pin the tab, if you run such programs.

## Sessions

`sessions.keepOnClose` is `true` unless the file says `false`. It decides what becomes of the shells of your panes when you close Noren.

- **On (the default).** Closing the window leaves the shell of every pane running in the background, in the session daemon (`norend`, see [DAEMON.md](DAEMON.md)), and opening Noren again gives each restored pane **its own shell back**: the same process, with what it printed meanwhile (the daemon keeps the latest 1 MiB of each shell's output). A program that was running in the shell is still running. The pane is told apart by its id in `state.json`; the daemon also checks that the shell is the process the pane had, so a daemon that was started again (the machine booted) never hands a pane somebody else's shell. A pane that has no shell to come back to (it is new, its shell ended while Noren was closed, or the daemon is not there) gets a new shell, as before.
- **Off.** Closing the window ends every shell, as it always did, and a shell left behind (by a crash, or from before you turned this off) is ended when Noren opens.
- **Shells with no pane do not stay.** The shell of the quick terminal window, and one promoted from it to a tab, end with the app. A shell that no pane comes back for is ended when Noren opens (nobody could reach it), unless another program is attached to it.
- **No daemon, no persistence.** When there is no `norend` next to the app (the log has a line that says so), the shells live inside the app and end with it whatever this says.
- **The app stays too.** With the setting on and the sessions in the daemon, closing the window only hides it: Noren stays in the notification area (the tray icon) and its shells keep running. **Open Noren** (or a click on the icon) brings the window back; **Quit Noren and end all sessions** ends the shells, the daemon and the app for real. With the setting off, or with no `norend`, closing the window quits the app as it always did. See [DAEMON.md](DAEMON.md#the-tray-icon-and-quitting-for-real).
- It follows the file like every other setting: turn it off while Noren is open and the next close ends the shells. There is no checkbox for it in the settings screen yet.

## Sync

`sync.method` is `"git"` unless the file says `"gist"`, and `sync.pushOnClose` is `false` unless the file says `true`. The rest of the sync (the remote or the gist and its token, Pull, Push) lives in the **Sync** section of the settings screen and in the palette, see [ARCHITECTURE.md](ARCHITECTURE.md#sync-through-git).

- **`sync.method`.** `"git"` syncs through the git remote connected in the Sync section; `"gist"` through a secret GitHub gist, with a GitHub token (the gist permission) kept in the system keychain, never in this file. The list **Sync through** in the section writes it. Pull settings, Push settings and the push on close all use the method that is set when they run, and each method keeps its own connection, so switching does not disconnect the other. `config.jsonc` travels whole, so this setting travels with it: a pull that brings a file with another method changes the method here. A secret gist is not private: it is left out of searches, but anyone who has its link can read what is in it, so keep nothing secret in the settings.

- **On.** Closing Noren pushes first, like the Push button (the spaces are written as files, then everything that changed is sent), when a remote is connected and something is waiting to be sent. It waits 4 seconds at most for the push and never keeps Noren from closing: a push that fails (git missing, no network, a remote that moved on and needs a Pull first) or is too slow is skipped, and the reason goes to the log of the page. Closing the window to the tray icon does not close Noren, so it does not push.
- **Off (the default).** Noren only syncs when you press Pull or Push.
- The switch **Push when Noren closes** in the Sync section writes the key at once, keeping the comments of the file. It follows the file like every other setting: the next close uses what the file says then.

## The AI

The AI is optional and off until you turn it on. `ai.enabled` is `false` unless the file says `true`, and while it is off nothing is offered and nothing is sent to any provider. Even when it is on, **a space can turn it off for itself** (see below).

### Providers

A provider is a service that answers questions: the Ollama on this computer, or one of your own. Ollama is always there, with the id `ollama`, and needs nothing in the file. Your own go in `ai.providers`, each with exactly four settings:

```jsonc
"ai": {
  "enabled": true,
  "providers": [
    { "id": "my-openai", "kind": "openai-compatible", "baseUrl": "https://api.openai.com/v1", "model": "gpt-x" },
    { "id": "work", "kind": "anthropic", "baseUrl": "https://api.anthropic.com", "model": "a-model" },
  ],
  "defaults": {
    "ask": { "provider": "ollama", "model": "llama3" },
    "explain": { "provider": "work", "model": "a-model" },
  },
}
```

- `id` is lower case letters, digits, `-` and `_`, up to 64, starting with a letter or a digit. It is unique, `ollama` is taken, and it is the name of the key in the keychain.
- `kind` is `openai-compatible` (Ollama, LM Studio, vLLM, OpenRouter, OpenAI, Groq and the like; the address is the API root) or `anthropic`.
- `baseUrl` starts with `http://` or `https://`, names a host, and has no user name or password in it.
- `model` is the model the provider uses when a function does not name one.
- `defaults.ask`, `defaults.explain` and `defaults.command` each name a `provider` (`ollama` or an id of the list) and a `model`. The AI section of the settings screen edits them.

There is no setting for a key, and one written in a provider is an error of the file: a key is never in `config.jsonc`.

### Keys

An API key is stored in the **keychain of your system** (Credential Manager on Windows, the Keychain on macOS, the Secret Service on Linux) under the id of its provider, and only there. In the settings screen, type or paste it in the **API key** box of the provider (or of the form that adds one) and press **Store key**: the box is emptied at once, and the key goes to the keychain and nowhere else, not to this file, not to the saved state, not to a log. **Remove key** takes it out of the keychain, and **Remove provider** takes the key out with the provider. The screen tells whether a key is stored; it can never show it again.

### The providers part of the settings screen

- **Ollama** is always listed. Noren asks the Ollama of this computer (`http://localhost:11434`) for the models it has installed and lists them; **Check Ollama again** asks again after you installed one. Ollama not running is not an error: the line says it was not found.
- Each provider of the file shows its kind, address and model, whether a key is stored, and **Test connection**. The test asks the provider for its list of models with the stored key: it costs nothing, needs no model and sends no question. The result is written under the provider: that the connection works, or why it does not (a rejected key, an address that does not answer, no answer in time). The text never holds the key.
- **Add provider** takes an id, a kind, an address, a model and, if the provider needs one, a key. It appends the provider to `ai.providers` right away, keeping every comment of the file (the list is created when the file has none), and stores the key if there is one. What is refused is told under its box and writes nothing: an id that is empty, badly written, `ollama` or already used; an address that is not an `http` or `https` one, or has a user name or password in it; an empty model; more than 50 providers.
- **Remove provider** takes only that entry out of the file. A provider that a function uses in `ai.defaults` is **not removed**: the screen says which functions use it. Choose another provider for them (or none), and remove it then.
- While the file lists no provider and Ollama is not running or has no model, the part shows the **steps** to a first one: install Ollama and a model in it, or add a provider of your own, then turn the AI on and choose a provider and a model for each function.

### From the file to the app

The providers of the file are handed to the Rust side, the only one that talks to a provider, when Noren starts and every time the list changes: by the settings screen, by your editor, by a reload. A change to any other setting hands nothing over. If the Rust side refuses the list the settings screen says why, in the Providers part, and the app goes on with the providers it had.

### The AI in one space

A space has its own switch, in its menu (right-click the space, or the **Space options** button): **AI in this space**. A new space has it on. The AI works in a space only when the settings turn it on **and** the space has not turned it off; off in either place means off. The choice belongs to the space, so it is kept in `state.json` with the rest of the space, not in this file. When the AI is off in the settings the menu says so, and the switch of the space has no effect until it is on.

## Routing

`routing.rules` says where a new tab goes. Each rule names a space (and, if you want, a group in it) and which tabs go there, by the **folder** the tab starts in (`cwd`, a glob) or by the **command** it runs (`command`, a regular expression). The rules are tried in the order of the file and the first one that matches decides:

```jsonc
"routing": {
  "rules": [
    { "cwd": "~/work/api/**", "space": "Work", "group": "Api" }, // a tab in that folder, or under it, goes to the group Api of the space Work
    { "command": "^ssh ", "space": "Servers" }, // a tab whose command line starts with ssh goes to the space Servers
    { "cwd": "~/work/**", "command": "node", "space": "Work" }, // both must match
  ],
},
```

- Each rule has `space` (the name of a space, required), `group` (the name of a group in that space, optional), and `cwd`, `command` or both. A rule with neither, an empty name, a field the schema does not know and more than 100 rules are errors of the file, shown with their line like any other. A rule with `cwd` and `command` needs **both** to match.
- **`cwd` is a glob that has to match the whole folder.** `*` is any characters inside one folder name, `**` is any characters across folders (`**/` is any number of folders, even none, and a glob that ends in `/**` also matches the folder itself), `?` is one character that is not a separator. There is nothing else: no `[ab]`, no `{a,b}`, no `!`. `~` at the start is your home folder. A slash at the end of the folder or of the glob makes no difference. The glob is at most 512 characters.
- **Windows and the rest.** On Windows `/` and `\` are the same and upper and lower case do not matter, so `C:/Work/*` matches `c:\work\proj`. On macOS and Linux case matters and `\` is an ordinary character. Write the glob with `/` so that the same file works everywhere.
- **`command` is a regular expression** in the syntax of JavaScript, tested against the line the tab runs: the profile and its arguments, such as `pwsh -NoLogo`. It matches anywhere in the line; write `^` and `$` to match the whole line. An expression that cannot be compiled is an error of the file, with its line and the reason (`routing.rules[0].command: Not a valid regular expression: ...`), and the last valid settings stay in force. It is at most 256 characters. It is your own expression in your own file, so one written to backtrack for ever can make a new tab slow: keep it simple.
- **Names, not ids.** `space` and `group` are found by their name in the workspace, the exact name first and then ignoring upper and lower case. A group is looked up inside the space of the rule, an outer group before an inner one. A rule whose space or group does not exist is **skipped** and the next rule is tried; it is not an error of the file, because the spaces change while the file does not.
- **No match, no change.** A tab that no rule matches goes where it would have gone without the rules. A match with no group puts the tab in the space itself.

`routeNewTab(rules, { cwd, command }, workspace, { platform, home })` of `@noren/model` (`routing.ts`) is the pure function that makes the choice; it answers `{ spaceId, groupId? }` or nothing, and takes the kind of system and the home folder as arguments. The `items.create` call of the local API and `noren-cli new-tab` use the rules when they name no space (the "command" there is the profile id of the call, and the folder is the `cwd` of the call or the default folder of the active space); the rules are read at every call. The new tabs of the window itself use them too (`newTab`: Ctrl+T, the new-tab button, the profile and folder entries of the palette, a worktree): the folder is the one the tab asks for, else the start folder of the active space, and the command is the profile it asks for, else the profile of the active space, else the default one, exactly as for the API. A tab that a rule sends to another space makes that space the active one and is the tab shown; one that a rule sends to a group goes into that group. With no rules, no match, or a rule whose space or group is not there, the tab goes to the active space as before. The first tab of a new space and a terminal taken from the quick window do not use the rules. The rules are read at every new tab.

## The window and the background

`appearance.window` and `appearance.background` change how the window itself looks. What they do, the systems each effect works on, and how the layers of the picture are put together are in [THEMING.md](THEMING.md#the-window-effect-opacity-and-background); in short:

- `appearance.window.effect` is `"none"` (the default), `"mica"`, `"acrylic"` or `"vibrancy"`. A system that cannot paint the effect keeps the window opaque, with no error of the file; the settings screen and a line in the log say why. The effect is painted dark or light like the theme you chose (and like the system while the theme follows the system).
- `appearance.window.opacity` is a number from 0.3 to 1: how opaque the window, the title bar, the sidebar, the tab bar and the terminals are. Without a value, under the glass style (the default) the panels are glass at 0.62 (the sidebar and the title bar 0.2 less), whatever is behind them; under the dense style the window is solid, with an effect on it takes the `ui.opacity` of the theme, and while a picture shows behind it the panels are half see-through (0.55), so the picture shows through the sidebar and the terminals. `null` is the same as no value. A picture that could not be read does not count: the panels stay solid.
- `appearance.background.image` is a picture file on this computer (png, jpg, jpeg, webp, gif or bmp): an absolute path, or a path inside the folder of this file (`backgrounds/sky.jpg`). A web address, a network path, a path that climbs out of the folder with `..` and anything that is not a picture extension are errors of the file, with their line. `null` shows no picture, even where the theme has one. `opacity` (0 to 1) and `blur` (pixels, 0 to 100) say how much of it shows and how blurred it is; without them the theme says, and the built-in themes say 0.6 and no blur (it was 0.15 before, which was hardly to be seen). A veil of the color of the theme (dark on a dark theme, light on a light one) is drawn over the picture whatever its opacity is, so the text stays readable; the sidebar blurs the picture it lets through.
- **Sliders.** The **Window** section of the settings screen has a slider for `appearance.window.opacity` (the opacity of the interface: how see-through the sidebar and the terminals are), and the **Background** section one for `appearance.background.opacity` and one for `appearance.background.blur`, each next to the box of the same number (a number typed in the box moves the slider, and the other way round). They show their effect in the window **at once** and the file has the number when you stop moving the slider (an emptied box is written as `null`, which goes back to the default); closing the screen keeps it. The dialog of a space has the same two sliders for the opacity and the blur of its picture, with the same preview on the space on screen, and **Apply** keeps them.

The picture of one space is not a setting of this file: it is kept with the space in `state.json` (`background`), chosen in the menu of the space, and wins over this one for the parts it sets. The **Background image...** item of that menu opens a dialog with the same **Choose image...** button, preview and **Remove** button as the settings screen (**Remove** there takes the picture the preview shows away from the space at once, or, for a picture that was chosen in the dialog and not applied yet, lets it go), and the path box under them; **Apply** gives the space the picture.

The file chooser is the one of the system, asked for by the app and nothing else: the page can ask for it and gets back only the path of the file that was chosen (or nothing, when the chooser is closed), and the file is read afterwards by the same check as any other path of `appearance.background.image`, so a file of another kind that was typed into the chooser is refused with a sentence under the preview. A picture named in the settings file shows from the moment the app starts.

## Mods

`mods` lists the files of the `mods` folder (next to this file) that are turned on for every space, in the order they are applied; the last one wins:

```jsonc
"mods": ["tinted-sidebar.css", "accent-bar.css"],
```

- Each item is a file name: letters, digits, `.`, `_` and `-` (the first a letter or digit), ending in `.css` in lower case, and not a device name such as `con.css`. A name that is not one, a name listed twice and more than 100 names are errors of the file, shown with their line like any other.
- A name with no file in the folder is not an error of the file: the mod is ignored and a notice says so. Mods can be turned on for one space too, in the menu of the space; that list is kept with the space in `state.json`, not here.
- The file follows the folder and the folder follows the editor: edit a mod, add one or delete one, and the window changes with no reload. What a mod is, the cascade layer it is put in and the variables and attributes it can use are in [THEMING.md](THEMING.md#mods-your-own-css).
- The settings screen writes the list whole, on one line, where the schema puts it (after `appearance`), so a comment inside the old list goes with it; the comments around the list stay.

## Profiles

Noren finds the shells of the machine by itself (PowerShell, Command Prompt, Git Bash and the WSL distributions on Windows; the shells of `$SHELL` and `/etc/shells` elsewhere). `profiles` lists shells of your own, which join them in the command palette (_New ... tab_, see [PALETTE.md](PALETTE.md)):

```jsonc
"profiles": [
  {
    "id": "dev-shell", // lower case words joined by hyphens; unique
    "name": "Dev Shell", // shown in the palette
    "program": "pwsh.exe", // the program, or a full path
    "args": ["-NoLogo"], // optional: one item for each argument
    "cwd": "C:\\work", // optional: where a session starts
  },
],
```

- `id`, `name` and `program` are required; `args` and `cwd` are optional. A program or a name that is empty (or only blanks) is an error of the file, shown with its line like any other. So is an `id` used twice or `default` (a pane uses that word for "the default shell").
- `%NAME%` in the program, the arguments and `cwd` is replaced by the environment variable `NAME` when the profile is loaded (so `%SystemRoot%\\System32\\cmd.exe` and `%USERPROFILE%` work); one that is not set stays as written.
- A session starts in the folder of the call when there is one (a tab opened in a folder, the folder of the space), else in `cwd`, else in the folder of the user (`USERPROFILE` on Windows, `HOME` elsewhere; never the folder the app was started from, which is its install folder). When the folder of the user is not there or cannot be read, the shell starts where the process is, with no error. A `cwd` that is not a folder is an error when the tab opens, with the folder named.
- The shell integration (the prompt marks and the folder reported by the shell, see [SHELL_INTEGRATION.md](SHELL_INTEGRATION.md)) is on for a profile of yours as for a detected one; it only does anything for the shells it knows, and leaves a command line that says what the shell runs (`/c`, `-Command`) alone.
- The list follows the file like the other settings: add a profile by hand, save, and it is in the palette with no reload; take it out and it is gone. The default shell is always one of the machine's (the first profile of yours only when the machine has none).
- An `id` that is one of the machine's shells (`pwsh`, `cmd`, `git-bash`, `wsl-Ubuntu`...) is refused when the profiles are loaded: the whole list is not applied, the profiles in force stay, and a notice in the corner says which profile and why. Pick another id.

### Opening a tab with a profile

Every profile, the machine's and yours, can start a tab or take the place of a pane:

- **New tab with a profile.** The arrow next to **New tab** at the foot of the sidebar (and next to the **+** of the tab bar when the tabs are on top) lists the profiles, the default one marked; a right click on the button itself opens the same list. Picking one opens a new tab with that profile. The palette has the same thing as one **New _name_ tab** row per profile, and a profile kept in the Favorites bar opens it with a click.
- **The profile of a space.** The space dialog (**New space**, and **Edit space…** in the menu of a space) has **Profile of new tabs**: the default of this computer, or one profile. A new tab of the space that names no profile (the **New tab** button, its shortcut) starts with it. A profile the space names that is no longer in the list stays chosen and is marked _not found_: a tab that starts with it fails with `unknown shell profile`, as any pane of a profile the backend does not know, until another profile is chosen.
- **Open again as…** In the menu of a terminal pane (the right click in the terminal, the menu of its header, and the right click on its row in the sidebar), **Open again as…** lists the profiles; picking one puts a new pane of that profile in the place of this one, with its folder and its name, and ends the shell it had (the action `pane/reopen`). Its output is not kept.
- A program that is not a shell works as a profile too: `"program": "C:\\Users\\you\\.local\\bin\\agent.exe"` opens a tab that runs that program, and the tab ends when it ends.

### A shell on another machine (kind `ssh`)

A profile with `"kind": "ssh"` opens its shell in a `norend` on another machine, through the `ssh` of the system (see [DAEMON.md](DAEMON.md#ssh-profiles-in-the-app)). The shell lives there: when the connection drops, the tab reconnects by itself and the shell is where you left it.

```jsonc
"profiles": [
  {
    "kind": "ssh",
    "id": "build-box",
    "name": "Build box",
    "host": "build.example.org", // a name or an address; required
    "user": "deploy", // optional: else what ssh decides
    "port": 2222, // optional: else 22 or what ssh decides
    "identityFile": "%USERPROFILE%\\.ssh\\id_ed25519", // optional: the private key; only this one is offered
    "knownHostsFile": "%USERPROFILE%\\.ssh\\known_hosts", // optional: else the one of the user
    "program": "bash", // optional: what runs there; else the login shell of the user there
    "args": ["-l"], // optional
    "cwd": "/srv/app", // optional: a folder there; else the home folder of the user there
  },
],
```

- `kind`, `id`, `name` and `host` are required. `host` and `user` are a short word (letters, digits, `.`, `-`, `_`, and `:` for an address), never starting with `-`; `port` is 1 to 65535. A profile without `kind` is a shell on this machine, as before.
- **Keys only.** `ssh` runs in batch mode: no password, no passphrase, no question. The key is a file you name (`identityFile`) or one of the keys `ssh` and its agent already know; a key with a passphrase works only through an agent. Noren stores no password, passphrase or key, and the file has nowhere to put one.
- **The host must be known.** A host that is not in the known hosts file, or whose key changed, is refused with a sentence; it is never accepted on the first visit and never asked about. Add it first with a normal `ssh` after checking its fingerprint, or point `knownHostsFile` at a file that has it.
- `%NAME%` is replaced by the environment variable `NAME` in `identityFile` and `knownHostsFile` (files of this machine) and nowhere else: `program`, `args` and `cwd` are on the other machine and are used as written.
- **What the shell there gets** is what the profile says and nothing of this machine: not the folder of the space or the tab, not the environment of the tab, not the shell integration scripts. Without `cwd` it starts in the home folder of the user there; without `program` it is that user's login shell.
- `norend` must be installed there, found by the `PATH` of a non-interactive login, and the machine must not print anything from a startup file for such a login (see [DAEMON.md](DAEMON.md#the-remote-bridge-ssh)).
- **In the settings screen** the Profiles section creates, edits and removes these profiles (**Add SSH profile**), checked by the same schema as the file: a box that is wrong is marked with the reason and the profile is not written until it is fixed (a port that is not a whole number, a host that is empty or starts with `-`, a control character in a path). A box left empty is left out of the file. An SSH profile and a shell profile keep their kind: the screen never turns one into the other.
- **On the tab.** While the connection is up the tab looks like any other. While it reconnects the tab says so with the attempt (`Reconnecting, attempt 3 of 10. What you type is not sent.`: the keys typed while the connection is down are dropped, not queued), and once it gave up it says why (`Connection failed: Permission denied (publickey).`) and offers **Try again**, which starts the attempts over. In the sidebar that is a line under the tab; in the bar of the top tabs it is a few words in the tab (`Reconnecting 3/10`, `Failed`) with the same sentence as its description and its tooltip. A tab with several panes shows the worst of them.

**Import profiles...** in the settings screen fills this list from the settings file of another program: it shows what it would add and, when you confirm, appends the profiles to `profiles` keeping your comments (see [THEMING.md](THEMING.md#profiles-in-a-settings-file)). Its `colorScheme` is not carried over. The Profiles section of the settings screen edits and removes them (see above), each change written alone, so the comments around the list and the other profiles stay.

## Language

`language` is the language of the interface: `"en"` (English), `"pt-BR"` (Brazilian Portuguese), or `"system"` (also what a missing key means), which follows the language of the computer as the web view reports it (`navigator.language`). Any other language of the system, and any value the file might one day hold that this build does not know, is English. Another Portuguese, such as `pt-PT`, reads as `pt-BR`.

The **Language** choice in the Appearance section of the settings screen writes it like every other setting (the comments of the file stay) and the interface changes at once, with no restart and no reload; the `lang` of the page follows. Shortcut keys, the chords written out (`Ctrl+Shift+T`), shell commands and the keys of this file are not translated, only the words around them. The names of the themes you choose from, the names of your own spaces, tabs and profiles, and the text of the file are yours or the theme author's and are never changed.

The description of each field (the words the generated JSON Schema shows an editor) is shown in the language in force as the tooltip of its control in the settings screen. `docs/config.schema.json` and `@noren/model` keep the English words; the Portuguese ones are in the dictionary under `field.<path>`.

The texts are in `apps/desktop/src/i18n/`; see [For contributors](#for-contributors).

## Themes

`appearance.theme` is the id of the theme. Without it, or with `"system"`, the theme follows the light or dark color scheme of the operating system (Noren Dusk when it is dark, Noren Paper when it is light), live. The id has to be lower case words joined by hyphens; one that is not is an error of the file, and an id that is well formed but that this build does not have follows the system, with no error.

The eight built-in themes:

| Id                 | Name             | Kind  |
| ------------------ | ---------------- | ----- |
| `noren-dusk`       | Noren Dusk       | dark  |
| `noren-paper`      | Noren Paper      | light |
| `noren-nightshade` | Noren Nightshade | dark  |
| `noren-fjord`      | Noren Fjord      | dark  |
| `noren-midnight`   | Noren Midnight   | dark  |
| `noren-meadow`     | Noren Meadow     | dark  |
| `noren-dune`       | Noren Dune       | light |
| `noren-oat`        | Noren Oat        | light |

You pick one in the **Themes** section of the settings screen (see [The settings screen](#the-settings-screen)) or in the command palette (_Theme: <name>_, see [PALETTE.md](PALETTE.md)), which previews the highlighted theme live and, on Enter, writes the id here like the settings screen does (the comments stay), or by writing the id in the file yourself. The theme of one space is not a setting of this file: a space can have its own theme (`themeId`), chosen in the menu of the space or by **Set theme for this space** in the palette, and it is saved with the space in `state.json`, so it follows the space (not the file) and is not touched by editing `config.jsonc`. The theme the window shows is, in order: the one being previewed in a list, the theme of the active space when this build has a theme with that id, then `appearance.theme`, then the system's; an id of a space the build does not have (a later build, a theme since removed) falls to the global theme with no error. See [PALETTE.md](PALETTE.md). The six themes after the first two are ports of color schemes published under permissive licenses; where each comes from, and its license, is in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

Your own themes join these: a theme file in the `themes` folder next to this file, or a color scheme imported with **Import color scheme...** in the palette, is a theme like the built-in ones, and its id can be the value of `appearance.theme` or the theme of a space. The folder, the formats the import reads and how the interface colors are derived are in [THEMING.md](THEMING.md). (An id this file names that no theme has, built-in or yours, follows the system, as above.)

A theme is data, in the format of the spec (`ThemeSchema` in `packages/model/src/theme.ts`; the type `Theme` comes from it): `id`, `name`, `kind` (`dark` or `light`), `ui` (the colors `bg`, `surface`, `text`, `muted`, `accent`, `border`, and `radius`, `blur`, `opacity`), `terminal` (`foreground`, `background`, `cursor`, `selection` and the 16 `ansi` colors), `font` and `background` (`image`, `opacity` and an optional `blur`). Colors are `#rrggbb` (the selection may add an alpha, `#rrggbbaa`); an unknown field, a missing one, a color that is not a color or a number out of its range makes the theme invalid. Every built-in theme goes through the schema when the app starts, and a test holds all of them to a contrast of at least 4.5:1 (WCAG 2.x, level AA) between `ui.text` and `ui.bg`, and between `terminal.foreground` and `terminal.background`. The interface reads a theme only through the `--nr-*` variables (see the API for mods in the spec). The theme editor of the settings screen writes this same format and holds each of its boxes to these ranges (see [THEMING.md](THEMING.md#the-theme-editor)).

## What happened to the choices made before the settings screen

Before the settings screen, the layout, the notification settings and the shortcut preset were kept in the browser storage of the window (`noren.ui.layout`, `noren.ui.notifications` and the `preset` of `noren.ui.keybindings`), with a small panel in the title bar to change them, and the theme was kept in `noren.ui.theme`. That panel is gone and the storage is no longer read for them. So that nobody loses what they chose, the first start after the upgrade **moves those choices into the file once**:

- the theme you had picked in the palette (`noren.ui.theme`) becomes `appearance.theme`, unless the file already names one;
- only what is not the default is written (a width of 200, the left side, comfortable density... are the defaults and add nothing), in the same way the screen writes it, with your comments in place if the file already exists, and the file is created if it does not;
- a setting the file already has is left as the file says: **the file wins**;
- after that the old keys are removed (for the shortcuts only the `preset` goes; your own recorded keys stay);
- if the file has a problem, or cannot be written, nothing is moved and nothing is removed, and the next start tries again.

## For contributors

- **`state.json` panes.** A pane of `state.json` is `type: "terminal"` (a shell: `profileId`, `cwd`, `scrollbackRef`...) or `type: "browser"`, which has a `url` (an `http://` or `https://` address; `localhost` and numeric addresses are fine, names that end in `.localhost` are not) and no `sessionId`. A file with a browser pane whose `url` is missing or is not such an address, or whose pane holds a session, is quarantined like any other broken file (`parseState`, `checkInvariants`). A file from before this field loads as it always did: every pane is a terminal. See [ARCHITECTURE.md](ARCHITECTURE.md#the-browser-pane). A pane can also be `type: "preview"`, which has a `path` (a full path of a file on this computer: `/home/me/notes.md` or `C:\Users\me\notes.md`, not a relative one and not a network path) and no `sessionId` and no `url`; a terminal or browser pane with a `path`, or a preview pane without a usable one, quarantines the file the same way. Only the path is saved, never the contents. See [ARCHITECTURE.md](ARCHITECTURE.md#the-preview-pane). A pane can also be `type: "diff"`, which shows the git diff of a folder: its `cwd` is that folder (a full local path, not a relative one and not a network path) and is required, and it has no `sessionId`, no `url` and no `path`; a diff pane with no usable folder, or one that holds a session, quarantines the file the same way. Only the folder is saved, never the diff, which git is asked for again whenever the pane is shown. See [ARCHITECTURE.md](ARCHITECTURE.md#the-diff-pane).
- The schema is written with zod in `packages/model/src/config.ts` (`ConfigSchema`); `parseConfigText` reads the text (it uses `jsonc-parser`, so errors know their line) and never throws. `ConfigManager` (`config-manager.ts`) keeps the settings in force: a valid text replaces them, an invalid one keeps them and reports the errors.
- `docs/config.schema.json` is generated from that schema. A Vitest test fails when it is out of date; run `pnpm --filter @noren/model config:schema` to regenerate it.
- `noren-core` (`crates/noren-core/src/config.rs`) reads, writes atomically (temporary file in the same folder, flush, rename) and watches the file with the `notify` crate; the Tauri commands are `config_load`, `config_save` and `config_watch`, and the change reaches the page as the `config-changed` event with the new text (`null` when the file was removed).
- `Backend.loadConfig()`, `Backend.saveConfig(text)` and `Backend.watchConfig(callback)` are the interface. `FakeBackend.setConfig(text)` replaces the text of the in-memory file as another program would and tells the watchers; `saveConfig` does the same as the app does (and is recorded). In the web build the text lives in the browser storage under `noren.web.config`, and the test hook `window.__norenTest.setConfig(text)` is how the end-to-end tests edit "the file" (`failConfigSaves(message)` makes the next saves fail).
- **Editing the text.** `editConfigText(text, changes)` (`packages/model/src/config-edit.ts`) is the only way the app writes the file. A setting the text already has gets only its value replaced (`modify` and `applyEdits` of `jsonc-parser`); a new one is inserted by hand as a line of its own, indented like its neighbors, under the line of the setting before it (so the comment at the end of that line stays with it), in the order the schema lists the settings, creating the groups it needs; an object written on one line stays on one line; line breaks (LF or CRLF), indentation and a byte order mark are kept. `modify`'s own formatting is not used for an insertion because it reformats every line it touches. A setting is not taken out by writing a different value: one that may be left unset (the opacity of the window, the picture of the background) is written as `null`. An entry that has to leave the file (a profile, or the arguments or the folder of one) is a **removal** (`{ path: ["profiles", 1], remove: true }`): only that entry goes, with the comment at the end of its line, and the comments on the lines around it stay. A path may go through a list with the index of an item (`["profiles", 0, "name"]`); the edits run in order, so removals go last item first. Besides setting a value, an edit can **append** items to a list (`{ path: ["profiles"], append: [...] }`): the items go under the last one, indented like it and as objects over several lines, a list written on one line stays on one line, a trailing comma the list had is kept, and a list the file lacks is created in the place the schema lists it.
- `ConfigManager.update(changes)` reads the file now, refuses when it has a problem or when the result would not be valid (nothing is written), edits it, saves it through the backend and applies the new text at once; the watcher then reports the same text and it is ignored. Updates queue up, so two quick ones both land.
- **Profiles.** `UserProfileSchema` (`user-profile-schema.ts`) is the schema of one entry and is part of `ConfigSchema`. `profiles-store.ts` hands the `profiles` of the settings in force to the backend with `Backend.setUserProfiles` (at start, before any shell is restored, and at every change of that list) and keeps the joined list `listProfiles` answers; a list the backend refuses is `getProfilesProblem`, shown as a notice. In `noren-core` (`profiles.rs`) `UserProfile` is validated and `ProfileSet::with_user_profiles` joins it to the detected shells (`%NAME%` replaced through an injected environment); the Tauri command is `profiles_set_user`, and `AppState` keeps the detected set and the joined one. `FakeBackend` checks the list with the same rules (`profilesProblem`) and starts a session of a profile of the user in its `cwd`.
- **Mods.** The `mods` key is `modsSchema` in `config.ts` (the name rule is `MOD_FILE_NAME_PATTERN` of `mods.ts`, the same rule the Rust store applies to the folder). An edit whose value is a list of names (`{ path: ["mods"], value: [...] }`) replaces the list the file has, or creates it where the schema puts it; this is how the screen writes it (`MODS_PATH` and `planSave` in `settings-screen.ts`). See [THEMING.md](THEMING.md#for-contributors) for the rest.
- **The terminal.** The keys are `terminalSchema` in `config.ts`; the limits, the defaults and the rule for font names are `terminal-options.ts` (`parseFontFamilies`, `safeFontFamily`, `terminalOptionsOf`, `nextZoom`), with the defaults held to what `TerminalView` hard-coded before. The interface reads the options through `terminal-options-store.ts` (the settings in force with the zoom of the window over the size, the same object while nothing changes) and `TerminalView` applies a new set to its xterm without recreating it; the bell is `bell.ts`. `Backend.listMonospaceFonts()` answers the monospaced families installed on the machine, once each and in alphabetical order, only names (`fontNameList` holds every backend to that). In `noren-core` it is `fonts.rs` (`list_monospace_families`, over the `fontdb` crate, MIT, which scans the system font folders and reads the names and the fixed-pitch flag of each file); the Tauri command is `fonts_list_monospace`. It only reads: the smoke run lists the fonts and never writes. The web build cannot list the fonts of a visitor, so its backend answers the families the terminal falls back to. The tests hold the rest: `terminal-options.test.ts`, `terminal-config.test.ts`, `fonts.rs` (it finds at least one monospaced family on Windows and macOS) and `e2e/terminal-options.spec.ts`.
- **Saved scrollback.** The key is `terminal.saveScrollback` in `terminalSchema` (the default is `DEFAULT_SAVE_SCROLLBACK` in `packages/model/src/scrollback.ts`, which also holds the limits: `SCROLLBACK_SAVE_LINES`, `SCROLLBACK_SAVE_INTERVAL_MS`, `MAX_SCROLLBACK_BYTES`, mirrored by `MAX_SCROLLBACK_BYTES` in Rust). `savesScrollback(setting, space)` is the one place that decides whether a pane keeps a snapshot, and `cleanSnapshot` is the filter (`restoredTerminalText` runs it again on the way in and adds the dimming and the marker line). The files are `scrollback.rs` in `noren-core` (`ScrollbackStore`: the id of the pane becomes a file name, so `is_valid_pane_id` accepts only ASCII letters, digits, `-` and `_` and not a Windows device name, in Rust and in `isScrollbackPaneId` with the same cases), the Tauri commands `scrollback_load`, `scrollback_save`, `scrollback_list` and `scrollback_delete`, and `Backend.loadScrollback`, `saveScrollback`, `listScrollback` and `deleteScrollback`. The smoke run reads the folder and never writes or removes in it (`ScrollbackState::without_writing`); it proves the write path in a folder of its own in the temp folder, which it removes. `scrollback-saver.ts` is the timer and the rules (an injectable clock, the panes with activity, the removal when a space or the setting says never), `scrollback-restore.ts` reads the snapshots when the app opens, `scrollback-service.ts` ties them to the terminals and the closing of the window (`close-handler.ts` and `lifecycle.rs` keep the window open until the page has saved, see [ARCHITECTURE.md](ARCHITECTURE.md)), and the action `pane/set-scrollback` keeps `Pane.scrollbackRef` (the name of the file) in `state.json`. The tests: `scrollback.test.ts` (including a list of hostile sequences and a property test on any text), `scrollback.rs`, `scrollback-saver.test.ts` and `e2e/scrollback.spec.ts`.
- **Sessions.** The key is `sessions.keepOnClose` in `sessionsSchema` of `config.ts` (the default is `DEFAULT_KEEP_SESSIONS`, and `keepSessionsAllowed` is the one place that reads it, both in `packages/model/src/keep-sessions.ts`). `keep-sessions-sync.ts` hands the value to the backend (`Backend.setKeepSessions`, the command `sessions_keep_set`) when the settings first come into force and at every change, and `boot-sessions.ts` does that before the workspace is restored. The Rust side is `persist.rs` and `pane_sessions.rs` (see [DAEMON.md](DAEMON.md#shells-that-outlive-the-app)). The tests: `keep-sessions.test.ts`, `keep-sessions-sync.test.ts`, `boot-sessions.test.ts`.
- **Sync.** The keys are `sync.method` (the default is `DEFAULT_SYNC_METHOD`, `syncMethodOf` reads it, in `packages/model/src/sync-method.ts`) and `sync.pushOnClose` in `syncSchema` of `config.ts` (the default is `DEFAULT_PUSH_ON_CLOSE`, `pushOnCloseAllowed` reads it and `closePushDecision` decides what a close does, all in `packages/model/src/sync-close.ts`). `runPushOnClose` (`sync-run.ts`) is what the closing page runs, wired in `boot.ts`; the check box is in `SyncPanel.tsx`. The tests: `sync-close.test.ts` (model and app) and `e2e/sync-close.spec.ts`.
- **Window and background.** The keys are `windowSchema` and `backgroundSchema` in `config.ts`; the path check is `backgroundImageProblem` (`background.ts`), mirrored by `path_problem` in `crates/noren-core/src/background.rs` and tested with the same cases. The boxes of the screen that may be empty (`OPTIONAL_PATHS` in `settings-screen.ts`) are written as `null` when emptied. See [THEMING.md](THEMING.md#for-contributors) for the rest.
- **The AI.** The keys are `AiProviderSchema` (`ai.ts`) and the `ai` object in `config.ts`; `aiProvidersProblem` is the check the backend repeats. The providers part of the screen is `ProvidersPanel.tsx`; what adding and removing write, and the words it uses, are the pure `settings-providers.ts` (`planAddProvider` appends to `ai.providers`, `planRemoveProvider` removes by index and refuses a provider that `ai.defaults` names), both written through `ConfigManager.update` like the rest. The key box is not a controlled input: it is read when the button is pressed, handed to `Backend.ai.setKey` and wiped, so no state of the page ever holds it, and the text of a failure has it taken out. `ai-providers-sync.ts` (`AiProvidersSync`, the instance `aiProvidersSync` in `config-store.ts`, started by `boot.ts`) hands `ai.providers` to `Backend.ai.configure` at start and at every change of the list, one call after the other, and keeps the reason of a refusal. In the web build the fake Ollama is seeded with the browser storage key `noren.web.ai-ollama` (a JSON list of model names; without it there is no Ollama), and the test hook has `aiConfigures()`, `aiKeyCalls()` and `storedAiKey(id)`. The tests: `settings-providers.test.ts`, `ai-providers-sync.test.ts` and `e2e/ai-providers.spec.ts`.
- **Language.** The key is `language` in `config.ts` (`LANGUAGES`, `LANGUAGE_SETTINGS`, `SYSTEM_LANGUAGE`); `@noren/model` knows only the names of the languages and never imports the dictionary, so what the pure modules hand out are ids and numbers and the interface says them. The texts are `apps/desktop/src/i18n/en.ts` (the source: every key, a value in braces such as `{name}` is filled in) and `pt-BR.ts`, which has the same keys; `tsc` fails when one is missing or extra, and a Vitest test checks that both fill in the same placeholders. `t(key, params)` (in `i18n/index.ts`) says a text in the language in force, and the parameters of a text are checked by `tsc`; `resolveLanguage(setting, system)` is the pure choice (a language of ours as it is, `system` takes the system's, anything else English). `config-store.ts` follows the file with `applyLanguageSetting`, and `main.tsx` starts it from the language of the system; until it is called the language is English, so a test never depends on the computer it runs on. A component that says words draws again when the language changes by calling `useT()` (or `useLanguage()` for a memo that depends on it). The actions of the shortcut registry keep their English `title` and `category`; `i18n/names.ts` says them by id (`actionName`, `categoryName`). To add a language: add it to `LANGUAGES`, write its dictionary and add it to `DICTIONARIES`. The description of a field has the key `field.<path>` (the path of the field in the schema, `item` for an entry of a list, as in `field.profiles.item.id`) in both dictionaries, and `fieldDescription(path)` in `i18n/names.ts` says it by that path; a test fails when a described field has no key, when the English text drifts from `config.ts`, or when a key has no field. A control of the settings screen gets its tooltip by passing the path as its `field`. The strings of the pure modules that name a rule instead of a field (validation messages, the messages of the schema) are still English: the interface has to say them by id first.
- The screen is `SettingsDialog.tsx`; what it shows and what it writes for a draft is the pure `settings-screen.ts` (`settingsOf`, `planSave`, `settledDraft`), and when it writes is `settings-apply.ts` (`SettingsWriter`, see [ARCHITECTURE.md](ARCHITECTURE.md)). The sections are built there as a list (`SectionDef`: an id of `SETTINGS_SECTIONS`, a title and its rows, each with the words the search compares and the node it draws), and the pure `settings-nav.ts` has what the column and the search need: the order of the sections, `foldText` and `searchWords` (case and accents off), `visibleRows` (which rows a search keeps), `currentSection` (the section a scroll position is in) and `columnMove` (the keys of the column). A row hidden by a search is kept in the page with the `hidden` attribute, never unmounted. The field components (`NumberBox`, `SelectBox`, `Choice`, `Toggle`, `TextArea`, `ActionRow` in `SettingsFields.tsx`) are the rows of the grid in `styles.css` (`.settings-content`); the other dialogs that use `NumberBox` keep it stacked, because those rules are scoped to the content of the screen. `layout-store.ts`, `notification-settings.ts` and `keybindings-store.ts` read the settings in force; `legacy-settings.ts` is the one-time move described above.
- The theme: `theme-choice.ts` reads `appearance.theme` from the settings in force (`themeChoiceOf`) and plans picking one (`planThemeChoice`, `runThemeChoice`, which hands the change to `ConfigManager.update`). `effectiveThemeChoice` there is the order above (pure, tested), `space-theme.ts` lists what a space can pick, and `use-theme.ts` follows the active space of the store (`followActiveSpaceTheme`, started at boot) and holds the preview of the palette over the saved choice: `previewTheme`, `clearThemePreview` and `chooseTheme`, which keeps the chosen theme on screen until the file has it, so the window does not flicker back. The built-in themes are in `packages/model/src/builtin-themes.ts`; `user-themes-store.ts` holds the list of them and of the user's (see [THEMING.md](THEMING.md)), and `theme-choice.ts` looks a theme up in the list it is given (the built-in ones by default, the whole list where the window asks).
