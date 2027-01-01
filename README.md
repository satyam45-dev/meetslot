# MeetSlot

A small scheduling app, like Calendly. A host sets when they are free and shares a link. A guest opens the link, sees the free times in their own timezone and books one. Guests don't need an account.

**Live app:** https://meetslot-kappa.vercel.app

**Book a meeting with me:** https://meetslot-kappa.vercel.app/satyam

![MeetSlot landing page](docs/landing.png)

## What it does

- Hosts set weekly hours and a minimum notice, create events and share one link.
- Guests book a time, and can move or cancel it later from a private link.
- Hosts see their upcoming, past and cancelled meetings.
- Hosts can connect Google Calendar to hide busy times and send invites with a Meet link. This is optional.

**Built with** Next.js, TypeScript, Tailwind CSS, shadcn/ui, Clerk, Prisma and Postgres.

## Try the live app

### Book a meeting with me

This is my own booking page, with an intro call you can book: **https://meetslot-kappa.vercel.app/satyam**

1. Open the link and choose **intro call**. You don't need to sign in.
2. Pick a time. Times are shown in your timezone.
3. Enter your name and email, and click **Book meeting**.

The meeting is booked right away. You then get a calendar invite by email, sent from my Google account, with a Google Meet link. The confirmation page also has a link to move or cancel the meeting.

### Create your own page

1. Open https://meetslot-kappa.vercel.app and click **Sign in**.
2. Continue with any Google account. You can also sign up with an email and password.
3. Choose a username and timezone.
4. Save your hours under **Availability**, then create an event.
5. Share your link, or open it in a private window to book a time as a guest.

## How to run it

This is only for running your own copy. You need Node.js 24, Docker, and API keys from a free [Clerk](https://dashboard.clerk.com) app, which handles the sign-in.

**1. Get the code**

```bash
git clone https://github.com/satyam45-dev/meetslot.git
cd meetslot
npm install
cp .env.example .env
```

**2. Start a database**

```bash
docker run -d --name meetslot-db -p 5432:5432 \
  -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=meetslot postgres:17-alpine
```

**3. Fill in `.env`**

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | From the API keys page in Clerk |
| `CLERK_SECRET_KEY` | From the API keys page in Clerk |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/meetslot` |
| `DATABASE_URL_UNPOOLED` | The same URL |

If you use [Neon](https://neon.tech) instead of Docker, put the pooled URL in the first one and the direct URL in the second.

**4. Create the tables and start the app**

```bash
npx prisma migrate deploy
npm run dev
```

Open http://localhost:3000.

Google Calendar is optional. To use it, turn on the Google Calendar API in Google Cloud and add your OAuth credentials to the Google connection in Clerk.

## How it works

The pages and the API are one Next.js app. Clerk handles sign-in for hosts, and Postgres stores the data:

| Table | What it stores |
| --- | --- |
| `User` | A host, with their link and timezone |
| `Event` | A type of meeting guests can book, like a 30-minute intro call |
| `Availability`, `DayAvailability` | The host's minimum notice, and open hours for each weekday |
| `Booking` | One meeting, with the guest's details and its start and end time |

When a guest books, the server works out the free times again, checks that the chosen time is one of them, and saves the booking. The booking page uses the same code, so guests only see times that the server will accept.

## Main decisions

### Two guests can't book the same time

Two guests can open the same free time and click **Book** together. So each booking is checked twice:

1. **In the app:** the time must still be in the list of free times.
2. **In the database:** a Postgres rule (an exclusion constraint) refuses a booking that overlaps with another one of the same host.

If both guests pass the first check at the same moment, the database saves one booking and refuses the other. That guest is asked to choose another time.

The rule compares the whole meeting, not just the start time. So a 60-minute meeting at 9:00 also blocks a 30-minute one at 9:30. In a local test with 20 requests at once for one time, 1 was booked and 19 were refused.

### Times work across timezones

Bookings are saved in UTC and shown in each person's own timezone. Weekly hours are saved as clock times with the host's timezone name, like `America/New_York`. So 9:00 AM stays 9:00 AM when the clocks change.

### Free times are not stored

They are worked out from the host's hours and bookings each time the page opens, so they can't go out of date.

### Guests don't sign in

This makes booking quick. They get a private link with a random id to move or cancel the meeting. Anyone who has that link can change the meeting.

### Google Calendar can fail without losing a booking

The booking is saved first and sent to Google after that.

### Choices where the assignment was open

- Guests can book up to 30 days ahead.
- Cancelled meetings are kept, so the host can still see them.
- An event that has been booked can't be deleted, only hidden from the host's page.

## What doesn't work yet

- No emails are sent unless the host connects Google Calendar. There are no reminders.
- A host can set only one block of hours per day, so there is no lunch break.
- There are no automated tests.

## AI tools and references

**AI tools**

I used **Claude** for:

- The UI and UX.
- Help with the double-booking protection described above.

Most of the logic and the rest of the code is written by hand.

**References**

- [Meetings Calendar: Database Schema Design](https://medium.com/javarevisited/meetings-calendar-database-schema-design-2ff2f392b8c7), for the database design
- Started from `create-next-app`, with base components from [shadcn/ui](https://ui.shadcn.com)
