# Admas Grand Hotel: private design preview

## Run on your computer (Node 20 or newer)
    npm install
    PREVIEW_PASSWORD="choose-a-long-password" npm start
Open http://localhost:3000 and sign in as `preview`.
Windows PowerShell: `$env:PREVIEW_PASSWORD="choose-a-long-password"; npm start`

## Host on Render
1. Create a **private** GitHub repository and upload everything in this folder.
2. In Render choose New, then Blueprint, and pick the repository.
3. Enter a long password for PREVIEW_PASSWORD when asked, then deploy.
4. Share the link and password only with people who should see the design.

## What protects the design
- Password on every page, script and photo, with limits on wrong guesses.
- Server code and source files are never served.
- Front-end code is minified and scrambled, with no source maps.
- Other sites cannot embed the page or load its photos. Search engines are asked not to index it.

Anyone who has the password can still screenshot the page or copy files their browser downloaded.
No website can prevent that.

## Before making it public
The page says "Unofficial design concept". Get the hotel's written approval to use its name, logo
and photos before removing that label or the password.
