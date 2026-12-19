# Violin Lessons With Paul

## Publish from Windows

Open **Website Publisher** from the desktop, or double-click [Website Publisher.cmd](<Website Publisher.cmd>) in this folder. The launcher uses Node.js and Git for Windows. Keep the console open while using the publisher. It opens a local page in your browser and keeps its site copy under `%LOCALAPPDATA%\ViolinWebsitePublisher`. First launch downloads the site and its dependencies.

1. In Obsidian, write the post and save the note. You can download an optional note template from the publisher. The publisher reads the note title, date, tag, excerpt and URL name from its properties when present.
2. In **Blog post**, select the note and any local images it references. Use **Choose or replace cover image** for the cover and **Insert in article** for other images. Standard Markdown images and Obsidian image embeds such as `![[practice.jpg]]` are supported. A single unplaced image becomes the cover unless you explicitly choose one.
3. To hyperlink text in the article, select the words and choose **Insert link** (or press **Ctrl+K**). Enter the destination URL and insert the link. You can also type valid Markdown directly, such as `[Violin resources](https://example.com)`.
4. Check the post details, choose **Prepare post preview**, then **Open preview**. Use **Back to editor** above the preview to revise the draft or add images. Choose **Return to saved preview** in the editor if you want to resume the last generated version. Use **Review & publish** from the preview when you're ready to publish.
5. When ready, choose **Publish to live site**. The publisher checks a production build and sends the commit to GitHub’s `main` branch. On first publish, Git Credential Manager may open a sign-in window. Sign in as the GitHub account with write access and use that account’s email in **GitHub commit author**.
6. Open the GitHub commit from the publisher and check that Vercel reports success. Then open the live page.

Use **Homepage** for the heading, introduction, lesson information, bio, free-trial text, booking links on the homepage, and contact address. The bio field accepts Markdown, including paragraphs and links, and has its own **Insert link** button. Preview, **Back to editor**, and publish work the same way as for posts.

Use **Published posts** to open an existing article from GitHub, edit its content, and preview and publish the update. The original URL is kept. The separate blog listing description controls the summary on the blog index.

The publisher works independently of ChatGPT and imports only the note and images you choose. The live site is [paullazarusviolin.com](https://paullazarusviolin.com). The Vercel deployment runs after the GitHub update.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `src/app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
