export const appJs = `const button = document.getElementById('connectButton');
const status = document.getElementById('status');
const userIdInput = document.getElementById('userId');
const clientNameInput = document.getElementById('clientName');

function setStatus(message) {
  if (status) status.textContent = message;
}

async function requestLinkToken() {
  const userId = userIdInput?.value?.trim();
  const clientName = clientNameInput?.value?.trim();

  const response = await fetch('/api/link-token', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ userId, clientName }),
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error || 'Failed to create Link token');
  }

  return payload;
}

async function openPlaidLink() {
  if (!button) return;

  button.disabled = true;
  setStatus('Requesting Link token...');

  try {
    const { linkToken, expiration } = await requestLinkToken();
    setStatus('Link token created. Opening Plaid Link...');

    if (!window.Plaid?.create) {
      setStatus('Plaid Link SDK did not load.');
      return;
    }

    const handler = window.Plaid.create({
      token: linkToken,
      onSuccess(publicToken, metadata) {
        setStatus('Success! public_token received.\n' + JSON.stringify({ publicToken, metadata, expiration }, null, 2));
      },
      onExit(error, metadata) {
        if (error) {
          setStatus('Plaid Link exited with error.\n' + JSON.stringify({ error, metadata }, null, 2));
          return;
        }

        setStatus('Plaid Link closed.\n' + JSON.stringify({ metadata, expiration }, null, 2));
      },
    });

    handler.open();
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Unknown error');
  } finally {
    button.disabled = false;
  }
}

button?.addEventListener('click', openPlaidLink);
`;
