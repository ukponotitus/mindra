import { expect, newPerson, signUp, test } from "./fixtures";
// The Automations redesign (11 November 2026, laid out as the nine steps of a faceless channel on 19 November): picking a
// niche, the setup page that saves as it goes, the dashboard and the review queue, against the real API.
const person = newPerson("automations");
// A 64x64 pale blue square, as a character's picture.
const BENNY_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAeklEQVR4nO3PUQkAIBTAwNc/mSHsoiH8OITBAtxm7fN1wwUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWPHYBZiIyd7sijl8AAAAASUVORK5CYII=";
test.use({ viewport: { width: 1440, height: 900 } });
test("set up a kids stories automation from its niche, and see it on the dashboard", async ({ page }) => {
  await signUp(page, person);
  await page.goto("/automations");
  await expect(page.getByRole("heading", { name: "Run a faceless channel with Mindra" })).toBeVisible();
  await page.getByRole("link", { name: /Kids stories/ }).click();
  await expect(page.getByRole("heading", { name: "Step 1: pick a niche" })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Kids stories/ })).toHaveAttribute("aria-checked", "true");
  // What isn't built isn't offered.
  await expect(page.getByRole("radio", { name: /AI video clips/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(/\/automations\/[0-9a-f-]{36}\/setup/);
  // The setup is the nine steps, each a section the strip links to.
  for (const step of ["1. Niche", "2. Topics", "3. Script", "4. Voiceover", "5. Visuals", "6. Editing", "7. Title, description and thumbnail", "8. Upload schedule", "9. Results"]) {
    await expect(page.getByRole("heading", { name: step, exact: true })).toBeVisible();
  }
  await expect(page.getByLabel("What the channel is about")).toHaveValue("Gentle stories for young children");
  await page.getByRole("link", { name: "5 Visuals" }).click();
  await expect(page.getByRole("heading", { name: "Characters" })).toBeInViewport();
  // The niche starts with a few story ideas; Find topics says plainly when the AI writer is off.
  await expect(page.getByText("Sharing the last banana with a friend")).toBeVisible();
  await page.getByRole("button", { name: "Find topics" }).click();
  await expect(page.getByText("AI writing isn't switched on for Mindra, so it can't suggest topics yet.", { exact: false })).toBeVisible();
  await expect(page.getByText("Once videos are out, each one's views, likes and comments show here.", { exact: false })).toBeVisible();
  // Add a story idea and a character; both are saved to the API.
  await page.getByPlaceholder(/Add a story idea/).fill("Benny the bunny learns to share");
  await page.getByPlaceholder(/Add a story idea/).press("Enter");
  await expect(page.getByText("Benny the bunny learns to share")).toBeVisible();
  await page.getByRole("button", { name: "Add character" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Benny");
  await page.getByLabel("What they are").fill("Bunny");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Bunny · no voice yet")).toBeVisible();
  // Mindra draws characters where AI pictures are on; here they're off, so the card offers a picture of their own.
  await expect(page.getByRole("button", { name: "Draw a picture" })).toHaveCount(0);
  const card = page.getByRole("listitem").filter({ hasText: "Bunny · no voice yet" });
  await card.locator('input[type="file"]').setInputFiles({ name: "benny.png", mimeType: "image/png", buffer: Buffer.from(BENNY_PNG, "base64") });
  await expect(page.getByRole("img", { name: "Benny's picture" })).toBeVisible();
  await expect(card.getByRole("button", { name: "Upload another" })).toBeVisible();
  await page.getByRole("radio", { name: /Approve the final video only/ }).click();
  await expect(page.getByRole("radio", { name: /Approve the final video only/ })).toBeChecked();
  // It saves by itself a moment later.
  await expect(page.getByText("Saved as you go")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Bunny · no voice yet")).toBeVisible();
  await expect(page.getByRole("radio", { name: /Approve the final video only/ })).toBeChecked();
  // Without a character, More settings says where to add one, and the link opens the setup at its characters.
  await page.getByRole("button", { name: "Remove Benny" }).click();
  await expect(page.getByText("Bunny · no voice yet")).toBeHidden();
  await page.goto(page.url().replace("/setup", "/settings?step=content"));
  await page.getByRole("link", { name: "Add characters in the setup" }).click();
  await page.waitForURL(/\/setup#characters$/);
  await expect(page.getByRole("heading", { name: "Characters" })).toBeInViewport();
  await page.goto("/automations");
  await expect(page.getByText("Kids stories", { exact: false }).first()).toBeVisible();
  // A draft can be deleted from its card, after asking.
  await page.getByRole("button", { name: "Delete Kids stories" }).click();
  await page.getByRole("button", { name: "Delete automation" }).click();
  await expect(page.getByRole("heading", { name: "Run a faceless channel with Mindra" })).toBeVisible();
  await page.goto("/automations/approvals");
  await expect(page.getByText("Nothing to review")).toBeVisible();
});

test("start an automation from a YouTube channel's link", async ({ page }) => {
  const other = newPerson("automations-channel");
  await signUp(page, other);
  await page.goto("/automations/new");
  await expect(page.getByRole("heading", { name: "Start from a channel" })).toBeVisible();
  // A link that isn't a channel's is refused in words.
  await page.getByLabel("YouTube channel link").fill("https://example.com/somewhere");
  await page.getByRole("button", { name: "Read the channel" }).click();
  await expect(page.getByText("That isn't a YouTube channel's link.", { exact: false })).toBeVisible();
  // The stand-in YouTube's channel: what was found, and what will be set up (the stand-in writer suggests nothing,
  // so the length, shape and schedule come from the channel alone, and the page says so).
  await page.getByLabel("YouTube channel link").fill("https://www.youtube.com/@historytold");
  await page.getByRole("button", { name: "Read the channel" }).click();
  await expect(page.getByRole("heading", { name: /What Mindra found on\s+History Told/ })).toBeVisible();
  await expect(page.getByText("Its newest 12")).toBeVisible();
  await expect(page.getByText("6:10")).toBeVisible();
  await expect(page.getByText("A history story, part 12")).toBeVisible();
  await expect(page.getByText("AI writing isn't switched on", { exact: false })).toBeVisible();
  await expect(page.getByText("About 6 minutes, landscape (16:9)")).toBeVisible();
  await page.getByRole("button", { name: "Create the automation" }).click();
  await page.waitForURL(/\/automations\/[0-9a-f-]{36}\/setup/);
  await expect(page.getByRole("link", { name: "History Told" })).toHaveAttribute("href", "https://www.youtube.com/channel/UCstandin0000000000000001");
  await expect(page.getByLabel("Automation name")).toHaveValue("Like History Told");
  // Its days came from the channel: Mondays and Thursdays.
  await expect(page.getByRole("button", { name: "Mon", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Thu", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Wed", exact: true })).toHaveAttribute("aria-pressed", "false");
  await page.goto("/automations");
  await expect(page.getByText("Like History Told").first()).toBeVisible();
});
