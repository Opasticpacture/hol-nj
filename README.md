# House of Latria NJ (HOL NJ) — chapter website

A static website (HTML, CSS and a little JavaScript, no server or database) hosted free on GitHub Pages.

## How the site is put together

```
index.html      Home page
about.html      About the chapter
events.html     Full events list
join.html       Get involved + FAQ
404.html        Shown by GitHub Pages for any broken link
css/styles.css  All styling for every page (colors are variables at the top)
js/site.js      Events list, Google Form link, mobile menu
images/         House illustration and the browser-tab icon
```

Every page repeats the same header and footer. That's the trade-off of a plain static site: no build step, but a nav change means editing all five HTML files.

## Common edits

| I want to…                 | Edit this                                   |
|----------------------------|---------------------------------------------|
| Add or change an event     | the `EVENTS` list at the top of `js/site.js` |
| Change the sign-up form    | `FORM_URL` in `js/site.js`                   |
| Change colors              | the variables at the top of `css/styles.css` |
| Change page text           | the matching `.html` file                    |

Events with dates in the past hide themselves automatically.

## Publishing a change

```bash
git add .                         # stage every changed file
git commit -m "Update events"     # save a snapshot with a message
git push                          # send it to GitHub
```

GitHub Pages rebuilds the live site within about a minute of each push.

## Previewing on your own computer

Open `index.html` in a browser, or run a tiny local server from this folder:

```bash
python -m http.server 8000        # then visit http://localhost:8000
```
