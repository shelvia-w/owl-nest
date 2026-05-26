# Owl Nest

![Owl Nest social banner](public/assets/social-banner.png)

Owl Nest is a cozy, mobile-first vocabulary companion for saving words and expressions you meet while reading, then turning them into simple explanations you can revisit later.

## Functionalities

Sign in with Supabase authentication.

Look up words and expressions from the Lookup screen.

Generate simple, reader-friendly explanations with Gemini.

Save looked-up words automatically to your history.

Bookmark favorite words and expressions.

Browse all saved vocabulary in the History screen.

Filter History by all entries, words, expressions, or bookmarked items.

Search saved vocabulary by term or meaning.

Open a word or expression in ChatGPT when Gemini is unavailable.

Save a word manually when the AI lookup cannot complete.

View saved explanations with meaning, context, example sentence, tone, similar expressions, and memory tip.

Sync vocabulary entries with Supabase when signed in.

Keep a local copy of entries for a fast mobile experience.

Use the app as a mobile-friendly PWA with bottom navigation.

View cute empty, loading, and saved states.

## Using This Code

Owl Nest is shared as a personal project and reference implementation. You are welcome to read the code, learn from the structure, and use it as inspiration for your own reading, vocabulary, or learning app.

If you want to run the project locally:

Install dependencies with `npm install`.

Create a `.env.local` file with your own Supabase and Gemini values.

Run the Supabase schema in `supabase/schema.sql` in your own Supabase project.

Start the development server with `npm run dev`.

Open the local Next.js URL shown in your terminal.

Required environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

Please use your own Supabase project, database tables, Gemini API key, images, branding, and deployment settings. Do not commit private keys, `.env.local`, or production credentials.

## License

No open-source license has been added yet. That means the code is available for viewing, but permission is not automatically granted to copy, redistribute, or reuse it in another project. If you would like to use this code beyond learning or reference, please ask the repository owner first.
