# Lähiapteekki · Web

A Finnish pharmacy finder in plain HTML, CSS and JavaScript. No build step or API key. Leaflet 1.9.4 is bundled under the BSD licence (see Leaflet-LICENSE).

## Run

From this directory run `python3 -m http.server 8000` and open http://localhost:8000. Alternatively publish this folder at the root of GitHub Pages over HTTPS. Browser location access requires HTTPS or localhost and user consent.

The first view is a labelled Helsinki example. **Käytä sijaintiani** obtains one position. Type a place name or click the map to set the origin manually. The eight closest entries are ranked by spherical distance with Leaflet. Choose a number or a list row to change the destination.

## Check

- Helsinki centre should show Yliopiston apteekki at about 226 m.
- Simulate Tampere (61.49911, 23.78712) in browser developer tools and grant permission. Check the origin in the directions URL.
- Deny permission and choose Oulu manually. Check that the selected destination and marker agree on a narrow phone and desktop.
- No coordinates go to an application backend. Map tiles reveal the displayed region to OpenStreetMap. Only opening directions sends the origin and destination to Google Maps. Local files support distance calculations without network access, but map tiles and routing require a connection.

Review https://operations.osmfoundation.org/policies/tiles/ before deploying at scale. Switch tile providers for high traffic.

## Data and limits

- Pharmacy database © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), via [Geofabrik Finland](https://download.geofabrik.de/europe/finland.html), 2026-12-17. This derived pharmacy database is distributed under ODbL 1.0. Filtered pharmacy POIs, used bounding-box centres for areas and merged nearby likely duplicates. 786 entries.
- Place index © [GeoNames](https://download.geonames.org/export/dump/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 930 populated places and administrative centres in Finland, selected by population or administrative status and ordered by population.
- The two arrays contain pharmacies and places respectively. Each record contains name, latitude and longitude in decimal degrees.
- This is a snapshot, not an official directory. It can include closed or missing locations, service points and approximate coordinates. Distances are straight-line estimates, not travel times. The fourth field of pharmacy records contains regular Monday–Sunday hours from OSM opening_hours (613 of 786 records), or an empty array. Holiday exceptions, seasonal schedules and live status are not provided. The day follows Europe/Helsinki. Check directly before travelling.

**Auki nyt** filters the entire directory before ranking. It checks regular weekly intervals in Helsinki time, including split shifts and overnight hours. Closing times are exclusive. Unknown schedules are omitted. Results are estimates, especially on holidays.

Run `node opening.test.cjs` to check boundaries, split shifts, overnight coverage and Helsinki daylight saving offsets.
