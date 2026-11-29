# Facade textures

All maps are 1024×1024 WebP, CC0 or original composites of CC0 sources. Total size is well under 6 MB; each file is under the OpenGame 1 MiB limit.

| File | Role | Source | Licence |
|---|---|---|---|
| `facade-glass.webp` | Tall curtain-wall offices (daytime sky-blue/teal glass, light silver mullions) | Original tileable drawing (not a copy of any game asset) | CC0 |
| `facade-glass-emissive.webp` | Lit-window mask used only with `?night=1` | Original, aligned to the same grid | CC0 |
| `facade-office.webp` | Mid-rise light stone/concrete + windows | [ambientCG Facade018A](https://ambientcg.com/a/Facade018A) Colour, brightened | CC0 1.0 (derivative) |
| `facade-office-emissive.webp` | Lit-window mask | Derived from the Colour map (dark panes) | CC0 1.0 (derivative) |
| `facade-modern.webp` | White-mullion mid-rise | [ambientCG Facade006](https://ambientcg.com/a/Facade006) Colour, brightened | CC0 1.0 (derivative) |
| `facade-modern-emissive.webp` | Lit-window mask | Derived from the Colour map | CC0 1.0 (derivative) |
| `facade-sandstone.webp` | Warm honey Sydney yellow-block + heritage windows | [ambientCG Bricks084](https://ambientcg.com/a/Bricks084) Colour, graded toward honey and window grid composited | CC0 1.0 (derivative) |
| `facade-sandstone-emissive.webp` | Lit-window mask | Original composite | CC0 |
| `facade-brick.webp` | Red brick terraces + windows | [ambientCG Bricks097](https://ambientcg.com/a/Bricks097) Colour, window grid composited | CC0 1.0 (derivative) |
| `facade-brick-emissive.webp` | Lit-window mask | Original composite | CC0 |
| `facade-concrete.webp` | Sheds, garages, utility | [ambientCG Concrete046](https://ambientcg.com/a/Concrete046) Colour | CC0 1.0 |
| `facade-shop.webp` | Ground-floor shopfront band | Original tileable drawing (not a copy of any game asset) | CC0 |
| `roof-tiles.webp` | Low / heritage roofs | [ambientCG RoofingTiles011A](https://ambientcg.com/a/RoofingTiles011A) Colour | CC0 1.0 |
| `roof-concrete.webp` | Tower / modern roofs | [ambientCG RoofingTiles013A](https://ambientcg.com/a/RoofingTiles013A) Colour | CC0 1.0 |

ambientCG materials are published under [CC0 1.0](https://docs.ambientcg.com/license). Attribution is not required; it is recorded here for provenance.

Rebuild with `python3 scripts/generate-textures.py` (expects the 1K-JPG zips in `/tmp/acg-tex`).

Window UV scale is one floor ≈ 3.2 m. Styles are assigned from OSM `building=*`, `building:material`, height / levels, `heritage`, `amenity`, `building:architecture` and a short list of Sydney landmark names (Town Hall, QVB, cathedrals, etc.).
