import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { findByGoogleId, createGoogleUser } from "../models/User.js";

if (process.env.GOOGLE_CLIENT_ID) {
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "https://api.alkissanfoods.com/api/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await findByGoogleId(profile.id);

        if (!user) {
          user = await createGoogleUser({
            firstName: profile.name.givenName,
            lastName: profile.name.familyName,
            email: profile.emails[0].value,
            googleId: profile.id,
          });
        }

        // keep the Google name and picture for the login token (profile page shows them)
        if (user) user = { ...user, displayName: profile.displayName, picture: profile.photos?.[0]?.value || "" };
        done(null, user);
      } catch (err) {
        done(err, null);
      }
    }
  )
);
} else {
  console.warn("⚠️ GOOGLE_CLIENT_ID not set: Google login is off until it is added.");
}
