import { useAuth } from "@/contexts/AuthContext";
import { sanityClient } from "@/lib/sanity";
import { useEffect, useState } from "react";

export interface UserCollege {
  _id: string;
  name: string;
  emailDomain: string;
}

export function useUserCollege() {
  const { user } = useAuth();
  const [college, setCollege] = useState<UserCollege | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      setCollege(null);
      return;
    }

    const fetchUserCollege = async () => {
      try {
        setLoading(true);
        setError(null);

        const query = `*[_type == "userProfile" && uid == $uid][0] {
          college->{
            _id,
            name,
            emailDomain
          }
        }`;

        const result = await sanityClient.fetch(query, { uid: user.uid });
        console.log("User college result:", result?.college);
        setCollege(result?.college || null);

        if (!result?.college) {
          console.warn(
            "No college found for user. User may need to complete profile.",
          );
        }
      } catch (err) {
        console.error("Error fetching user college:", err);
        setError(err instanceof Error ? err.message : "Failed to load college");
      } finally {
        setLoading(false);
      }
    };

    fetchUserCollege();
  }, [user?.uid]);

  return { college, loading, error };
}
