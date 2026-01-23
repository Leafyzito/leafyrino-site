# Leafyrino Site

A simple static website showcasing Leafyrino's unique features.

## Development

Install dependencies:
```bash
npm install
```

Start development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Deployment to Cloudflare Pages

### Step-by-Step Guide

1. **Push your code to a Git repository**
   - Create a repository on GitHub, GitLab, or Bitbucket
   - Push your code to the repository

2. **Connect to Cloudflare Pages**
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - Navigate to **Pages** in the sidebar
   - Click **Create a project**
   - Click **Connect to Git**
   - Select your Git provider and authorize Cloudflare
   - Choose your repository

3. **Configure Build Settings**
   - **Framework preset**: None (or Vite if available)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/` (leave as default)
   - **Node version**: 18 or higher (or use the latest LTS version)

4. **Deploy**
   - Click **Save and Deploy**
   - Cloudflare will install dependencies, build your project, and deploy it
   - You'll get a URL like `your-project.pages.dev`

5. **Custom Domain (Optional)**
   - After deployment, go to your project settings
   - Click **Custom domains**
   - Add your domain and follow the DNS setup instructions

### Automatic Deployments

- Every push to your main/master branch will trigger a new deployment
- Pull requests can also be previewed automatically (enable in settings)
- Build logs are available in the Cloudflare Pages dashboard

### Environment Variables

No environment variables are required for this project. If you need to add any in the future, you can set them in the Cloudflare Pages dashboard under **Settings** → **Environment variables**.

## Project Structure

```
├── index.html              # Main HTML file
├── src/
│   ├── main.js            # JavaScript entry point
│   └── style.css          # Tailwind CSS styles
├── public/
│   └── features.json      # Features data
├── package.json
├── vite.config.js
├── tailwind.config.js     # Tailwind configuration
└── postcss.config.js      # PostCSS configuration
```

## Tech Stack

- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **PostCSS** - CSS processing
