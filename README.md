# Fileuploader React Client

A React and TypeScript client for the [Fileuploader Server](https://github.com/LoginMatthew/FileuploaderServer). It uses the same API as the [Angular client](https://github.com/LoginMatthew/FileuploaderClient). Both clients work with the same accounts and files.

The first version covers signing in and out, recent files, filtering and sorting with server-side paging, downloading, and uploading single or multiple files. The upload page displays the limits set by the administrator and supports private files. A Guest account can browse and download the files it is allowed to see.

The Users page shows the account directory with server-side filtering and sorting. Administrators can approve, edit, soft-delete, and restore accounts. System settings and the searchable audit log are available to administrators.

## Screenshots

Captured with sample data in a separate test database.

The sign-in, Overview and signed-out About illustrations are built with Lucide icons and CSS.

![React file overview in light mode](docs/screenshots/overview-light.webp)

[Users page in light mode](docs/screenshots/users-light.webp)

### System settings and audit log

![React system settings and audit log in dark mode](docs/screenshots/settings-dark.webp)

### Mobile overview

<img src="docs/screenshots/overview-mobile.webp" alt="React file overview on a mobile screen" width="360">

### About before signing in

![React About page before signing in](docs/screenshots/about-signed-out.webp)

## Run locally on Windows

1. Start the server and database first. Follow the [server setup guide](https://github.com/LoginMatthew/FileuploaderServer#start-on-windows). The default API address is **http://localhost:5003**.
2. Open this folder in VS Code. In the integrated PowerShell terminal, run:

```powershell
node --version
npm ci
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) and sign in with an existing Fileuploader account. Node.js 26 and npm 11 are the local development versions. To use an API on a different port, set the address before starting Vite:

```powershell
$env:FILEUPLOADER_API_URL = 'http://localhost:5003'
npm run dev
```

Vite proxies `/api` in development. When serving the built app, serve the SPA and `/api` from the same HTTPS origin and configure a fallback to `index.html` for client routes. The access token stays in memory. The API manages session renewal through its HttpOnly cookie.

## About and companion projects

The About page is available before signing in and from the workspace menu. It links to the server and both clients on GitHub.

- [Fileuploader React Client](https://github.com/LoginMatthew/FileuploaderClientReact)
- [Fileuploader Angular Client](https://github.com/LoginMatthew/FileuploaderClient)
- [Fileuploader Server](https://github.com/LoginMatthew/FileuploaderServer)

## Language and appearance

Use the language selector or theme button on the sign-in screen and in the workspace header. English, Hungarian, German, Japanese and French cover the interface, errors and toast messages. [Each language has its own catalog](src/shared/i18n/catalogs). The translations were prepared with the help of an external translation tool. The browser remembers language and light or dark mode locally.

## Build and test

```powershell
npm test
npm run build
npm run preview
```

The build produces `dist/`. Vitest covers session renewal and revocation, file list query parameters, upload boundaries, multipart request bodies and translation coverage.

## Code layout

- `src/app` contains routing and the workspace shell.
- `src/features/auth` contains sign-in and session handling.
- `src/features/overview` contains the home page.
- `src/features/files` contains the file library, downloads and file API types.
- `src/features/upload` contains the upload form, validation and API calls.
- `src/shared` contains reusable interface elements, language and theme preferences, and HTTP error handling.
- `src/styles` groups the shared styles by purpose.

## Packages

React, React Router, TanStack Query, Vite and Vitest use the MIT license. TypeScript uses Apache-2.0, Lucide uses ISC, and the bundled Inter and Manrope fonts use the SIL Open Font License. These packages require no paid tier for local use. All frontend dependencies are installed through npm.

## Copyright and usage

Copyright (c) 2026 LoginMatthew. All rights reserved.

Fileuploader is a personal project for sharing files on a local network. No license is granted to copy, modify, distribute, or otherwise reuse the project. Public GitHub repositories may still be viewed and forked through GitHub as allowed by GitHub's Terms of Service. Third-party components remain subject to their respective licenses.
