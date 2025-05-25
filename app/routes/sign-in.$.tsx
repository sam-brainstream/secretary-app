import { cancel, onUrl, start } from "@fabianlars/tauri-plugin-oauth";
import { Mail } from "lucide-react";
import logo from "public/logo.webp";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input copy";
import { Label } from "~/components/ui/label";
import { supabase } from "~/lib/auth/supabaseClient";
import {
  getPersistentValue,
  PersistentKeys,
  setPersistentValue,
  initializeDefaultSettings,
} from "~/lib/persistent-storage";
import { checkUserExists, createUser } from "~/services/backend/user-service";

export default function SignInPage() {
  const navigate = useNavigate();

  const [port, setPort] = useState(0);
  const [email, setEmail] = useState("");
  const [statusText, setStatusText] = useState("Get Login Link");
  const [isServerOn, setIsServerOn] = useState(false);
  const isInitialized = useRef(false); // Ref to track initialization

  function getLocalHostUrl(port: number) {
    return `http://localhost:${port}`;
  }

  const handleOtpLogin = async () => {
    setPersistentValue(PersistentKeys.UserEmail, email);
    setStatusText("...");
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: getLocalHostUrl(port) },
    });
    if (error) {
      if (error.code === "validation_failed") {
        setStatusText("Invalid email format.");
      } else {
        setStatusText("Error sending email code.");
      }
    } else {
      setStatusText("Check your email for the link!");
    }
  };

  async function startOAuthFlow() {
    if (isServerOn || isInitialized.current) return; // Check both server status and initialization

    try {
      const startPort = await start({
        ports: [8443, 8444, 8445, 8446, 8447, 8448],
      }).then((startPort) => {
        console.log(`OAuth server started on port ${startPort}`);
        return startPort;
      });
      setPort(startPort);
      setIsServerOn(true);
      isInitialized.current = true; // Mark as initialized

      // Set up listeners for OAuth results
      await onUrl(async (url) => {
        console.log("Received OAuth URL:", url);
        const urlParams = new URLSearchParams(new URL(url).search);
        const code = urlParams.get("code");
        if (code) {
          try {
            const { data, error } = await supabase.auth.exchangeCodeForSession(
              code
            );
            // Grabbing the user object to see if there is a user.
            if (error) {
              console.error("Error exchanging code for session:", error);
              setStatusText("Failed to sign in.");
            } else {
              const userExists = await checkUserExists(
                data.session.access_token
              );
              if (!userExists) {
                await createUser(
                  "First",
                  "Last",
                  data.user.id,
                  data.user.email || "",
                  data.session.access_token
                );
                
                // Initialize default settings for new users
                await initializeDefaultSettings();
              } else {
                // Check if settings need to be initialized for existing users
                // This ensures settings are initialized even for existing users
                await initializeDefaultSettings();
              }
              
              setStatusText("Signing in...");
              stopOAuthServer();
              navigate("/");
            }
          } catch (exchangeError) {
            console.error("Error during OAuth code exchange:", exchangeError);
            setStatusText("An unexpected error occurred.");
          }
        } else {
          console.error("No code found in the URL.");
          setStatusText("Invalid OAuth response.");
        }
      });
    } catch (error) {
      console.error("Error starting OAuth server:", error);
    }
  }

  async function stopOAuthServer() {
    await cancel(port);
    setIsServerOn(false); // Reset server status
  }

  useEffect(() => {
    if (!isInitialized.current) {
      startOAuthFlow(); // Call the function directly
      isInitialized.current = true; // Mark as initialized
    }
  }, []); // Empty dependency array to ensure it runs only once

  useEffect(() => {
    const fetchAndSetEmail = async () => {
      if (!email) {
        try {
          const storedEmail = await getPersistentValue(
            PersistentKeys.UserEmail
          );
          if (storedEmail) {
            setEmail(storedEmail);
          }
        } catch (error) {
          console.error("Failed to retrieve persistent email:", error);
        }
      }
    };
    fetchAndSetEmail();
  }, []);

  return (
    <div className="flex justify-center items-center flex-col h-screen bg-gray-50 p-6">
      <div className="bg-white shadow-md rounded-lg p-8 max-w-md w-full">
        <div className="flex justify-center">
          <img src={logo} className="w-24 pb-6" />
        </div>
        <h1 className="font-bold text-4xl text-center mb-4 text-black">
          Sign in to Secretary
        </h1>
        <p className="text-md text-gray-500 text-center mb-6">
          Use your email to log into your account.
        </p>
        <div className="flex flex-col gap-y-4">
          <Label className="text-gray-700">Email</Label>
          <Input
            className="border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setPersistentValue(PersistentKeys.UserEmail, e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleOtpLogin();
              }
            }}
          />

          <Button
            className="font-semibold py-2 rounded-md transition duration-300"
            onClick={handleOtpLogin}
          >
            <Mail />

            {statusText}
          </Button>
        </div>
      </div>
    </div>
  );
}
