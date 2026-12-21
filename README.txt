STEADY: calorie and walk tracker (installable web app)

WHAT'S IN THIS FOLDER
  index.html, style.css, core.js, app.js, videos.js   the app
  sw.js, manifest.webmanifest, *.png, fonts/          offline support, icon, fonts

The app has to be put on a web address that starts with https:// so your phone can
install it and use GPS. Any free static host works. Easiest options:

OPTION 1: Netlify Drop (about 2 minutes, needs a computer)
  1. Go to app.netlify.com/drop and sign up for a free account.
  2. Drag this whole folder onto the page.
  3. Open the address it gives you on your phone.

OPTION 2: GitHub Pages
  1. Create a free GitHub account and a new public repository.
  2. Upload every file and the fonts folder to it.
  3. Repository Settings > Pages > deploy from the main branch.
  4. Open the https://yourname.github.io/yourrepo/ address on your phone.

INSTALL ON IPHONE (Chrome or Safari, iOS 16.4 or newer)
  Chrome:  open the address, tap the Share icon, choose "Add to Home Screen".
  Safari:  open the address, tap Share, choose "Add to Home Screen".
  Open the app from the new icon. Allow location when you start your first walk.
  Use ONE of them for good: Chrome and Safari keep separate data on iPhone.

YOUR DATA
  Everything stays on your phone. Settings > "Save a backup" exports a file.
  Do this every so often. Clearing website data or deleting the app erases the data.

UPDATING THE APP LATER (GitHub)
  1. Unzip the new steady-app.zip.
  2. Open your steady repository on github.com, click Add file > Upload files.
  3. Drag in all the files and the fonts folder (same names replace the old ones).
  4. Click Commit changes. Wait 1 to 2 minutes, then close and reopen the app on your phone.

AUTOMATIC NEW VIDEOS (optional)
  scripts/update-videos.mjs checks your channels every Monday and adds new YouTube Shorts to videos.js.
  To turn it on, create the file .github/workflows/update-videos.yml in your repository and paste in
  the contents of scripts/update-videos-workflow.yml (steps are in the chat).
  Edit scripts/channels.json to change channels or filter words, and scripts/blocklist.txt to ban a video.

----------------------------------------------------------------
HOME-SCREEN WIDGET (optional, iPhone, uses the free Scriptable app)
----------------------------------------------------------------
Steady > Settings > Home-screen widget. Paste a GitHub token that only has the
"gist" permission. Steady then keeps a tiny summary (today's calories, checklist
count, streak) in a private gist in your GitHub account. The Scriptable script
(Steady-widget.js, sent separately) reads it and draws the widget.
Food names, walks and weights are never sent. Turn it off any time in Settings;
delete the token at github.com > Settings > Developer settings.
