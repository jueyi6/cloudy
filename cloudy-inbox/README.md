# cloudy-inbox

Puts a post sent from the Cloudy app into the prompt box of the Claude Code session you picked there. Nothing is sent until you press Enter.

Each open session writes its name to this mod's own store. One of them reads the app's `link` data (every 2 seconds while Cloudy is on screen, else every 10) and hands a post to the session it names. No model calls are made.

`~/.claude/cloudy.json` names your own Cloudy: `{ "artifact": "<its slug>" }`. Without it the mod does nothing.

`/cloudy-help` (or **Cloudy에 도움 요청** in the desktop app's right-click menu) asks Claude to write up the problem, or the help given; `/cloudy-post` asks for a post about something made or learned. The write-up goes to the app's `link` data as an unsent draft, with keys, passwords, e-mail addresses and user names hidden where they are recognised. Nobody else sees it until you read it in Cloudy and send it.
