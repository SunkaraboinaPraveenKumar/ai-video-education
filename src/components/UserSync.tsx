"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import axios from "axios";

export default function UserSync() {
  const { user, isLoaded, isSignedIn } = useUser();

  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      const syncUser = async () => {
        try {
          await axios.post("/api/user/sync", {
            email: user.primaryEmailAddress?.emailAddress,
            name: user.fullName || user.username || "User",
          });
        } catch (error) {
          console.error("Failed to sync user:", error);
        }
      };

      syncUser();
    }
  }, [isLoaded, isSignedIn, user]);

  return null;
}
