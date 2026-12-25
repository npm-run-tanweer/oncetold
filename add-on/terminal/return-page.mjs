/**
 * What the browser shows at the end. It holds only our own
 * words, and nothing from the address.
 *
 * @param {{ refusal?: string, problem?: string }} answer
 */
export function createReturnPage({ refusal, problem }) {
  const title =
    problem || refusal ? "Not signed in" : "Almost done";
  const message =
    problem ||
    refusal ||
    "Go back to your terminal. You can close this tab.";
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Oncetold</title>
    <style>
      :root { color-scheme: dark; }
      body {
        background: #0b0910;
        color: #f4f1fa;
        display: grid;
        font: 16px/1.6 system-ui, sans-serif;
        margin: 0;
        min-height: 100vh;
        place-content: center;
        padding: 24px;
      }
      h1 { font-size: 28px; font-weight: 400; margin: 0; }
      p { color: #b9b1c9; margin: 8px 0 0; }
    </style>
  </head>
  <body>
    <main>
      <h1>${title}</h1>
      <p>${message}</p>
    </main>
  </body>
</html>
`;
}
