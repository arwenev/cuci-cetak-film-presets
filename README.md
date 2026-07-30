# cuci & cetak

film presets for photos

## features

- client-side processing only
- three presets: editorial b&w, espresso sepia, olive matte
- instant css preview
- high-res export

## install

```bash
npm install
npm run dev
```

## usage

1. upload image
2. select preset
3. export

## stack

- react 18
- vite 5
- html5 canvas

## security

- 50mb file size limit
- allowed types: jpeg, png, heic, heif, webp
- max dimensions: 8000px per side
- max resolution: 20 megapixels
- no network requests
- no data storage
