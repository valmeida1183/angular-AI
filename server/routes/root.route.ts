import { Request, Response } from 'express';

export function getRoot(request: Request, response: Response) {
  response.type('html').send(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>Server Running</title>
      </head>
      <body>
        <h1>✅ Server is up and running</h1>
        <p>The Angular AI In Depth backend is running correctly.</p>
      </body>
    </html>
  `);
}
