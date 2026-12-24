# TeenySlider

**42 sliders, carousels and galleries from one HTML attribute. Zero dependencies. The 20 core styles are under 10 KB gzipped.**

Built for [Teeny CMS](https://github.com/teenycms/teeny), static sites and blogs, as a companion to [TeenyKit](https://github.com/teenycms/teenykit).

- **Website and playground:** [teenycms.github.io/teenyslider](https://teenycms.github.io/teenyslider/). Pick a style, flip the options and copy the HTML.
- **Demo page:** [teenycms.github.io/teenyslider/demo](https://teenycms.github.io/teenyslider/demo/). All 42 styles, sorted into tabs.

---

## Why TeenySlider

- **One attribute.** `data-teeny-slider="carousel"` and you are done. Every option is another `data-*` attribute, so there is no JavaScript to write.
- **Native touch.** Swipe styles run on CSS scroll snap, so momentum and rubber banding come from the device. A mouse can drag them too.
- **Accessible.** Keyboard arrows, labelled controls, a pause button for autoplay, `inert` hidden slides, and `prefers-reduced-motion` is respected.
- **Container aware.** Breakpoints follow the slider's own width, not the window.
- **Easy to theme.** Every selector sits in `:where()`, so your theme overrides anything without `!important`.
- **Tiny.** Core (the 20 styles from v1.0) is 9.3 KB gzipped, JS and CSS together. All 42 styles are 17 KB.

## Quick start

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/teenycms/teenyslider@1/dist/teenyslider.min.css">
<script defer src="https://cdn.jsdelivr.net/gh/teenycms/teenyslider@1/dist/teenyslider.min.js"></script>

<div data-teeny-slider="carousel">
  <img src="a.jpg" alt="...">
  <img src="b.jpg" alt="...">
  <figure>
    <img src="c.jpg" alt="...">
    <figcaption>Captions animate in</figcaption>
  </figure>
</div>
```

Or download `dist/teenyslider.min.css` and `dist/teenyslider.min.js` and host them yourself. To load less, see [Core and packs](#core-and-packs). Each child of the element becomes a slide: an image, a figure, a link or any block of HTML.

See all 42 styles on the [demo page](https://teenycms.github.io/teenyslider/demo/), or open `demo/index.html` from a download.

## Core and packs

`teenyslider.min.*` has every style. If you only use a few, load Core and add the packs you need. Keep the CSS files in this order:

```html
<link rel="stylesheet" href="teenyslider.core.min.css">
<link rel="stylesheet" href="teenyslider.shop.min.css">
<script defer src="teenyslider.core.min.js"></script>
<script defer src="teenyslider.shop.min.js"></script>
```

| File | Styles | JS + CSS, gzipped |
| --- | --- | --- |
| `teenyslider.core` | The 20 styles from v1.0, and the engine every pack needs | 9.3 KB |
| `teenyslider.shop` | `product-overlay`, `product-swatch`, `product-card`, `product-hotspot`, `product-thumbs`, `device` | 2.9 KB |
| `teenyslider.text` | `quote`, `typewriter`, `stats`, `headline`, `news`, `timeline` | 3.3 KB |
| `teenyslider.photo` | `pinboard`, `contact-sheet`, `postcard`, `projector`, `magnifier` | 3.4 KB |
| `teenyslider.fun` | `page-flip`, `slot-machine`, `retro-tv`, `scratch-card`, `card-hand` | 3.2 KB |

Don't load a pack next to the full `teenyslider.min.*`: it already has them all.

### Only the styles you pick

The [bundle builder](https://teenycms.github.io/teenyslider/#builder) makes one JS file and one CSS file with just the styles you tick. Carousel alone is 5.6 KB gzipped. The top of both files has a link that brings your picks back, so you can add a style later.

## The 42 styles

| # | `data-teeny-slider` | What it is |
| --- | --- | --- |
| 1 | `slide` | One photo at a time, with captions |
| 2 | `fade` | Cross-fades, good for hero banners |
| 3 | `carousel` | Several slides per view, responsive (`1 560:2 900:3` by default) |
| 4 | `filmstrip` | Mixed-width photos on a film strip |
| 5 | `thumbs` | Main photo with a thumbnail strip below |
| 6 | `thumbs-vertical` | Thumbnails in a column (`data-thumbs="right"` to swap sides) |
| 7 | `autoplay` | Plays by itself with a progress bar and a pause button |
| 8 | `zoom` | Ken Burns push-in and pull-out |
| 9 | `product` | Photo and product details side by side, text animates in |
| 10 | `feature` | Tabs beside a picture, each with a progress line |
| 11 | `coverflow` | 3D album covers, click a side cover to bring it forward |
| 12 | `stack` | A deck of cards you drag away |
| 13 | `compare` | Before and after with a drag handle (first two children) |
| 14 | `ticker` | An endless strip of logos or words |
| 15 | `gallery` | A photo grid that opens a full-screen slider (`data-masonry` for masonry) |
| 16 | `flap` | A split-flap departure board spells each slide's title, letter by letter |
| 17 | `stories` | Social-style stories: tap left or right, segmented bars, hold to pause |
| 18 | `cube` | Slides turn on the faces of a 3D box |
| 19 | `accordion` | Panels that open on hover, click or tap |
| 20 | `polaroid` | Prints scattered on a table, the top one flicks away |
| 21 | `product-overlay` | Product details float on a frosted card over the photo |
| 22 | `product-swatch` | Round colour buttons switch the photo (`data-color` on each slide) |
| 23 | `quote` | Testimonials that fade up one at a time |
| 24 | `typewriter` | Types each word, then the next (`data-loop` repeats it) |
| 25 | `stats` | Number cards that count up when they come into view |
| 26 | `pinboard` | Prints pinned to a cork board, click one to lift it |
| 27 | `contact-sheet` | Numbered film frames, the chosen one circled in red pencil |
| 28 | `device` | Inside a browser window, a phone or a laptop (`data-device`) |
| 29 | `page-flip` | Pages turn over like a book |
| 30 | `slot-machine` | A reel that rolls down, with a Spin button for a random slide |
| 31 | `product-card` | A row of shop cards, with an optional corner badge |
| 32 | `product-hotspot` | Pins on the photo open a short note |
| 33 | `product-thumbs` | Side thumbnails, the photo and a details column |
| 34 | `headline` | Whole words roll into a sentence (`data-loop` repeats them) |
| 35 | `news` | One line of headlines that rolls upwards |
| 36 | `timeline` | Dates on a line, each with its own slide |
| 37 | `postcard` | Photo on the front, a message on the back |
| 38 | `projector` | Photos on a dark wall, with mounted slides below |
| 39 | `magnifier` | A round lens over the photo |
| 40 | `retro-tv` | A wooden TV with static between channels |
| 41 | `scratch-card` | Rub the silver off to see each slide |
| 42 | `card-hand` | A fan of cards to pick from |

### Product slides

The image is the photo, the next element is the info panel:

```html
<div data-teeny-slider="product" data-ratio="1">
  <div>
    <img src="mug.jpg" alt="Ceramic mug">
    <div><h3>Ceramic mug</h3><p>Hand thrown, 350 ml.</p><a href="/shop/mug">Buy</a></div>
  </div>
</div>
```

### Feature slides

Tab text comes from `data-title` and `data-text` (or the first heading in the slide):

```html
<div data-teeny-slider="feature">
  <img data-title="Fast" data-text="Under 10 KB." src="1.jpg" alt="...">
  <img data-title="Themeable" data-text="A few CSS variables." src="2.jpg" alt="...">
</div>
```

### Product overlay and swatch

`product-overlay` uses the same markup as `product`. For `product-swatch`, each slide is one colour of the product:

```html
<div data-teeny-slider="product-swatch">
  <img data-color="#2f3a4a" data-title="Navy" src="navy.jpg" alt="Sneaker in navy">
  <img data-color="#b8442f" data-title="Rust" src="rust.jpg" alt="Sneaker in rust">
</div>
```

### Product hotspot

`data-pin="left top"` places an element on the photo, in percent. `data-title` names the pin for screen readers.

```html
<div data-teeny-slider="product-hotspot">
  <div>
    <img src="room.jpg" alt="Living room">
    <p data-pin="28 35" data-title="Lamp">Reading lamp, RM 159</p>
  </div>
</div>
```

### Product thumbs

One child with `data-info` becomes the details column. The rest are photos.

```html
<div data-teeny-slider="product-thumbs">
  <img src="front.jpg" alt="Backpack, front">
  <img src="side.jpg" alt="Backpack, side">
  <div data-info><h3>Canvas backpack</h3><p>RM 239</p></div>
</div>
```

### Timeline

```html
<div data-teeny-slider="timeline">
  <div data-title="2014"><h3>A stall at the night market</h3></div>
  <div data-title="2017"><h3>The first shop</h3></div>
</div>
```

### Postcard

Each slide holds the photo, then the message for the back.

```html
<div data-teeny-slider="postcard">
  <div><img src="beach.jpg" alt="Beach at sunset"><div><p>Wish you were here!</p></div></div>
</div>
```

### Magnifier

A mouse shows the lens on hover. The Magnify button keeps it on for touch and the keyboard: drag the lens or use the arrow keys, and press Escape to put it away.

### Quote

```html
<div data-teeny-slider="quote" data-label="What readers say">
  <blockquote>
    <p>Set up my site in an afternoon.</p>
    <footer><img src="aisyah.jpg" alt=""><cite>Aisyah Rahman</cite><span>Kek Mama</span></footer>
  </blockquote>
</div>
```

### Typewriter

Put it inside a heading. Screen readers hear every word once, not the typing. It plays once and stops on the last word; `data-loop` repeats it and adds a pause button. `data-autoplay` sets how long each word stays (default 1800 ms).

```html
<h1>We build <span data-teeny-slider="typewriter" data-loop><span>websites.</span><span>shops.</span><span>blogs.</span></span></h1>
```

### Stats

The first element of each slide is the number (or mark it with `data-count`). Text around the number, like `RM`, `+` or `%`, stays as it is.

```html
<div data-teeny-slider="stats">
  <div><strong>12,500+</strong><span>Sites built</span></div>
  <div><strong>99.9%</strong><span>Uptime</span></div>
</div>
```

### Device

`data-device="phone"` or `"laptop"` picks the frame (a browser window if left out). `data-url` fills the browser's address bar.

### Split-flap titles

The board spells `data-title`, or else the slide's caption, heading or image alt text (up to 24 letters).

## Options

| Attribute | What it does |
| --- | --- |
| `data-autoplay` | Turn on autoplay. A number sets the delay in ms (default 5000). `"false"` turns it off. |
| `data-loop` | Wrap from the last slide back to the first. `"false"` turns it off. |
| `data-per-view` | Slides per view, with optional container breakpoints: `"1 560:2 900:3"`. |
| `data-peek` | Show the neighbouring slides at the edges. |
| `data-arrows="false"` | Hide the arrows. |
| `data-dots="false"` | Hide the dots. |
| `data-counter` | Show a "2 / 8" counter. |
| `data-progress` | Show the progress bar while autoplay runs (`"false"` hides it). |
| `data-ratio` | Image shape, for example `"4/3"` or `"1"`. |
| `data-gap` | Space between slides, in px or any CSS length. |
| `data-label` | The name screen readers hear for the slider. |
| `data-thumbs="right"` | Vertical thumbnails on the right. |
| `data-speed` | Ticker speed in pixels per second (default 60). |
| `data-reverse` | Run the ticker the other way. |
| `data-masonry` | Masonry layout for `gallery`. |
| `data-thumb` | On a slide: a smaller image to use as its thumbnail. |
| `data-device` | `device` frame: `"phone"` or `"laptop"`. |
| `data-url` | Address bar text for the `device` browser frame. |
| `data-badge` | On a `product-card` slide: a corner label such as "Sale". |
| `data-tag` | The label in front of `news`. |
| `data-cover` | The words on the `scratch-card` silver. |
| `data-zoom` | `magnifier` strength (default 2.5). |
| `data-large` | On a `magnifier` slide: a bigger photo for the lens. |
| `data-color` | On a `product-swatch` slide: the colour of its button. |

Autoplay pauses on hover, on keyboard focus, when the slider is off screen, and when the pause button is pressed. With reduced motion turned on, autoplay and drifting effects are off.

## JavaScript API

Sliders start on their own. The API is there if you need it:

```js
const s = teenyslider.get(document.querySelector('#hero'));
s.next();
s.prev();
s.go(2);
s.index; // current position

document.querySelector('#hero').addEventListener('teenyslider:change', e => {
  console.log(e.detail.index, e.detail.slide);
});

teenyslider.init(container); // set up sliders added to the page later
```

## Theming

```css
.ts {
  --ts-accent: #ff5b2e;  /* active dot, progress, focus ring */
  --ts-radius: 14px;     /* slide corners */
  --ts-gap: 16px;        /* space between slides */
  --ts-ratio: 16 / 9;    /* image shape */
  --ts-speed: 0.6s;      /* transition speed */
  --ts-ui: #fff;         /* arrow button background */
  --ts-ui-fg: #111;      /* arrow button icon */
  --ts-h: 300px;         /* filmstrip photo, ticker logo and accordion height */
  --ts-cell: 200px;      /* gallery cell width */
}
```

Set them on `.ts` for every slider, or on one slider only.

## Using it in Teeny CMS

Copy the two files from `dist/` into your theme's `assets/` folder and add them to the theme layout:

```html
<link rel="stylesheet" href="assets/teenyslider.min.css">
<script defer src="assets/teenyslider.min.js"></script>
```

Any page can then use every slider style in its HTML.

## Browser support

Current Chrome, Edge, Firefox and Safari. It uses CSS scroll snap, container queries, `:has()`, `inert` and `<dialog>`.

## Building

`src/` holds the readable source: `core.js` and `core.css` (both engines, arrows, dots, thumbnails and autoplay), one small module per style in `src/styles/`, and `boot.js`. `build.sh` joins them into one file per bundle and minifies it (needs Node):

```sh
sh build.sh
```

The style modules are not standalone scripts: they share the core's scope, so always use a built bundle. The style lists at the top of `build.sh` decide which pack each one goes in. The build also writes `builder/pieces.json`, which the website's bundle builder reads.

## License

Apache-2.0
