# Lumen AI Chat

Lumen is a general-purpose chatbot built with Next.js, React, Tailwind CSS, and LangChain.js. The server invokes OpenAI through LangChain's `ChatOpenAI`.

## Run locally

Requires Node.js 20.9 or later and an OpenAI API key with model access.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Set `OPENAI_API_KEY` in `.env.local` before starting the server. Open http://localhost:3000. The default model is `gpt-4.1-mini`. Set `OPENAI_MODEL` to choose another compatible model. The API key stays on the server and `.env.local` is ignored by Git.

## Behavior

- The server defines Lumen's behavior with a system prompt and supplies up to the latest 20 complete exchanges plus the current message.
- The visible conversation survives refresh in the current tab using session storage. **New chat** clears it and cancels any pending request.
- Replies render as Markdown, including fenced code, lists, and tables. Failed requests retain the user message for retry.
- Try “My dog's name is Pepper” and then “What is my dog's name?” to check conversation context.

Run `npm run build` to check the production build.

## Screenshots

- [Welcome screen](screenshots/welcome.jpg)
- [Markdown conversation with a mocked OpenAI response](screenshots/conversation-demo.jpg)
- [Error and retry state](screenshots/retry.jpg)
- [Desktop layout](screenshots/desktop.jpg)
