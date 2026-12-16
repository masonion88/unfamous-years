"use client";

import type { ActionState } from "@/app/admin/actions";
import { DeleteStoryButton } from "@/components/DeleteStoryButton";
import { storyName } from "@/lib/stories";

// Stands in for the deleteStory server action: nothing is sent anywhere.
async function previewDelete(): Promise<ActionState> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { ok: "Preview: nothing was sent. On /admin the card disappears." };
}

const samples = [
  { id: "preview-delete-numbered", catalog_no: 12, what_tried: "Learned three chords on a borrowed ukulele." },
  {
    id: "preview-delete-pending",
    catalog_no: null,
    what_tried: "Signed up for a pottery class, went twice, and kept the lopsided bowl.",
  },
];

/** The admin's two-step "Delete permanently", on sample cards. */
export function DemoDelete() {
  return (
    <ul className="admin-list admin-grid">
      {samples.map((story) => (
        <li key={story.id} className="admin-card">
          <p className="admin-text">{story.what_tried}</p>
          <DeleteStoryButton id={story.id} name={storyName(story)} action={previewDelete} />
        </li>
      ))}
    </ul>
  );
}
