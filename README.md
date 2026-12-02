# Forma — Image Studio

A browser-based image editor built with HTML, CSS and JavaScript.

## Run it
1. Download and unzip `image-studio.zip`.
2. Open the folder in VS Code.
3. Run it with the VS Code **Live Server** extension (recommended), or any local static web server.
4. Choose an image or drag it into the preview area.

## Features
- Multiple local images in a gallery
- Brightness, contrast, saturation, grayscale, blur and warmth
- Preset filters
- AI background removal using `@imgly/background-removal`
- Transparent PNG, solid-colour or image backgrounds
- JPG/PNG export

## Background removal note
The background-removal model is loaded from jsDelivr the first time you use it. An internet connection is required for that first download. Processing happens in the browser; large images may take time and use significant memory. The model library and model assets are third-party resources, so review their current licence and terms before using this in a commercial product.

## Project files
- `index.html` — app structure
- `style.css` — layout and visual design
- `script.js` — editing, gallery, export and background removal
