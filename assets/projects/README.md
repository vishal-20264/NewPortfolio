# Project media

Put each project's images and videos in a folder named after the project (e.g. `Biophilic Plants`, `XR SandModel`).
In `projects.js`, write a space in a folder name as `%20`: `assets/projects/Biophilic%20Plants/web/setup-1.jpg`.
For example:

```
assets/projects/
  haptiles/
    cover.jpg        ← card image (optional)
    loop.mp4         ← short muted clip that plays when you hover the card (optional)
    prototype-1.jpg
    user-study.mp4
  curtain-ui/
    ...
```

Then list them in `projects.js`:

```js
{
  id: 'haptiles',
  ...
  cover: 'assets/projects/haptiles/cover.jpg',
  coverVideo: 'assets/projects/haptiles/loop.mp4',
  media: [
    'assets/projects/haptiles/prototype-1.jpg',
    { type: 'image', src: 'assets/projects/haptiles/prototype-2.jpg', caption: 'Second iteration' },
    { type: 'video', src: 'assets/projects/haptiles/user-study.mp4', poster: 'assets/projects/haptiles/poster.jpg' },
    'https://www.youtube.com/watch?v=VIDEO_ID'
  ],
  links: { github: 'https://github.com/...', demo: 'https://...' }
}
```

## Tips

- **Images:** JPG or WebP, around 1600 px wide, under ~400 KB each.
- **Card cover:** works best in portrait (the card is 330 × 420). If you leave `cover` empty, the first image in `media` is used.
- **Hover clip (`coverVideo`):** MP4 (H.264), 5–10 s, no audio, under ~5 MB.
- **Long videos:** put them on YouTube or Vimeo and paste the link. That keeps the site fast and they still play inside the popup.
- File names are case-sensitive once the site is online, so `Cover.JPG` and `cover.jpg` are different files.
