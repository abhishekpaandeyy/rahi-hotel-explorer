# Rahi — Hotel Explorer and Booking Demo

[Open Rahi on GitHub Pages](https://abhishekpaandeyy.github.io/rahi-hotel-explorer/)

Adapted from https://github.com/abhishekpaandeyy/rahi-hotel-explorer/blob/main/main.html

From the app directory, run npm ci and npm run dev with Node 22.12+ or Node 24. For static hosting, run npm run build -- --base=./ and serve dist/.

The original React interface uses the Hotel Search API. This version uses Axios and switches to labeled fictional sample stays if the endpoint is unavailable. Select a stay, choose dates and guests, and confirm to see the sample total for one room. No payment, persistence or hotel reservation occurs.

To refresh the GitHub Pages site, run npm run build and then python pack.py inside app. Commit the regenerated root index.html with the source changes.
