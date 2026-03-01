import { useAuth } from "@/contexts/AuthContext";
import { sanityClient, updateUserProfile } from "@/lib/sanity";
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
        let userCollege = result?.college || null;

        if (!userCollege && user.email) {
          console.warn("No college found in profile. Attempting to match by email domain...");
          // Extract the email domain
          const emailDomain = user.email.substring(user.email.lastIndexOf('@')).toLowerCase();

          if (emailDomain) {
            const collegeQuery = `*[_type == "college" && emailDomain == $domain && isActive == true][0] {
              _id,
              name,
              emailDomain
            }`;

            const matchedCollege = await sanityClient.fetch(collegeQuery, { domain: emailDomain });

            if (matchedCollege) {
              console.log("Successfully found college by email domain:", matchedCollege.name);
              userCollege = matchedCollege;

              // Permanently fix the user's profile by saving the college reference
              try {
                await updateUserProfile(user.uid, {
                  college: {
                    _type: "reference",
                    _ref: matchedCollege._id
                  }
                });
                console.log("Permanently attached college to user profile:", matchedCollege._id);
              } catch (updateErr) {
                console.warn("Failed to update user profile with fallback college:", updateErr);
              }
            }
          }
        }

        console.log("Final User college result:", userCollege);
        setCollege(userCollege);

        if (!userCollege) {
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
