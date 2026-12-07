hs.ipc.start()

// Resolved on every press, so the browser hotkey follows a later change of default browser.
const appHotkeys = [
  { mods: ["cmd"], key: "return", bundleID: () => "com.github.wez.wezterm" },
  { mods: ["cmd", "shift"], key: "return", bundleID: () => hs.urlevent.getDefaultHandler("https") },
]

for (const { mods, key, bundleID } of appHotkeys) {
  hs.hotkey.bind(mods, key, () => hs.application.launchOrFocus(bundleID()))
}
