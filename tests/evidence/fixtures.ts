import fs from 'node:fs';
import path from 'node:path';
import { expect, test as base, type Locator, type Page, type TestInfo } from '@playwright/test';

// Where evidence goes: .verification/issue-<n>/ for tests/evidence/issue-<n>.spec.ts,
// and test-results/evidence-example/ for anything else (such as example.spec.ts).
function evidenceFolder(testInfo: TestInfo) {
  const root = path.dirname(testInfo.config.configFile ?? process.cwd());
  const match = /^issue-(\d+)\.spec\.ts$/.exec(path.basename(testInfo.file));
  return match
    ? path.join(root, '.verification', `issue-${match[1]}`)
    : path.join(root, 'test-results', 'evidence-example');
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Pacing, so a person can follow the video: how long each thing stays on screen.
const HIGHLIGHT_HOLD_MS = 900; // an outlined element, before it is pressed
const SHOT_HOLD_MS = 1800; // a proven moment, held while the screenshot is taken
const CAPTION_MIN_HOLD_MS = 2200; // a caption stays at least this long...
const CAPTION_MS_PER_CHAR = 70; // ...and longer for longer text

// When each page's caption appeared and how long it must stay. caption() doesn't wait itself:
// the next highlight() may scroll the page to the proof, and the caption must be read with
// the proof on screen. So the wait happens after that scroll (see holdCaption).
const shownCaptions = new WeakMap<Page, { at: number; holdMs: number }>();

async function holdCaption(page: Page) {
  const shown = shownCaptions.get(page);
  if (!shown) return;
  const left = shown.holdMs - (Date.now() - shown.at);
  if (left > 0) await page.waitForTimeout(left);
}

const CAPTION_ID = 'evidence-caption';
const HIGHLIGHT_ATTRIBUTE = 'data-evidence-highlight';

type Evidence = {
  /** Saves a full-page screenshot as screenshots/<name>-<desktop|small-screen>.png. */
  shot: (name: string) => Promise<void>;
  /**
   * Shows a caption banner across the top of the page, such as "Criterion 4: copy the postcard".
   * It appears in the video and in later screenshots until the next caption. Pass '' to remove it.
   */
  caption: (text: string) => Promise<void>;
  /** Outlines an element, such as the button being pressed, until the next highlight. */
  highlight: (target: Locator) => Promise<void>;
  saveVideo: void;
};

// Playwright's fixture callback is named `provide` here, not `use`, so the React hooks
// lint rule doesn't mistake it for React's use().
export const test = base.extend<Evidence>({
  shot: async ({ page }, provide, testInfo) => {
    const folder = path.join(evidenceFolder(testInfo), 'screenshots');
    // A caption stays on screen in the video (position: fixed). For a full-page screenshot, it
    // moves to the top of the page instead, so it isn't left halfway down the image.
    const pinCaption = (position: 'fixed' | 'absolute') =>
      page.evaluate(
        ({ id, position }) => {
          const banner = document.getElementById(id);
          if (banner) banner.style.position = position;
        },
        { id: CAPTION_ID, position },
      );
    await provide(async (name) => {
      await pinCaption('absolute');
      await page.screenshot({ path: path.join(folder, `${slug(name)}-${testInfo.project.name}.png`), fullPage: true });
      await pinCaption('fixed');
      await page.waitForTimeout(SHOT_HOLD_MS); // hold the moment so the video shows what was proved
      await holdCaption(page);
    });
  },

  caption: async ({ page }, provide) => {
    await provide(async (text) => {
      await holdCaption(page); // let the previous caption be read before it is replaced
      await page.evaluate(
        ({ id, text }) => {
          document.getElementById(id)?.remove();
          if (!text) return;
          const banner = document.createElement('div');
          banner.id = id;
          banner.setAttribute('aria-hidden', 'true');
          banner.textContent = text;
          Object.assign(banner.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            zIndex: '2147483647',
            padding: '8px 12px',
            background: 'rgba(17, 24, 39, 0.88)',
            color: '#fff',
            font: '600 15px/1.35 system-ui, sans-serif',
            textAlign: 'center',
            pointerEvents: 'none',
          });
          document.body.append(banner);
        },
        { id: CAPTION_ID, text },
      );
      // Remember it: highlight() and shot() hold until it has been on screen long enough to read.
      if (text) shownCaptions.set(page, { at: Date.now(), holdMs: Math.max(CAPTION_MIN_HOLD_MS, text.length * CAPTION_MS_PER_CHAR) });
      else shownCaptions.delete(page);
    });
  },

  highlight: async ({ page }, provide) => {
    await provide(async (target) => {
      await page.evaluate((attribute) => {
        document.querySelectorAll(`[${attribute}]`).forEach((element) => {
          (element as HTMLElement).style.outline = '';
          (element as HTMLElement).style.outlineOffset = '';
          element.removeAttribute(attribute);
        });
      }, HIGHLIGHT_ATTRIBUTE);
      await target.scrollIntoViewIfNeeded();
      await target.evaluate((element, attribute) => {
        (element as HTMLElement).style.outline = '4px solid #f59e0b';
        (element as HTMLElement).style.outlineOffset = '3px';
        element.setAttribute(attribute, '');
      }, HIGHLIGHT_ATTRIBUTE);
      await target.page().waitForTimeout(HIGHLIGHT_HOLD_MS);
      await holdCaption(target.page()); // the proof is now on screen: keep it there until the caption is read
    });
  },

  // Saves each walkthrough's video as video/<test title>-<desktop|small-screen>.webm.
  saveVideo: [
    async ({ page }, provide, testInfo) => {
      await provide();
      const video = page.video();
      if (!video) return;
      await page.context().close(); // the video is only complete once the page closes
      const folder = path.join(evidenceFolder(testInfo), 'video');
      fs.mkdirSync(folder, { recursive: true });
      await video.saveAs(path.join(folder, `${slug(testInfo.title)}-${testInfo.project.name}.webm`));
    },
    { auto: true },
  ],
});

export { expect };
