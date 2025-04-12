// ClerkProvider.tsx
import React, { useEffect, useState } from "react";
import env from "env";

const clerk = new Clerk(env.VITE_CLERK_PUBLISHABLE_KEY);

export const ClerkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [jwt, setJwt] = useState<string | null>(null);

  useEffect(() => {
    // Initialize Clerk
    const initializeClerk = async () => {
      await clerk.load();
      // Optionally, check if the user is already signed in
      const session = clerk.session;
      const token = await session?.getToken();
      if (session) {
        setJwt(token || "");
      }
    };

    initializeClerk();
  }, []);

  const loginUser = async (email: string, password: string) => {
    try {
      const signIn = await clerk.signIn.create({
        identifier: email,
        password: password,
      });

      if (signIn.status === "complete") {
        setJwt(signIn.session.idToken);
      }
    } catch (error) {
      console.error("Error signing in:", error);
    }
  };

  return <>{children}</>;
};
