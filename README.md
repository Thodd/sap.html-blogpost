<p align="center">
  <img src="webapp/css/logo.svg" alt="sap.html logo" width="80"/>
</p>

# UI5 + Native HTML — a slide deck in UI5

<img src="html1.png" alt="The deck's title slide: Native HTML Support in OpenUI5" width="400"/>

A small sample that shows how to use **native HTML directly inside UI5 XMLViews** via the new [`sap.html`](https://ui5.sap.com/#/topic/be54950cae1041f59d4aa97a6bade2d8) library.

It's a **presentation slide deck built entirely from native HTML** embedded in an XMLView, styled with custom CSS, and sprinkled with real UI5 controls and UI5 Web Components to show how the integration works.

**TLDR:** The sample *is* the demo. Also checkout [Attila's demo](https://attilaberencsi.github.io/ui5nativehtml/), linked below.


## 🎞️ What this repo shows

The whole deck lives in a single view: [webapp/view/App.view.xml](webapp/view/App.view.xml). Scroll through it (or run the app) and you'll see slide by slide how native HTML and UI5 play together:

- 🧱 **Native layouts** — flexbox and CSS grid built from plain `div`s, no layout controls
- 🎨 **Styling via CSS** — the `class` attribute maps to UI5 style classes, everything styled from [webapp/css/style.css](webapp/css/style.css)
- 🔘 **Mixing in UI5 controls** — drop `sap.m` controls (and a `sap.ui.unified.Calendar`) straight into the HTML tree
- 🧩 **UI5 Web Components inline** — pull a web component from its npm package right into the view
- 🔗 **Data binding** — inline text binding, binding the `children` aggregation to arrays, and a tiny bound to-do app
- 📋 **Reference** — a table of where `sap.html` deviates from the browser and why

> **Note:** The surrounding UI5 app (Component, controller, manifest) is just scaffolding to host the slides. There's nothing special to learn there, the interesting part is the HTML in the view.

## 🚀 Getting started

Everything is self-contained. Install the dependencies and start the dev server:

```bash
npm install
npm run start
```

This opens the deck in your browser. That's it! 🎉

To create a production build instead:

```bash
npm run build
```

## 📚 Learn more

- 📖 [Using Native HTML in XML Views](https://ui5.sap.com/#/topic/be54950cae1041f59d4aa97a6bade2d8) — the official UI5 documentation on `sap.html`
- 📄 [using-native-html-in-xml-views.md](using-native-html-in-xml-views.md) — a local copy of the same content
- 🌐 [ui5nativehtml by Attila Berencsi](https://attilaberencsi.github.io/ui5nativehtml/) — another sample exploring native HTML in UI5
