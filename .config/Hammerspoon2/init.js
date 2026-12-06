hs.ipc.start()

const appHotkeys = [
  { mods: ["cmd"], key: "return", bundleID: "com.github.wez.wezterm" },
  { mods: ["cmd", "shift"], key: "return", bundleID: "org.mozilla.firefox" },
]

for (const { mods, key, bundleID } of appHotkeys) {
  hs.hotkey.bind(mods, key, () => hs.application.launchOrFocus(bundleID))
}
