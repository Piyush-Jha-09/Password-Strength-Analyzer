# Password Strength Visual Analyzer

A premium, client-side only web application that acts as an advanced real-time security dashboard. It visually analyzes password strength using entropy mathematics, breach detection, and pattern recognition, all wrapped in a stunning glassmorphism UI.

![UI Preview](https://via.placeholder.com/800x450.png?text=Password+Strength+Visual+Analyzer)

## Features

- **Live Password Analysis**: Real-time evaluation of passwords without any server calls.
- **Mathematical Entropy Engine**: Uses precise bit-level entropy calculation (`length × log2(character set size)`) to determine true password strength.
- **Advanced Pattern Detection**: Identifies sequential characters, repeated strings, keyboard walks (like `qwerty`), and trailing years (like `2024`).
- **Breach Detection**: Instantly warns if a password matches a dictionary of commonly exposed passwords.
- **Visual Dashboard**: Breaks down your password into Length Score, Complexity, Pattern Safety, and Entropy Score using animated bars.
- **Password Generator**: Custom slider and toggles to generate highly secure, random passwords.
- **LocalStorage History**: Securely saves and masks your last 5 checked passwords directly in your browser.
- **Premium UI/UX**: Features a fully responsive glassmorphism layout, dynamic background animations, and dark/light theme toggles.

## Tech Stack

- **HTML5**: Semantic structure.
- **CSS3**: CSS Variables, Grid/Flexbox, Glassmorphism (`backdrop-filter`), and Keyframe Animations.
- **Vanilla JavaScript**: Pure ES6 logic, zero frameworks, zero dependencies.

## Deployment

Since this project has absolutely no backend, it can be deployed on any static file hosting service.

1. **GitHub Pages**: Simply push this repository to GitHub and enable GitHub Pages in the settings.
2. **Vercel / Netlify**: Connect your GitHub repository, and it will deploy instantly.
3. **Jenkins**: Can be easily zipped and deployed to an Nginx/Apache server via Jenkins pipelines.

## How to Run Locally

1. Clone the repository.
2. Open `index.html` in any modern web browser.
3. Done! No build tools or package installations required.

## Disclaimer

This tool evaluates password complexity based on standard entropy formulas and client-side heuristics. While highly accurate, it is for educational and self-assessment purposes. It does not send your passwords anywhere—everything stays inside your local browser instance.

---
*Powered by Real-Time Security Analysis Engine*
