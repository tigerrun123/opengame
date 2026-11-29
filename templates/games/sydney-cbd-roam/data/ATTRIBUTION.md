# Data attribution

Map data © OpenStreetMap contributors.

The files `city.json` and `city-*.json` are derived from OpenStreetMap data downloaded from
https://api.openstreetmap.org/api/0.6/map for the bounding box 151.198, -33.885, 151.218, -33.858, extended on 2026-11-29 with 151.207, -33.861, 151.2195, -33.8535 (Bennelong Point / East Circular Quay)
(Sydney CBD, Australia). They are made available under the Open Database License (ODbL) 1.0:
https://opendatacommons.org/licenses/odbl/1-0/ — see https://www.openstreetmap.org/copyright.

Modifications: features reduced to buildings, roads, parks and water with a small set of tags
(kind, name, height, levels, min height, building type, material, heritage, amenity, roof material, architecture, highway, lanes, oneway, bridge, tunnel, layer, OSM id);
coordinates rounded to 6 decimal places; split into chunks below 1 MiB.
If you publicly use a modified version of this database, you must keep it under the ODbL
and keep the attribution "© OpenStreetMap contributors" visible.


# Facade textures

Building wall and roof skins in `textures/` are CC0 materials from https://ambientcg.com
(Facade018A, Facade006, Bricks084, Bricks097, Concrete046, RoofingTiles011A,
RoofingTiles013A) plus original CC0 composites (daytime glass curtain wall, window punches, shopfront, emissive masks used only at night).
See `TEXTURES.md` for the full file-by-file list. They are not copies of any copyrighted
game asset, and they are not Google Photorealistic 3D Tiles.
