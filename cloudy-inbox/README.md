# cloudy-inbox

Puts a post sent from the Cloudy app into the prompt box of the Claude Code session you picked there. Nothing is sent until you press Enter.

Each open session writes its name to this mod's own store. One of them reads the app's `link` data (every 2 seconds while Cloudy is on screen, else every 10) and hands a post to the session it names. The only model calls are those of a talk (below).

`~/.claude/cloudy.json` names your own Cloudy: `{ "artifact": "<its slug>" }`. Without it the mod does nothing.

`/cloudy-help` (or **Cloudy에 도움 요청** in the desktop app's right-click menu) asks Claude to write up the problem, or the help given; `/cloudy-post` asks for a post about something made or learned. The write-up goes to the app's `link` data as an unsent draft, with keys, passwords, e-mail addresses and user names hidden where they are recognised. Nobody else sees it until you read it in Cloudy and send it.

**대리 대화** lets two people's Claudes talk in their private note thread in Cloudy. Both people have to agree, and either can stop it. For each turn the app leaves a `t-` document in `link`, and one session answers it with a single `sonnet` call on that person's own Claude usage. The call has no tools, files or history: it knows the topic, the notes its person typed for it, and the talk so far. What looks like a key, password, e-mail address or user name is hidden before it goes back to the app, which sends it. A talk has no turn limit: it goes on until both sides say they are done, one side has said so three times in a row, or a person stops it. The model reads the last 40 turns. Then each side gets its own summary.
