import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { checkRateLimit } from "@/lib/rate-limit";

const JWT_SYNC_INTERVAL_MS = 60_000; // Re-validate subscription & sessionVersion every 60s

async function resolveOnboardingStep(dbUser) {
  if (!dbUser) return "profile";
  if (dbUser.profileSetupCompleted || dbUser.onboardingStep === "done") {
    return "done";
  }

  const [profile, projectCount] = await Promise.all([
    Profile.findOne({ userId: dbUser._id }).select(
      "bio location avatarUrl socialLinks"
    ),
    Project.countDocuments({ userId: dbUser._id }),
  ]);

  if (projectCount > 0) {
    return "done";
  }
  if (
    dbUser.onboardingStep === "project" ||
    (profile?.socialLinks && profile.socialLinks.length > 0)
  ) {
    return "project";
  }
  if (dbUser.onboardingStep === "social") {
    return "social";
  }
  const hasProfileBasics = Boolean(
    profile?.bio?.trim() ||
      profile?.location?.trim() ||
      profile?.avatarUrl?.trim()
  );
  return hasProfileBasics ? "social" : "profile";
}

async function verifyGithubEmailOwnership(accessToken, targetEmail) {
  if (!accessToken || !targetEmail) return false;
  try {
    const res = await fetch("https://api.github.com/user/emails", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "Pagebuild-Auth",
      },
    });
    if (!res.ok) return false;
    const emails = await res.json();
    if (!Array.isArray(emails)) return false;
    return emails.some(
      (entry) =>
        String(entry?.email || "").toLowerCase().trim() === targetEmail &&
        entry?.verified === true
    );
  } catch {
    return false;
  }
}

const providers = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const cleanEmail = String(credentials?.email || "")
        .toLowerCase()
        .trim();
      const rawPassword = String(credentials?.password || "");

      if (!cleanEmail || !rawPassword || rawPassword.length > 128) {
        return null;
      }

      const rl = checkRateLimit(`login:${cleanEmail}`, {
        limit: 10,
        windowMs: 15 * 60_000,
      });
      if (!rl.allowed) {
        return null;
      }

      await connectDB();
      const user = await User.findOne({ email: cleanEmail });

      if (!user) {
        return null;
      }

      if (!user.passwordHash) {
        if (user.provider === "google") {
          throw new Error("OAUTH_GOOGLE");
        }
        if (user.provider === "github") {
          throw new Error("OAUTH_GITHUB");
        }
        return null;
      }

      const valid = await bcrypt.compare(rawPassword, user.passwordHash);
      if (!valid) {
        return null;
      }

      const onboardingStep = await resolveOnboardingStep(user);

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image || "",
        username: user.username || null,
        sessionVersion: user.sessionVersion || 0,
        profileSetupCompleted: onboardingStep === "done",
        onboardingStep,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    })
  );
}

export const authOptions = {
  providers,
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
    newUser: "/claim",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" || account?.provider === "github") {
        const email = user.email?.toLowerCase().trim();
        if (!email) return false;

        if (account.provider === "google" && profile?.email_verified !== true) {
          return false;
        }
        if (account.provider === "github") {
          const verified = await verifyGithubEmailOwnership(
            account.access_token,
            email
          );
          if (!verified) return false;
        }

        await connectDB();
        let dbUser = await User.findOne({ email });
        if (!dbUser) {
          dbUser = await User.create({
            name: user.name || email.split("@")[0],
            email,
            emailVerified: new Date(),
            image: user.image || "",
            provider: account.provider,
          });
        } else if (!dbUser.emailVerified) {
          // Prevent pre-account takeover: clear any unverified pre-registered passwordHash and rotate sessionVersion
          dbUser.passwordHash = null;
          dbUser.emailVerified = new Date();
          dbUser.sessionVersion = (dbUser.sessionVersion || 0) + 1;
          if (!dbUser.image && user.image) dbUser.image = user.image;
          await dbUser.save();
        }

        user.id = dbUser._id.toString();
        user.username = dbUser.username || null;
        user.sessionVersion = dbUser.sessionVersion || 0;
        const onboardingStep = await resolveOnboardingStep(dbUser);
        user.onboardingStep = onboardingStep;
        user.profileSetupCompleted = onboardingStep === "done";
      }
      return true;
    },

    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.username = user.username || null;
        token.sessionVersion = Number(user.sessionVersion || 0);
        token.onboardingStep = user.onboardingStep || "profile";
        token.profileSetupCompleted = Boolean(user.profileSetupCompleted);
        token.lastSyncedAt = Date.now();
      }

      const isStale =
        !token.lastSyncedAt ||
        Date.now() - token.lastSyncedAt > JWT_SYNC_INTERVAL_MS;

      if (
        token.id &&
        (trigger === "update" || isStale || token.onboardingStep !== "done")
      ) {
        try {
          await connectDB();
          const dbUser = await User.collection.findOne(
            { _id: new User.base.Types.ObjectId(token.id) },
            {
              projection: {
                name: 1,
                image: 1,
                username: 1,
                sessionVersion: 1,
                profileSetupCompleted: 1,
                onboardingStep: 1,
              },
            }
          );
          if (!dbUser) {
            return {};
          }
          if (
            Number(dbUser.sessionVersion || 0) !==
            Number(token.sessionVersion || 0)
          ) {
            return {};
          }
          token.name = dbUser.name;
          token.picture = dbUser.image || token.picture;
          token.username = dbUser.username || null;
          const onboardingStep = await resolveOnboardingStep(dbUser);
          token.onboardingStep = onboardingStep;
          token.profileSetupCompleted = onboardingStep === "done";
          token.lastSyncedAt = Date.now();
        } catch {
          // Keep existing token values if DB is temporarily unreachable
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (!token?.id) {
        return null;
      }
      if (session.user) {
        session.user.id = token.id;
        session.user.username = token.username || null;
        session.user.sessionVersion = Number(token.sessionVersion || 0);
        session.user.onboardingStep = token.onboardingStep || "profile";
        session.user.profileSetupCompleted = Boolean(
          token.profileSetupCompleted
        );
      }
      return session;
    },
  },
};
