# Rawd Explorer (React, cross-platform)

One responsive component for the 57 routes of Hafs from Asim (Al-Rawd al-Basim).
Desktop: data grid + details pane + keyboard shortcuts. Phone (<= 820px): card list, bottom tabs, bottom sheets.
It reads the OS from the user agent (iOS, Android, Windows, macOS) and adapts accent color and fonts.

Files: RawdExplorer.jsx, rawd.css, rawd-data.json.

    import RawdExplorer from './RawdExplorer';
    export default function App() { return <RawdExplorer />; }

Needs React 17+ and a full-height root (`html, body, #root { height: 100% }`, already in rawd.css). No other dependencies.
