# 🌿 AetherGuess

AetherGuess is a fun, interactive word-guessing game inspired by the popular game Wordle — with a clean interface, smooth gameplay, and an addictive twist!

Guess the hidden 5-letter word in six tries. With every guess, tiles change color to guide you closer to the answer.

✨ Test your vocabulary.
✨ Sharpen your logic.
✨ Compete with friends.

---

## 🎮 How to Play

1. Enter a valid **5-letter word**.
2. The colors will guide you:

   - 🟩 **Green** → Correct letter in the correct spot.
   - 🟨 **Yellow** → Correct letter, wrong spot.
   - ⬛ **Gray** → Letter not in the word.

3. Use clues to find the hidden word in **six attempts or less**.

---

## 🖼️ Demo

Here’s a sample gameplay:

![AetherGuess Screenshot](./screenshot.png)

---

## 🚀 Features

- 🎨 Clean, minimalist UI
- 🖱️ Simple controls, just type & hit Enter
- 📱 Responsive design (desktop & mobile)
- 🎉 Win notification and replay option

---

## 🌟 Future Enhancements

- 🏆 Scoreboard & daily challenges
- 🌍 Multiplayer mode

---

## 🤝 Contributing

Contributions are welcome! Fork the repo, create a branch, and submit a pull request.

---

## 📜 License

This project is licensed under the **MIT License** – free to use, modify, and share.

---

## 💚 Acknowledgements

Inspired by **Wordle**. Built with love as a fun side project.

---

## 🚢 Deploying to Netlify

This project is a Vite + React app. Netlify can build and host it with the following settings:

- Build command: `npm run build`
- Publish directory: `dist`

Two ways to deploy:

1. Netlify web UI

   - Push your repository to GitHub (or GitLab/Bitbucket).
   - In Netlify, click "New site from Git" and connect your repository.
   - Set the build command to `npm run build` and the publish directory to `dist` (these are the defaults for this repo thanks to `netlify.toml`).
   - Deploy the site. Netlify will run the build and publish the `dist` folder.

2. Netlify CLI (manual deploy)

   - Install the Netlify CLI: `npm i -g netlify-cli`
   - Build locally: `npm run build`
   - Deploy the `dist` folder: `netlify deploy --prod --dir=dist`

Notes

- Single-page app routing: a `_redirects` file is included in `public/` so client-side routes will return `index.html` on Netlify.
- A `netlify.toml` file is included to set the build command and publish directory and add a recommended security header.

Local verification

- Install dependencies and run a prod-like build locally:

```powershell
npm install; npm run build; npm run preview
```

Open the local preview (Vite's preview) URL (printed in the terminal) to smoke-test the production build.

Quick checklist (UI)

- Repo connected to Netlify: confirm repository and branch.
- Build command: `npm run build`
- Publish directory: `dist`
- Environment: NODE_ENV=production (optional — set by `netlify.toml`).

Troubleshooting

- Build failures: check the Netlify build log for missing dependencies. Run `npm ci` or `npm install` locally and try `npm run build` to reproduce.
- 404s on refresh: ensure `public/_redirects` exists (already added). If you still see issues, confirm `dist/index.html` exists after build.

Quality gates (quick checks)

- Install and build: `npm install; npm run build` — the build should complete without errors and create `dist/`.
- Lint: `npm run lint` — resolve any critical lint errors that might break CI.
- Preview production build locally: `npm run preview` and open the printed URL. Test client-side routes (refresh the page on a nested route) and verify the app loads.

If these checks pass locally, Netlify should be able to build and serve the site successfully.
