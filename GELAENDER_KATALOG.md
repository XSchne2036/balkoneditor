# Geländer und Dekore ohne Programmierung ergänzen

Der Konfigurator lädt nach dem Start zusätzliche Geländer aus `public/config/gelaender.json`. Auf dem Webserver kann diese Datei zusammen mit den Bildern per FTP ausgetauscht werden. Die integrierten Geländer bleiben als Fallback erhalten.

## Ablauf per FTP

1. Vorschaubild und optional Dekor- bzw. Alpha-Textur hochladen, zum Beispiel nach `/uploads/kunde/`.
2. Einen Eintrag nach dem Muster in `public/config/gelaender.example.json` in `gelaender.json` ergänzen.
3. Seite neu laden. Die Datei wird ohne Browser-Cache abgefragt.

- `textureUrl` legt eine sichtbare Oberfläche fest, zum Beispiel Holzoptik.
- `alphaMapUrl` erzeugt Aussparungen: Weiß bleibt stehen, Schwarz wird durchsichtig. Ein PNG mit Transparenz ist nicht erforderlich.
- `img` ist das Vorschaubild in der Auswahl.
- `repeat` kachelt die Textur und ist optional.
- Eine bereits vorhandene `id` ersetzt den integrierten Eintrag gleicher ID.

## Hersteller-API

Alternativ oder zusätzlich kann `VITE_GELAENDER_API_URL` auf einen HTTPS-Endpunkt zeigen. Er muss dasselbe JSON-Format mit CORS-Freigabe liefern. Einträge der API überschreiben gleichnamige Einträge aus der lokalen JSON-Datei.

Für Alublech werden dieselben Preisregeln wie für die übrigen Alublech-Geländer verwendet. Individuelle Preislogik ist nicht Teil des externen Dekorformats.

## Zweisprachige Geländernamen

`name` enthält den deutschen Namen; das optionale Feld `nameEn` den englischen Namen. Beide werden in Auswahl, Übersicht und E-Mail-Anfrage verwendet. Ohne `nameEn` bleibt bei eigenen Kundeneinträgen der ursprüngliche Name erhalten.

```json
{ "id": "kunde-001", "name": "Aluminium Holzdekor", "nameEn": "Wood-effect aluminium", "art": "alublech", "img": "/uploads/kunde/vorschau.png" }
```
