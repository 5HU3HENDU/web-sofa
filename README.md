# web-sofa

## website-city

A 2.5D city of websites. Each building is a site, coloured from its brand, with the logo on one wall. Pan, zoom and tilt. Zoom in for name tags. Tap a building for a card.

- `website-city/data/sites.json`: the data. Categories (districts), and for each, its sites with name, domain, description, colours, building shape and logo path.
- `website-city/js/city.js`: the view. Draws the city from the data.
- `website-city/js/app.js`: page logic (controls, popup card). Loads the JSON and renders.
- `website-city/index.html`, `website-city/style.css`: page shell and styles.

To add a site, add an entry to a category in `sites.json` (up to 6 per district). To add a district, add a category with a free `layout` {col,row}; the map grows to fit the grid. Logos come from Simple Icons (CC0); sites without one get a letter badge (`logo.text`).
