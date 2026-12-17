# App Store Connect: every field, in the order the user meets them

Give the user copy-paste text with character limits checked (`python3 -c "print(len('...'))"`).

## Create the app record
Go to **Apps → + → New App** and fill in:
- Platform: iOS
- Name (30 max)
- Primary language
- Bundle ID: the same as `appId`
- SKU: any short slug

## Version page (iOS App 1.0)
| Field | Limit | Guidance |
|---|---|---|
| Screenshots | 1–10 per slot | iPhone slots only for an iPhone-only app. Upload in story order. |
| Promotional text | 170 | One punchy line with real numbers. Editable without review. |
| Description | 4000 | **Short wins.** Only about 2–3 lines show before "more". Hook line, 5–6 bullets, then a closer such as "Plays offline. No account, no ads." Only claims you've verified. |
| Keywords | 100, comma-separated, no spaces after commas | Generic genre words. No competitor names, no words already in the app name. |
| Support URL | | A page with contact info, not the app itself. |
| Copyright | | "2026 Studio Name". A trading name is fine here, even on an Individual account. |
| Build | | Pick the newest *processed* build. Icon and content come from it. |

## App Information
- **Privacy policy URL** (required).
- **Category:** e.g. Games → Racing.
- **Age rating:** the questionnaire is required before you can submit. Typical answers for a cartoon arcade game:

| Question | Answer |
|---|---|
| Cartoon or Fantasy Violence | Infrequent/Mild |
| Guns or Other Weapons | Infrequent/Mild if there are any cartoon bombs, rockets or rays; otherwise None |
| Realistic or graphic violence, horror, sexual content, profanity, drugs, medical, gambling, contests | None |
| Unrestricted Web Access | No |
| User-Generated Content | Yes if typed nicknames are public (this tends to push the rating to 13+) |
| Messaging and Chat | No unless there's chat |
| Advertising | Honest answer (No for a clean app) |
| Parental Controls, Age Assurance | No |
| Made for Kids | No (the Kids category has much stricter rules) |

Explain that a higher rating never causes a rejection. To reach 9+, remove typed names (generated names only) in an update.

## App Privacy (data types)
Base it on what the build *actually sends*: read the analytics payload and the leaderboard calls. A typical no-account game:

| Data type | Purpose | Linked to the user? | Used for tracking? |
|---|---|---|---|
| Identifiers → User ID (leaderboard nickname) | App Functionality | No | No |
| User Content → Gameplay Content (scores) | App Functionality | No | No |
| Usage Data → Product Interaction (anonymous counters) | Analytics | No | No |

Leave out:
- **Live multiplayer data** relayed but not stored, which doesn't count as collected
- **Apple's own crash reports**
- **Anything optional and infrequent** that meets Apple's optional-disclosure rules

If you add an error reporter later, add Diagnostics → Crash Data.

## Pricing and Availability
- **Price:** Free (0.00). Free with no in-app purchases needs no Paid Apps agreement or banking.
- **Untick Apple Silicon Mac and Apple Vision Pro** unless tested.

## Game Center
Leave it off unless the game really integrates GameKit. Switched on with nothing behind it, it looks like a broken feature.

## App Review Information
- **Sign-in required:** No (if there are no accounts).
- **Contact:** name, phone and the public support email.
- **Notes template:**
```
<App> is a <genre> game. No account or sign-in is needed, and <it plays fully offline>.

Getting started: tap <MAIN BUTTON> on the home screen. <One line of controls>.

To see all content quickly: <cheat / unlock path, e.g. "open Settings and tap Sound 10 times to unlock every level">.

Online play (<menu path>) connects two or more devices. A second device joins by <QR code / room code>. It needs an internet connection.

<If public nicknames:> Nicknames are random by default. Offensive names are blocked, and players can report a name from <screen> (opens an email to <support email>). Privacy policy and support links are in Settings.

The app has no ads, no in-app purchases and no tracking.
```

## Submit
1. Select the new build.
2. Export compliance: "None of the algorithms" (or it's skipped when `ITSAppUsesNonExemptEncryption` is NO).
3. Click **Add for Review → Submit to App Review**.

First reviews usually come back in 24–48 hours. On a rejection, ask the user to paste Apple's exact message, then fix it or reply in Resolution Center.

## Developer name
For an Individual account, the seller name is the person's legal name. To show a studio name, the user needs a registered company and a D-U-N-S number, then asks Apple to convert to an Organisation. Existing apps carry over. Meanwhile, use the studio name in Copyright, on the support and privacy pages, and as the Google Play developer name.
