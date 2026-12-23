/**
 * Centralized high-DPI PNG capture utilities with lazy-loaded modern-screenshot
 * and Safari-safe ClipboardItem Promise support.
 */

async function waitForFontsAndImages(node: HTMLElement): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const imgs = Array.from(node.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
      });
    })
  );
}

export async function captureNodeToPng(node: HTMLElement): Promise<string> {
  await waitForFontsAndImages(node);
  const { domToPng } = await import('modern-screenshot');
  return domToPng(node, {
    scale: 2,
    fetch: { requestInit: { mode: 'cors' } },
  });
}

export async function captureNodeToBlob(node: HTMLElement): Promise<Blob> {
  await waitForFontsAndImages(node);
  const { domToBlob } = await import('modern-screenshot');
  const blob = await domToBlob(node, {
    scale: 2,
    type: 'image/png',
    fetch: { requestInit: { mode: 'cors' } },
  });
  if (!blob) {
    throw new Error('Failed to render PNG blob');
  }
  return blob;
}

export function downloadDataUrl(url: string, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
}

/**
 * Safari requires ClipboardItem to receive a Promise synchronously inside the
 * user gesture handler so the gesture does not expire before clipboard.write().
 */
export async function copyNodeImageToClipboard(
  node: HTMLElement
): Promise<void> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    throw new Error('Clipboard image copy is not supported');
  }
  const blobPromise = captureNodeToBlob(node);
  await navigator.clipboard.write([
    new ClipboardItem({ 'image/png': blobPromise }),
  ]);
}
