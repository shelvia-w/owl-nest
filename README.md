# Owl Nest

![Owl Nest social banner](public/assets/social-banner.png)

Owl Nest is a cozy, mobile-first vocabulary companion for saving words and expressions you meet while reading, then turning them into simple explanations you can revisit later.

## Functionalities

1. **Look up words and expressions**  
   Get simple, reader-friendly explanations with meaning, context, examples, tone, similar expressions, and memory tips.

2. **Save vocabulary automatically**  
   Every lookup is saved to your personal history, with manual save available if AI lookup fails.

3. **Browse and search your vocabulary**  
   View saved entries, search by term or meaning, and filter by words, expressions, or bookmarked items.

4. **Bookmark favorite entries**  
   Mark important words or expressions so you can revisit them easily.

5. **Sync across devices**  
   Sign in with Supabase to sync entries online while keeping a local copy for a fast mobile PWA experience.

## Using This Code

Owl Nest is shared as a personal project and reference implementation. You are welcome to read the code, learn from the structure, and use it as inspiration for your own reading, vocabulary, or learning app.

If you want to run the project locally:

1. Install dependencies with `npm install`.
2. Create a `.env.local` file with your own Supabase and Gemini values.
3. Run the Supabase schema in `supabase/schema.sql` in your own Supabase project.
4. Start the development server with `npm run dev`.
5. Open the local Next.js URL shown in your terminal.

Required environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

Please use your own Supabase project, database tables, Gemini API key, images, branding, and deployment settings. Do not commit private keys, `.env.local`, or production credentials.

## License

No open-source license has been added yet. That means the code is available for viewing, but permission is not automatically granted to copy, redistribute, or reuse it in another project. If you would like to use this code beyond learning or reference, please ask the repository owner first.
