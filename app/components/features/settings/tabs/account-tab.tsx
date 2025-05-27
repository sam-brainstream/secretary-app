import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { useAuth } from "~/stores/use-auth";
import SaveButton from "../save-button";
import { useEffect, useState } from "react";
import { getUser, updateUser } from "~/services/backend/user-service";
import { useMutation, useQuery } from "@tanstack/react-query";

interface props {}

export default function AccountTab({}: props) {
  const { user, accessToken } = useAuth();
  const { data: userData } = useQuery({
    queryKey: ["userObject", accessToken],
    queryFn: () => getUser(user?.id || "", accessToken || ""),
    enabled: !!accessToken && !!user,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [firstName, setFirstName] = useState(userData?.first_name);
  const [initialFirstName, setInitialFirstName] = useState(
    userData?.first_name
  );
  const [lastName, setLastName] = useState(userData?.last_name);
  const [initialLastName, setInitialLastName] = useState(userData?.last_name);
  const [firstNameError, setFirstNameError] = useState("");
  const [lastNameError, setLastNameError] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      updateUser(
        {
          first_name: firstName,
          last_name: lastName,
        },
        user?.id || "",
        accessToken || ""
      ),
  });

  useEffect(() => {
    if (userData) {
      setFirstName(userData.first_name);
      setLastName(userData.last_name);
      setIsLoading(false);
      setInitialFirstName(userData.first_name);
      setInitialLastName(userData.last_name);

      // Set validation errors for empty fields
      if (!userData.first_name || userData.first_name.trim() === "") {
        setFirstNameError("First name cannot be empty");
      }
      if (!userData.last_name || userData.last_name.trim() === "") {
        setLastNameError("Last name cannot be empty");
      }
    }
  }, [userData]);

  return (
    <>
      <div className="flex flex-row gap-4">
        <div className="space-y-1 w-1/2">
          <Label htmlFor="name">First Name</Label>
          <Input
            id="name"
            disabled={isLoading}
            defaultValue={firstName}
            value={firstName}
            maxLength={25}
            onChange={(e) => {
              const value = e.target.value;
              const isValid = /^[A-Za-z-]*$/.test(value);
              if (isValid) {
                setFirstName(value);
                if (value.trim() === "") {
                  setFirstNameError("First name cannot be empty");
                } else {
                  setFirstNameError("");
                }
              } else {
                setFirstNameError(
                  "First name can only contain letters or hyphens"
                );
              }
            }}
            aria-invalid={!!firstNameError}
          />
          {firstNameError && (
            <p className="text-sm text-red-500">{firstNameError}</p>
          )}
        </div>
        <div className="space-y-1 w-1/2">
          <Label htmlFor="username">Last Name</Label>
          <Input
            id="username"
            disabled={isLoading}
            defaultValue={lastName}
            maxLength={25}
            value={lastName}
            onChange={(e) => {
              const value = e.target.value;
              const isValid = /^[A-Za-z-]*$/.test(value);
              if (isValid) {
                setLastName(value);
                if (value.trim() === "") {
                  setLastNameError("Last name cannot be empty");
                } else {
                  setLastNameError("");
                }
              } else {
                setLastNameError(
                  "Last name can only contain letters or hyphens"
                );
              }
            }}
            aria-invalid={!!lastNameError}
          />
          {lastNameError && (
            <p className="text-sm text-red-500">{lastNameError}</p>
          )}
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="email">Email</Label>
        <Input id="email" disabled defaultValue={user?.email || ""} />
      </div>
      <div className="flex justify-end mt-4">
        <SaveButton
          disabled={
            (firstName === initialFirstName && lastName === initialLastName) ||
            !!firstNameError ||
            !!lastNameError ||
            !firstName?.trim() ||
            !lastName?.trim()
          }
          saveMethod={async () => {
            mutation.mutate();
          }}
        />
      </div>
    </>
  );
}
