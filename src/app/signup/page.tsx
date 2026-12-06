import { AuthLayout } from "@/components/AuthLayout";
import { SignupForm } from "./SignupForm";

export default function SignupPage() {
  return (
    <AuthLayout
      title="Create your account"
      text="Already added by the university? Use your university email and student ID to activate your account. Counsellor accounts are created by the Counselling Unit."
      switchHref="/login"
      switchLabel="Log in"
      wide
    >
      <SignupForm />
    </AuthLayout>
  );
}
