import type { Metadata } from "next";
import { ActionForm } from "@/components/ActionForm";
import { FormBox } from "@/components/FormBox";
import { PageHeader } from "@/components/PageHeader";
import { signIn } from "../actions";

export const metadata: Metadata = {
  title: "Admin sign in · Unfamous Years",
  description: "Sign in to moderate Unfamous Years.",
  robots: { index: false },
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  const { denied } = await searchParams;

  return (
    <>
      <PageHeader />
      <main className="page-main">
        <div className="message">
          <h1 className="message-heading">Admin</h1>
          {denied && (
            <p className="notice notice-error">
              This account isn&apos;t the admin.
            </p>
          )}
          <FormBox>
            <ActionForm action={signIn}>
              <div className="form-field">
                <label htmlFor="email" className="field-label">
                  Email
                </label>
                <input
                  className="input"
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="password" className="field-label">
                  Password
                </label>
                <input
                  className="input"
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>
              <button type="submit" className="button-primary">
                Sign in
              </button>
            </ActionForm>
          </FormBox>
        </div>
      </main>
    </>
  );
}
