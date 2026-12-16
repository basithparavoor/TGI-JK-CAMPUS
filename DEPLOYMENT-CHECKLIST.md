# Vercel deployment checklist

- [ ] Install Node.js 20 LTS or newer.
- [ ] Run `npm install`.
- [ ] Run `npm run build` and confirm the `dist` folder is created.
- [ ] Create a private GitHub repository and upload the project contents.
- [ ] Import the repository into Vercel.
- [ ] Set framework to Vite, build command to `npm run build`, output directory to `dist`.
- [ ] Deploy and open the production URL on desktop and mobile.
- [ ] Make a small local building edit and refresh to confirm IndexedDB autosave.
- [ ] Download a JSON backup and test Restore.
- [ ] Keep a copy of every backup outside the browser.

No environment variables or database credentials are needed.
