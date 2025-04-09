import { SignIn } from "@clerk/react-router";

export default function SignInPage() {
  return (
    <div className="flex justify-center items-center flex-col translate-y-1/4">
      <SignIn />
    </div>
  );
}
