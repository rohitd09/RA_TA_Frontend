# MIT Assistant Frontend: Teaching (TA) and Research (RA) Assistant

This is the Vite + React frontend dashboard for the **MIT Assistant App**. It provides students and researchers with a premium, responsive interface featuring:
*   **Dual Mode Toggle**: Easily switch between **Teaching Assistant (TA)** mode and **Research Assistant (RA)** mode.
*   **Contextual Themes**: Custom styling, interactive animations, and icons tailored to classroom activities (TA) and academic research (RA).
*   **Markdown Formatting**: Full support for rich text outputs, including mathematical references, numbered/bulleted lists, code syntax highlighting, tables, blockquotes, and active web links.
*   **Recent Queries History**: Keeps track of recent user inputs, allowing quick agent toggling and query execution.

---

## 1. Setup & Local Run Instructions

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18.x or later recommended).
*   Active running backend server (optional if querying the remote Cloud Run endpoint directly).

### Step 1: Install Dependencies
Navigate to the `frontend/` directory and install the packages:
```bash
npm install
```

### Step 2: Running the Local Development Server
Start Vite's local dev server:
```bash
npm run dev
```
By default, the application will launch at [http://localhost:3000/](http://localhost:3000/).

### Step 3: CORS & Development Proxy
To avoid browser Cross-Origin Resource Sharing (CORS) blocks during local development, a dev server proxy is defined inside `vite.config.js`. 
*   All frontend fetch requests target the relative path `/api`.
*   Vite intercepts `/api` calls and transparently forwards them to the remote API at `https://research-assistant-32764074468.asia-south1.run.app/`.

---

## 2. Deploying to Netlify

Netlify is a fast, secure hosting platform for static frontend sites. Follow one of these three deployment methods:

### Method A: Git-Connected Continuous Deployment (Recommended)
This approach triggers automatic builds and deployments whenever you push changes to your Git repository (GitHub, GitLab, Bitbucket).

1.  **Push to Git**: Push your project repository containing the `frontend` directory to GitHub.
2.  **Log in to Netlify**: Go to [Netlify.com](https://www.netlify.com/) and click **Sign Up** or **Log In**.
3.  **Import from Git**:
    *   Click the **Add new site** button and select **Import an existing project**.
    *   Choose your Git provider and authorize Netlify.
    *   Select your project's repository.
4.  **Configure Build Settings**:
    *   **Base directory**: `frontend` (Since the repository has frontend and backend at the root level).
    *   **Build command**: `npm run build`
    *   **Publish directory**: `frontend/dist` (Vite compiles static assets here).
5.  **CORS & Production Proxy Routing**:
    *   Netlify will read the [netlify.toml](netlify.toml) configuration automatically.
    *   This file maps all requests from `/api/*` to the hosted backend server so CORS errors do not occur in production.
6.  **Deploy**: Click **Deploy site**. Once the build finishes, Netlify will generate a public URL (e.g. `https://your-site-name.netlify.app`).

---

### Method B: Manual Deployment (Drag and Drop)
This is the fastest method to deploy a quick build without connecting a repository:

1.  **Generate Build Locally**:
    Run the build script in the `frontend` directory:
    ```bash
    npm run build
    ```
    This generates a standalone `dist` folder inside the `frontend/` directory.
2.  **Drag and Drop**:
    *   Log in to the Netlify dashboard.
    *   Navigate to **Sites**.
    *   Scroll to the bottom of the page where it says "Want to deploy a new site without connecting to Git?".
    *   Drag and drop the generated `dist` folder directly into the box.
3.  **Site Ready**: Netlify instantly uploads the static files and makes the site live.

---

### Method C: Netlify CLI Deployment
Deploy directly from your terminal using the Netlify Command Line Interface:

1.  **Install Netlify CLI Globally**:
    ```bash
    npm install -g netlify-cli
    ```
2.  **Authenticate**:
    ```bash
    netlify login
    ```
3.  **Initialize Project Configuration**:
    Run this command in the `frontend` folder to link the project to a Netlify site:
    ```bash
    netlify init
    ```
    *   Choose to create and configure a new site.
    *   Set the Build Command to `npm run build`.
    *   Set the Publish Directory to `dist`.
4.  **Run Production Deploy**:
    Build your site first:
    ```bash
    npm run build
    ```
    Deploy the build to production:
    ```bash
    netlify deploy --prod
    ```

---

## 3. Production CORS Configuration details
The [netlify.toml](netlify.toml) includes the following rule:
```toml
[[redirects]]
  from = "/api/*"
  to = "https://research-assistant-32764074468.asia-south1.run.app/:splat"
  status = 200
  force = true
```
This maps `/api/generate_research_summary/...` to `https://research-assistant-32764074468.asia-south1.run.app/generate_research_summary/...` dynamically on Netlify's edge servers, maintaining cookie security and bypassing browser CORS blocks without exposing keys to clients.
