# Factory Power Hub — Three Page GitHub Edition

Developed by **Sampath Sena** · Engineering (Maintenance) Department

## Three pages
1. **Diagram** — animated factory single-line distribution diagram, power flow, live status, recent updates.
2. **My Department** — select a department and see its live power condition and supply path.
3. **Report / Admin** — all users can report an issue and call/WhatsApp Rashik or Kamal. After admin login, the same page also shows the editing controls.

## Admin password-only login
The login screen asks for a password only. The administrator passcode entered in the app is **15997**. For Firebase compatibility, create the fixed admin account with the backend password **159970**; the app appends the final zero after the admin enters `15997`.
For actual security, the app signs in to Firebase using a fixed internal admin email:
`factory-power-admin@factorypowerhub.com`
Create this exact email in Firebase Authentication with password `159970` (the app appends a trailing zero internally after the viewer enters `15997`). Do not create this account for ordinary viewers.

The password is not embedded in the public HTML. Firebase Authentication verifies it, and Firestore rules restrict writes to the administrator UID. The admin UID is not a password and must be copied from Firebase Authentication → Users.

## Setup for persistent shared data (required)
Without Firebase setup, the page cannot securely sync edits between devices or preserve shared data after refresh.

1. Create a Firebase project at https://console.firebase.google.com/
2. Add a Web App. Copy its config into `FIREBASE_CONFIG` in `Factory_Power_Hub_Three_Page.html`:
   - `PASTE_FIREBASE_API_KEY`
   - `PASTE_PROJECT_ID`
   - `PASTE_FIREBASE_APP_ID`
3. In Firebase Authentication → Sign-in method, enable **Email/Password**.
4. In Authentication → Users, add `factory-power-admin@factorypowerhub.com` with password `159970` (six digits). The website automatically adds the final `0` when you enter `15997` on its login screen.
5. Copy that user's UID. Replace `REPLACE_WITH_ADMIN_FIREBASE_AUTH_UID` in both the HTML (`ADMIN_UID`) and `firestore.rules`.
6. Create Firestore Database.
7. Publish the complete contents of `firestore.rules` in Firestore → Rules.
8. Upload the HTML and `firestore.rules` to your GitHub repository. Enable GitHub Pages (Settings → Pages → Deploy from branch → main → /(root)).

All viewers can read the shared status and submit WhatsApp reports. Only the configured admin UID can edit the power source, announcements and block statuses. Firestore live listeners update viewers and persist changes across page refreshes/devices.

## Contact options
- Rashik: 0715363474 (call / WhatsApp)
- Kamal: 0773423050 (call / WhatsApp)

## Security note
The public app config is not a password. Never publish a service-account key, private key or admin password. Do not weaken Firestore rules to allow public writes. The rules are the real access control; hiding admin buttons is only a user-interface feature.
