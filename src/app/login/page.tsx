import { AuthLayout } from "@/components/AuthLayout";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthLayout
      title="Welcome back"
      text="Log in with your university email. Students, counsellors and administrators all use this page."
      switchHref="/signup"
      switchLabel="Sign up"
    >
      <LoginForm next={next ?? ""} />
    </AuthLayout>
  );
}
