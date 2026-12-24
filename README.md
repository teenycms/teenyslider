# TeenySlider

**82 sliders, carousels and galleries from one HTML attribute. Zero dependencies. The 20 core styles are under 10 KB gzipped.**

Built for [Teeny CMS](https://github.com/teenycms/teeny), static sites and blogs, as a companion to [TeenyKit](https://github.com/teenycms/teenykit).

- **Website and playground:** [teenycms.github.io/teenyslider](https://teenycms.github.io/teenyslider/). Pick a style, flip the options and copy the HTML.
- **Demo page:** [teenycms.github.io/teenyslider/demo](https://teenycms.github.io/teenyslider/demo/). All 82 styles, sorted into tabs.

---

## Why TeenySlider

- **One attribute.** `data-teeny-slider="carousel"` and you are done. Every option is another `data-*` attribute, so there is no JavaScript to write.
- **Native touch.** Swipe styles run on CSS scroll snap, so momentum and rubber banding come from the device. A mouse can drag them too.
- **Accessible.** Keyboard arrows, labelled controls, a pause button for autoplay, `inert` hidden slides, and `prefers-reduced-motion` is respected.
- **Container aware.** Breakpoints follow the slider's own width, not the window.
- **Easy to theme.** Every selector sits in `:where()`, so your theme overrides anything without `!important`.
- **Tiny.** Core (the 20 styles from v1.0) is 9.9 KB gzipped, JS and CSS together. All 82 styles are 31 KB.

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

See all 82 styles on the [demo page](https://teenycms.github.io/teenyslider/demo/), or open `demo/index.html` from a download.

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
| `teenyslider.core` | The 20 styles from v1.0, and the engine every pack needs | 9.9 KB |
| `teenyslider.shop` | `product-overlay`, `product-swatch`, `product-card`, `product-hotspot`, `product-thumbs`, `device`, `menu`, `countdown`, `coupon`, `gift-box`, `comparison`, `stores` | 5.7 KB |
| `teenyslider.text` | `quote`, `typewriter`, `stats`, `headline`, `news`, `timeline`, `pricing`, `steps`, `faq`, `picker`, `chat`, `team`, `schedule`, `hover-list` | 6.6 KB |
| `teenyslider.photo` | `pinboard`, `contact-sheet`, `postcard`, `projector`, `magnifier`, `scrapbook`, `museum-wall`, `compare-vertical`, `vertical`, `rows`, `video`, `parallax`, `drift`, `honeycomb`, `split-screen`, `bento`, `photo-album`, `iris`, `clock` | 8.2 KB |
| `teenyslider.fun` | `page-flip`, `slot-machine`, `retro-tv`, `scratch-card`, `card-hand`, `bookshelf`, `ring`, `curtain`, `blinds`, `swipe-cards`, `panorama`, `dissolve`, `particles`, `prize-wheel`, `boarding-pass`, `instant-camera`, `memory` | 9.0 KB |

Don't load a pack next to the full `teenyslider.min.*`: it already has them all.

### Only the styles you pick

The [bundle builder](https://teenycms.github.io/teenyslider/#builder) makes one JS file and one CSS file with just the styles you tick. Carousel alone is 6.1 KB gzipped. The top of both files has a link that brings your picks back, so you can add a style later.

## The 82 styles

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
| 43 | `pricing` | Plan cards, with one that stands out (`data-featured`) |
| 44 | `steps` | Numbered steps with Back and Next |
| 45 | `faq` | Question cards that open to show the answer |
| 46 | `scrapbook` | One to three taped photos and a note on paper pages |
| 47 | `museum-wall` | Framed pictures, with a light on the one you look at |
| 48 | `compare-vertical` | Before and after, with a line that moves up and down |
| 49 | `bookshelf` | Book spines, the chosen one shows its cover |
| 50 | `ring` | Photos in a circle that turns |
| 51 | `curtain` | The slide changes behind a velvet curtain |
| 52 | `blinds` | The next slide opens in strips |
| 53 | `vertical` | Slides that move up and down |
| 54 | `rows` | A carousel two or more rows high (`data-rows`) |
| 55 | `video` | One video per slide, stopped when you leave it |
| 56 | `parallax` | A photo and layers that move at their own speed |
| 57 | `drift` | Photos that float slowly past |
| 58 | `picker` | A wheel to choose from, for times, dates or sizes |
| 59 | `swipe-cards` | A deck you sort into yes and no |
| 60 | `panorama` | A curved wall of photos |
| 61 | `dissolve` | The next slide grows out of a pattern of dots |
| 62 | `particles` | The photo you leave breaks into small squares |
| 63 | `menu` | Restaurant menu pages with prices lined up |
| 64 | `countdown` | Offer cards with a clock that runs to a real date |
| 65 | `coupon` | Tickets with a tear-off stub and a copy button |
| 66 | `gift-box` | Wrapped slides with a lid that lifts off |
| 67 | `chat` | A conversation that arrives message by message |
| 68 | `team` | People cards with a bio on the back |
| 69 | `schedule` | Days, times and talks |
| 70 | `honeycomb` | Six-sided photo tiles, the one you pick grows |
| 71 | `prize-wheel` | A wheel to spin that picks a slide |
| 72 | `boarding-pass` | Travel cards whose stub tears off |
| 73 | `split-screen` | Photo and text that slide in opposite directions |
| 74 | `bento` | A big tile with small ones around it |
| 75 | `hover-list` | Big names that bring up their photo |
| 76 | `comparison` | A product table with row names that stay in view |
| 77 | `stores` | Branch cards with address, hours and directions |
| 78 | `photo-album` | An open book with a photo on each page |
| 79 | `instant-camera` | Photos that slide out of a camera and develop |
| 80 | `iris` | The next slide opens from a circle |
| 81 | `clock` | The next slide sweeps round like a clock hand |
| 82 | `memory` | A game of finding pairs, made from your slides |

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

### Swipe cards

Each answer sends an event, so you decide what happens with it:

```js
deck.addEventListener('teenyslider:choice', e => {
  console.log(e.detail.index, e.detail.choice); // 0 'yes'
});
```

### Picker

```html
<div data-teeny-slider="picker" data-label="Size" data-value="M" data-name="size">
  <span>S</span><span>M</span><span>L</span>
</div>
```

### Comparison

Give every product the same rows in the same order. The row names come from the first one.

```html
<div data-teeny-slider="comparison">
  <div><h3>City</h3><dl><dt>Weight</dt><dd>16 kg</dd><dt>Battery</dt><dd>60 km</dd></dl></div>
  <div><h3>Tour</h3><dl><dt>Weight</dt><dd>21 kg</dd><dt>Battery</dt><dd>120 km</dd></dl></div>
</div>
```

### Button and label text

Some styles come with words of their own. Set these on the slider to change them:

| Style | Attributes |
| --- | --- |
| `countdown` | `data-units="days,hours,minutes,seconds"`, `data-ended` |
| `coupon` | `data-show`, `data-copy`, `data-copied` |
| `gift-box` | `data-open` |
| `team` | `data-more`, `data-close` |
| `prize-wheel` | `data-spin` |
| `stores` | `data-directions` |
| `memory` | `data-card`, `data-moves`, `data-done`, `data-again` |

The code of a `coupon` is in the page's HTML, so anyone can find it. The `prize-wheel` picks in the visitor's browser: check real prizes on your server.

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
| `data-wheel` | The mouse wheel changes slides. At both ends the page scrolls on. |
| `data-free` | Sliding styles scroll freely, without snapping to a slide. |
| `data-auto-height` | The slider grows and shrinks to fit its slide. |
| `data-rows` | How many rows `rows` has (default 2). |
| `data-depth` | On an element in a `parallax` slide: how fast it moves (1 is normal, 2 is faster, 0.5 lags behind). |
| `data-play` | `video` starts the slide you are on by itself, without sound. |
| `data-value`, `data-name` | The first choice of a `picker`, and the form field that sends it. |
| `data-yes`, `data-no`, `data-done`, `data-again` | The words on `swipe-cards`. |
| `data-address` | On a `stores` slide: shows the address and adds a link to directions. Nothing from a map service loads on your page. |
| `data-ends` | On a `countdown` slide: when the offer ends, like `"2027-01-31T23:59"` (the visitor's own time) or `"2027-01-31T23:59+08:00"` (a fixed time zone). |
| `data-code` | On a `coupon` slide: the code behind the stub. |
| `data-me`, `data-name` | On a `chat` message: puts it on your side, or shows who wrote it. |
| `data-bio` | Inside a `team` slide: the element for the back of the card. |
| `data-from`, `data-to` | On a `boarding-pass` slide: the route. |
| `data-featured` | On a `pricing` slide: the plan that stands out. A value such as "Most popular" becomes its label. |
| `data-back`, `data-next` | The button text for `steps`. |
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

## Testing

```sh
node tests/run.mjs
```

This opens a real Chrome in the background and tries every style: starting, keyboard, phone width, right to left, reduced motion, bad input, broken photos and lots of clicks. It takes about a minute and a half and needs Node 22 and Chrome, but no packages. Add part of a name to run only those tests, like `node tests/run.mjs picker`. If Chrome is somewhere unusual, set `CHROME` to its path. Run `sh build.sh` first, because the tests use the files in `dist/`.

## License

Apache-2.0
