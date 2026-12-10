# My portfolio

Made with [Folio3D](https://folio3d-three.vercel.app), a free builder for 3D portfolio websites.

This site has no content of its own. `build.mjs` reads the environment variable `FOLIO3D_PORTFOLIO`, which holds the
portfolio code from the builder, and writes the finished page to `dist/index.html`. Vercel runs it on every deploy.

## Change the portfolio

1. Open [Folio3D](https://folio3d-three.vercel.app) in the same browser you used before (your work is saved there),
   change what you want, and press **Deploy on Vercel**. The new code is copied.
2. In Vercel, open this project, then **Settings**, **Environment Variables**, and replace the value of `FOLIO3D_PORTFOLIO`.
3. Open **Deployments** and press **Redeploy** on the latest one.

A whole share link works as the value too, short (`https://folio3d-three.vercel.app/s/...`) or long (`.../p.html#...`).

## Your own domain

In Vercel open **Settings**, **Domains**, and add it there.

## Files

```
build.mjs      turns the code into dist/index.html
runtime/       a copy of the Folio3D runtime, used only if the latest one cannot be downloaded during a build
vercel.json    tells Vercel to run build.mjs and serve dist/
```
