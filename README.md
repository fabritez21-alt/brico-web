# BRICO web

Sitio de BRICO: objetos y muebles de hierro hechos en Paraguay. Catálogo con pedido por WhatsApp, Lienzo a medida y espacio Profesionales. Astro estático, desplegado en Vercel.

## Comandos
- `npm run dev`: servidor local
- `npm run build`: genera `dist/`
- `npm run check`: corre todos los controles de calidad (necesita build antes)

## Controles de calidad (bloquean el merge si fallan)
| Control | Umbral |
|---|---|
| Lighthouse: rendimiento, accesibilidad, buenas prácticas, SEO | ≥ 95 cada una |
| Core Web Vitals | LCP < 2,5 s · CLS < 0,1 · TBT < 200 ms |
| Accesibilidad (axe, WCAG 2.2 AA) | 0 errores en 360, 768 y 1440 px |
| Responsive | sin scroll horizontal en 360, 768 y 1440 px |
| Botones y links | ≥ 44 px de alto y ancho |
| Texto | ≥ 13 px |
| Consola y recursos | 0 errores, 0 recursos rotos |
| HTML | válido (html-validate) |
| Links internos | 0 rotos |
| SEO | título 10–60, descripción 50–160, un solo h1, lang, canonical, imagen OG, favicon, robots, sitemap |
| Peso | página más pesada + CSS + JS + fuentes < 300 KB |
| Marca | solo colores de `scripts/brand.json` y tipografía Saira |

Las capturas y reportes quedan en `reports/`.

## Marca
Logo, paleta y reglas: ver brand guideline del proyecto. Off-white `#F4F1E8`, Negro hierro `#1B1C19`, Verde musgo `#4B5E3C`, Piedra `#D8D2C2`, Musgo claro `#A7B48E`, Gris carbón `#5E5D56`.

## Datos a completar
- `src/data/site.ts`: número de WhatsApp (`WHATSAPP`) y catálogo real (hoy es de muestra).
