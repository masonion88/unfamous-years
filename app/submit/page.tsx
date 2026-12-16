import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SubmitIntro } from "@/components/SubmitIntro";
import { getActivePrompt } from "@/lib/feed";
import { SubmitBox } from "./SubmitForm";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Add yours · Unfamous Years",
  "Tell us one small thing you tried, anonymously. No account, and a real person reads every scrap before it goes on the pile.",
  "/submit",
);

export default async function SubmitPage({ searchParams }: PageProps<"/submit">) {
  const [{ prompt: fromPrompt }, prompt] = await Promise.all([searchParams, getActivePrompt()]);

  return (
    <>
      <PageHeader />
      <main className="page-main">
        <div className="submit-layout">
          <SubmitIntro prompt={prompt?.text} />
          <SubmitBox
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
            hasPrompt={Boolean(prompt)}
            answeringPrompt={Boolean(prompt) && fromPrompt === "1"}
          />
        </div>
      </main>
    </>
  );
}
