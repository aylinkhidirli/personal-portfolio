# Aylin Khidirli - Personal Portfolio

## Purpose

This static portfolio is a project for **SITE 1101: Principles of Information Systems** at ADA University. It introduces my education and activities, presents my course projects, shares selected interests, and provides public contact links.

## Pages

- `index.html` - Home page with my profile, introduction, and main portfolio paths.
- `about.html` - About Me text view and optional explorable 2D world.
- `projects.html` - Logic Gates, Hour of AI, and Robotics course projects.
- `interests.html` - Personal interests in languages, writing, music, photography, and exploration.
- `contact.html` - Public GitHub, LinkedIn, Instagram, and repository links.

## Features

- Shared navigation and footer
- Responsive desktop, tablet, and mobile layouts
- Mobile menu
- Scroll-triggered reveals
- Short session entrance animation
- Keyboard, touch, and text fallbacks for the About world
- Reduced-motion support
- Three real course-project cards with approved photos and video links
- No backend, database, framework, or build system

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Canvas 2D

## Folder structure

```text
index.html
about.html
projects.html
interests.html
contact.html
css/style.css
js/script.js
js/world.js
images/profile.jpeg
images/logic-gates.jpeg
images/hour-of-ai.jpeg
images/robotics.jpeg
README.MD
```

## Preview locally

1. Open the project in VS Code.
2. Install and use the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

The site can also be opened directly from `index.html`, although Live Server is best for testing.

## Editing content

- Profile and page introductions can be edited in the HTML files.
- The About Me text and world station content are in `about.html` and `js/world.js`.
- Project descriptions, tools, role details, and video links are in `projects.html`.
- Interests are in `interests.html`.
- Public profiles are in `contact.html`, the footer, and `index.html`.
- Replace images with the same filenames in `images/` or update their `src` values in the HTML.

Keep personal claims accurate. Do not publish email addresses or private details unless they have been explicitly approved.

## Publish with GitHub Pages

1. Confirm the repository is public.
2. Commit and push the changes to the `master` branch.
3. Open the repository on GitHub.
4. Go to **Settings > Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select `master` and `/ (root)`, then save.

Repository: https://github.com/aylinkhidirli/personal-portfolio

GitHub Pages: https://aylinkhidirli.github.io/personal-portfolio/

All internal links and asset paths are relative so they work under the `/personal-portfolio/` project URL.