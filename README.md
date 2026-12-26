# Cofka FC (GoodFutball)

Gra piłkarska 3D w przeglądarce: szybki mecz, liga, puchar, skład i taktyka, cofanie czasu oraz mecze 1 na 1 przez kod.

## Pliki

- `index.html`, `css/`, `js/` – gra, bez budowania
- `js/net.js` – mecz 1 na 1: gospodarz liczy mecz, gość wysyła sterowanie
- `js/link.js` – łączenie telefonów: WebRTC, a zapasowo przekaźnik i publiczne serwery MQTT
- `lacze.html` – test łącza (adres `/lacze.html`)
- `api/ws.js` – przekaźnik WebSocket na Vercelu, niczego nie zapisuje

Vercel wdraża każdą zmianę w gałęzi `main`.
