# Code Snippet Manager

A modern React application for managing and organizing code snippets. Built with Vite, React 19, and modern CSS.

## Features

- **Add Snippets**: Create new code snippets with title, description, language, and tags
- **Search & Filter**: Search snippets by content, title, description, or tags; filter by programming language
- **Edit & Delete**: Modify existing snippets or remove them
- **Copy to Clipboard**: Easily copy code snippets with one click
- **Local Storage**: All snippets are saved locally in your browser
- **Responsive Design**: Works on desktop and mobile devices

## Technologies Used

- React 19
- Vite
- Modern CSS with CSS Grid and Flexbox
- Local Storage API
- Clipboard API

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:5174](http://localhost:5174) in your browser

## Usage

1. Click "Add Snippet" to create a new code snippet
2. Fill in the title, description, select a programming language, add tags (comma-separated), and paste your code
3. Use the search bar to find snippets by any text content
4. Use the language filter to show only snippets from specific programming languages
5. Click "Copy" to copy code to your clipboard
6. Click "Edit" to modify existing snippets
7. Click "Delete" to remove snippets (with confirmation)

## Supported Languages

- JavaScript
- Python
- Java
- C++
- C#
- PHP
- Ruby
- Go
- Rust
- TypeScript
- HTML
- CSS
- SQL
- Bash
- Other

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
