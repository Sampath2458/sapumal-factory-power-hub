SAPUMAL FACTORY POWER HUB – STATIC EDITION

CONTENTS
- index.html: complete static website (diagram, department view, report/admin tab)

WHAT CHANGED
- Removed Firebase calls and Netlify Function/API calls.
- Removed the need for Netlify environment variables.
- Admin password is checked in the page's JavaScript.
- Power status, supply source, announcements and activity history are saved in this browser's localStorage.
- No server, database, Netlify Functions, or paid Netlify features are required for the static app itself.

ADMIN PASSWORD
Current password: 15997
To change it, edit index.html and find:
const ADMIN_PASSWORD = '15997';
Replace 15997 with your new password, then save and commit the file.

IMPORTANT LIMITATIONS
1. This is basic UI access control only. The password is visible to anyone who views or downloads the page source. Do not use it to protect sensitive information or critical controls.
2. Data is stored only in the browser/device that made the changes. It does NOT sync to other phones, computers, or browsers.
3. Clearing browser site data can erase locally stored power settings and updates. Export/back up the data before clearing browser data.
4. Fault reports are sent through the existing phone/WhatsApp contact links; they are not stored in a central database.

GITHUB + NETLIFY
1. Extract this ZIP.
2. Upload index.html and this README to the root of your GitHub repository (replace the old index.html).
3. Commit the changes to the branch connected to Netlify.
4. Netlify will need to run a new production deploy to update the live website. Your Netlify dashboard currently says 300/300 credits used and production deploys are paused. You can prepare/commit the GitHub code now, but the live site will not change until Netlify allows another deploy (after credits resume or if the plan is upgraded).

NETLIFY CLEANUP
The static website does not use ADMIN_PASSWORD or ADMIN_SESSION_SECRET environment variables. Once you confirm this static edition is the one you want, you may delete those unused keys from Netlify. Do not expect deleting keys to publish code; a new deploy is still required.

This ZIP intentionally contains no netlify/functions folder, no netlify.toml, and no package.json.
