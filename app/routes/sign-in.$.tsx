import { SignIn } from "@clerk/remix";

export default function SignInPage() {
  return (
    <div className="flex justify-center items-center flex-col translate-y-1/4">
      <SignIn />
    </div>
  );
}
