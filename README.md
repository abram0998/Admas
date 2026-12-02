# Admas Grand Hotel: private design preview (Vercel)

## Deploy
1. Put everything in this folder in a **private** GitHub repository.
2. In Vercel choose Add New, then Project, and import the repository. Leave the framework as "Other".
3. Before deploying, open Environment Variables and add:
   - `PREVIEW_PASSWORD`: a long password of your own (at least 8 characters)
   - `PREVIEW_USER`: optional, defaults to `preview`
4. Deploy. Open the link and sign in with the username and password.

Or from this folder with the Vercel CLI:  `npx vercel`  then  `npx vercel --prod`.

## Protection
- The password is checked before any page, script or photo is sent.
- Only the built files in `public/` are published. Scripts are minified and scrambled.
- Other sites cannot embed the page or load its photos, and search engines are told not to index it.
- Unlike the Node version, this has no limit on wrong guesses. Use a long password.
- Anyone with the password can still screenshot the page. No website can stop that.

## Before making it public
Get the hotel's written approval to use its name, logo and photos, then remove the password
and the "Unofficial design concept" label.
