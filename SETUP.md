# Quick Setup Guide

Get cuci & cetak running in under 2 minutes.

## Prerequisites

- Node.js 16+ installed
- npm or yarn package manager

## Installation Steps

### 1. Navigate to the project directory
```bash
cd awengzie-presets
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start development server
```bash
npm run dev
```

The application will automatically open in your browser at `http://localhost:3000`

## Build for Production

```bash
npm run build
```

Production files will be in the `dist/` directory.

## Preview Production Build

```bash
npm run preview
```

## Project Structure

```
awengzie-presets/
├── src/
│   ├── FilterModel.js          ← Model (data processing)
│   ├── useFilterController.js  ← Controller (state & logic)
│   ├── FilterView.jsx          ← View (UI components)
│   ├── FilterView.css          ← Styling
│   ├── App.jsx                 ← Entry component
│   └── main.jsx                ← Vite entry point
├── index.html                  ← HTML template
├── vite.config.js              ← Vite configuration
├── package.json                ← Dependencies
└── README.md                   ← Full documentation
```

## Need to Move Files to src/?

If your Vite setup requires files in a `src/` folder:

```bash
mkdir -p src
mv FilterModel.js useFilterController.js FilterView.jsx FilterView.css App.jsx main.jsx src/
```

Then update `index.html` script path if needed:
```html
<script type="module" src="/src/main.jsx"></script>
```

## Troubleshooting

**Port 3000 already in use?**
Edit `vite.config.js` and change the port:
```javascript
server: {
  port: 3001  // or any available port
}
```

**React not found?**
Make sure you ran `npm install` in the project directory.

**Blank page?**
Check browser console for errors and ensure all files are in the correct location.

## Next Steps

- Upload a photo and test the presets
- Customize colors in `FilterView.css`
- Add your own filter presets in `FilterModel.js`
- Deploy to Vercel, Netlify, or GitHub Pages

Enjoy creating editorial vibes! ✨
