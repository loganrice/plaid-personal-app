export const appHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Plaid Personal App</title>
    <style>
      :root { color-scheme: dark; }
      body {
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        margin: 0;
        background: #0b1020;
        color: #e8edf7;
      }
      main {
        max-width: 720px;
        margin: 0 auto;
        padding: 48px 20px 80px;
      }
      .card {
        background: #121933;
        border: 1px solid #243055;
        border-radius: 16px;
        padding: 24px;
        box-shadow: 0 12px 40px rgba(0,0,0,.25);
      }
      h1 { margin-top: 0; }
      p { line-height: 1.5; color: #c4cde4; }
      label { display: block; margin: 14px 0 6px; font-weight: 600; }
      input {
        width: 100%;
        box-sizing: border-box;
        padding: 12px 14px;
        border-radius: 10px;
        border: 1px solid #33426f;
        background: #0d1430;
        color: #fff;
      }
      button {
        margin-top: 18px;
        background: #6ea8fe;
        color: #08111f;
        border: 0;
        border-radius: 10px;
        padding: 12px 16px;
        font-weight: 700;
        cursor: pointer;
      }
      button:disabled { opacity: .6; cursor: wait; }
      #status {
        margin-top: 16px;
        white-space: pre-wrap;
        color: #a9d1ff;
      }
      .muted { font-size: .95rem; }
    </style>
    <script src="https://cdn.plaid.com/link/v2/stable/link-initialize.js"></script>
  </head>
  <body>
    <main>
      <div class="card">
        <h1>Plaid Personal App</h1>
        <p>
          This is the minimal Plaid Link starter. Fill in a user id, click
          <strong>Connect bank</strong>, and the page will ask the local API for a Link token.
        </p>
        <p class="muted">
          Make sure your local server is running and your Plaid credentials are valid before trying to open Link.
        </p>

        <label for="userId">User id</label>
        <input id="userId" value="user-123" />

        <label for="clientName">Client name</label>
        <input id="clientName" value="Plaid Personal App" />

        <button id="connectButton">Connect bank</button>
        <div id="status">Ready.</div>
      </div>
    </main>
    <script type="module" src="/app.js"></script>
  </body>
</html>
`;
