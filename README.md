<div align="center">

<img src="./img/channels4_profile.jpg" width="96" alt="CyberTutor logo: a yellow globe with a keyhole">

# CyberTutor

**Free cybersecurity resources in one interactive page, with a built-in assistant for beginners.**

![HTML5](https://img.shields.io/badge/HTML5-000000?style=flat-square&logo=html5&logoColor=FFE414)
![CSS3](https://img.shields.io/badge/CSS3-000000?style=flat-square&logo=css&logoColor=FFE414)
![JavaScript](https://img.shields.io/badge/JavaScript-000000?style=flat-square&logo=javascript&logoColor=FFE414)
![WebGL](https://img.shields.io/badge/WebGL-000000?style=flat-square&logo=webgl&logoColor=FFE414)
![No dependencies](https://img.shields.io/badge/dependencies-none-FFE414?style=flat-square&labelColor=000000)

[Live site](https://code-tech77.github.io/Portfolio-/cyber.html) &nbsp;|&nbsp;
[YouTube](https://www.youtube.com/@CyberTutor24) &nbsp;|&nbsp;
[Newsletter](https://mohammedzuoriki.substack.com/) &nbsp;|&nbsp;
[Notion template](https://ko-fi.com/s/608b429e84)

<img src="./docs/scroll.gif" width="800" alt="Scrolling through the keyhole into the Network, Linux, Threats, Cloud and AI topics">

</div>

## About

CyberTutor is where I share what I know about security and document my journey through the field. This repository holds the CyberTutor resource page (`cyber.html`), its five topic pages, and my personal portfolio (`index.html`).

The page is plain HTML, CSS and JavaScript. There is no framework, build step or API key, so it runs on any static host.

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Run it locally](#run-it-locally)
- [Project structure](#project-structure)
- [Add your own content](#add-your-own-content)
- [How CyberTutor AI works](#how-cybertutor-ai-works)
- [Deploy](#deploy)
- [Accessibility](#accessibility)
- [Contributing](#contributing)
- [Author](#author)
- [Credits and licence](#credits-and-licence)

## Features

| Feature | What it does |
| --- | --- |
| **Particle scene** | Up to 17,000 WebGL points form the logo's globe, then rebuild into a new shape for each topic as you scroll |
| **Five topics** | Network, Linux, Threats, Cloud and AI, each with a short introduction and three places to start |
| **Searchable library** | 154 resources with search, plus filters by topic and type |
| **CyberTutor AI** | Answers beginner questions on 67 topics, handles typos and follow-ups, and links to resources |
| **3D bookshelf** | Six recommended books that turn to face you on hover |
| **Notion template** | A preview of the CyberTutor Premium Notion Template |

## Screenshots

| Home | CyberTutor AI |
| --- | --- |
| ![CyberTutor home screen with a particle globe](./docs/hero.png) | ![CyberTutor AI answering "What is phishing?"](./docs/chatbot.png) |

| Library | Notion template |
| --- | --- |
| ![Resource library with search and filters](./docs/library.png) | ![Notion template section with stacked previews](./docs/template.png) |

## Run it locally

```bash
git clone https://github.com/Code-tech77/Portfolio-.git
cd Portfolio-
python3 -m http.server 8000
```

Then open <http://localhost:8000/cyber.html>. You can also open `cyber.html` directly in a browser.

## Project structure

```text
.
├── cyber.html                    CyberTutor resource page
├── network.html                  Topic pages
├── linux.html
├── threats.html
├── cloud.html
├── LLM.html
├── index.html                    Personal portfolio
├── css/
│   ├── cybertutor.css            Styles for cyber.html
│   ├── cyber.css                 Styles for the topic pages
│   └── style.css                 Styles for the portfolio
├── js/
│   ├── cybertutor.js             Library, bookshelf, template stack and chatbot
│   ├── cybertutor-scene.js       WebGL particle scene
│   ├── cybertutor-resources.js   Library data
│   └── cybertutor-answers.js     Chatbot answers
├── fonts/                        Self-hosted fonts
├── img/                          Images
└── docs/                         README images
```

## Add your own content

### A library resource

Add a line to `js/cybertutor-resources.js`. Counts and filters update by themselves.

```js
{"n": "Nmap", "d": "Network scanner", "u": "https://nmap.org/download.html", "t": ["Network"], "k": "Tools"}
```

| Key | Meaning | Values |
| --- | --- | --- |
| `n` | Name | Any text |
| `d` | Short note | Any text, or `""` |
| `u` | Link | Full URL |
| `t` | Topics | `Network`, `Linux`, `Threats`, `Cloud`, `AI` |
| `k` | Type | `Courses and video`, `Guides`, `Tools`, `Practice`, `Certifications` |

### A chatbot answer

Add an entry to `js/cybertutor-answers.js`:

```js
honeypot: {
  ask: 'What is a honeypot?',
  k: ['honeypot', 'honeynet', 'decoy server'],
  a: 'A decoy system set up to attract attackers, so defenders can watch what they do.',
  next: ['ids', 'siem']
},
```

`k` lists the words that lead to the answer, and `next` lists the entries to suggest afterwards. The optional `p` (how to protect yourself) and `r` (library resources to link) are explained at the top of the file.

## How CyberTutor AI works

CyberTutor AI is a small question-matching assistant, not a large language model. Everything runs in the visitor's browser:

1. It cleans up the question and removes filler words.
2. It scores each topic by keyword, allowing for small spelling mistakes.
3. It replies with the best match, its library links and suggested follow-ups.
4. If nothing matches, it searches the library, or says it doesn't know.

Questions are never sent to a server. Requests to break into other people's accounts are declined, with links to legal practice labs instead.

## Deploy

**GitHub Pages:** go to **Settings > Pages**, choose **Deploy from a branch**, then select `main` and `/ (root)`.

**Vercel:** import the repository and choose **Other** as the framework preset. Leave the build command empty.

## Accessibility

- Works with a keyboard, with visible focus and a skip link
- Turns off animation when the visitor prefers reduced motion
- Falls back to a plain background when WebGL isn't available
- Adapts to phones, tablets and desktops

## Contributing

Suggestions and fixes are welcome, especially for broken links or new resources.

1. Fork the repository and create a branch.
2. Make your change and check it in a browser.
3. Open a pull request that says what you changed and why.

Use anything you learn here only on systems you own or have permission to test.

## Author

**Mohammed Zuoriki**, Computer Science with Cybersecurity student at Brunel University London

[LinkedIn](https://www.linkedin.com/in/mohammed-zuoriki-856133250/) &nbsp;|&nbsp;
[GitHub](https://github.com/Code-tech77) &nbsp;|&nbsp;
[YouTube](https://www.youtube.com/@CyberTutor24) &nbsp;|&nbsp;
[Substack](https://mohammedzuoriki.substack.com/)

## Credits and licence

- Fonts: [Anybody](https://fonts.google.com/specimen/Anybody) and [Familjen Grotesk](https://fonts.google.com/specimen/Familjen+Grotesk), under the SIL Open Font License
- Book covers, product names and logos belong to their owners

&copy; 2026 CyberTutor. All rights reserved.
