# Anı Kutusu - Wedding Memory Sharing Platform

Luxury wedding memory sharing platform built with Next.js 15, Supabase, and Tailwind CSS.

## Features

### For Guests
- Scan QR code or visit unique upload link
- Drag & drop photo/video upload
- Multi-file upload with progress bars
- Optional message/note per file
- Mobile-first responsive design
- Success animation after upload

### For Couples
- Private login with phone/password
- Personal dashboard with welcome message
- QR code display & PNG download
- Upload link with copy button
- Masonry gallery (photos/videos)
- Lightbox viewer for full-screen viewing
- Download single file
- Bulk download as ZIP
- Delete selected files
- Search/filter/sort uploads
- Storage usage display
- Expiration countdown (1 year)

### For Admin
- Secure admin login
- Create new couple accounts
- Auto-generate unique slug
- Auto-generate QR code
- View all couples list
- Delete couple accounts
- Storage usage per couple
- Expiration date tracking

## Tech Stack

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **Supabase** - Database, Auth, Storage
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **react-dropzone** - Drag & drop uploads
- **qrcode** - QR code generation
- **JSZip** - ZIP file creation
- **file-saver** - File downloads
- **sonner** - Toast notifications

## Project Structure

```
wedding-memories/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Landing page
│   ├── layout.tsx          # Root layout
│   ├── globals.css         # Global styles
│   ├── login/page.tsx      # Couple login
│   ├── admin-login/page.tsx # Admin login
│   ├── admin/page.tsx      # Admin dashboard
│   ├── dashboard/page.tsx  # Couple dashboard
│   └── upload/[slug]/      # Guest upload page
├── components/             # Reusable components
│   ├── navbar.tsx
│   ├── footer.tsx
│   ├── qr-code.tsx
│   └── masonry-grid.tsx
├── lib/                    # Utilities
│   ├── auth.ts             # Auth helpers
│   ├── utils.ts            # General utilities
│   └── supabase/           # Supabase clients
│       ├── client.ts
│       ├── server.ts
│       └── admin.ts
├── types/                  # TypeScript types
│   └── index.ts
├── schema.sql              # Database schema
├── middleware.ts           # Route protection
└── package.json
```

## Getting Started

### 1. Install Dependencies

```bash
cd wedding-memories
npm install
```

### 2. Setup Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor
3. Copy contents of `schema.sql`
4. Run the SQL to create tables, indexes, RLS policies, and storage bucket

### 3. Environment Variables

Create `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Get these from Supabase Dashboard > Project Settings > API.

### 4. Create Admin User

In Supabase SQL Editor, run:

```sql
INSERT INTO couples (bride_name, groom_name, phone, password_hash, slug, is_admin)
VALUES ('Admin', 'User', '+905551234567', 'your-admin-password', 'admin', true);
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Database Schema

### couples
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| bride_name | text | Bride's name |
| groom_name | text | Groom's name |
| phone | text | Login phone number |
| password_hash | text | Plain password (use bcrypt in production) |
| slug | text | Unique URL slug |
| wedding_date | date | Optional wedding date |
| expires_at | timestamptz | Auto 1 year from creation |
| is_admin | boolean | Admin flag |
| storage_used | bigint | Total storage in bytes |

### uploads
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| couple_id | uuid | Foreign key to couples |
| file_url | text | Public URL |
| file_type | text | 'image' or 'video' |
| file_name | text | Original filename |
| file_size | bigint | Size in bytes |
| note | text | Optional guest note |
| created_at | timestamptz | Upload timestamp |

## Security Features

- Row Level Security (RLS) on all tables
- Couples can only see their own uploads
- Public can only upload (not read) via slug
- Admin has full access
- Auto-cleanup of expired data
- Secure file storage in Supabase

## Design System

### Colors
- White: `#FFFFFF`
- Cream: `#FAF7F2`
- Soft Gold: `#D4AF37`
- Black: `#1A1A1A`
- Gray: `#6B6B6B`

### Typography
- Headings: Playfair Display (serif)
- Body: Inter (sans-serif)

### Features
- Glassmorphism cards
- Soft shadows
- Gradient gold accents
- Smooth animations
- Responsive design

## Production Deployment

### Build
```bash
npm run build
```

### Environment Setup
1. Set all environment variables in hosting platform
2. Ensure Supabase project is on paid plan for production
3. Configure custom domain if needed
4. Set up email notifications (optional)

### Recommended Hosting
- Vercel (optimal for Next.js)
- Netlify
- Self-hosted with Docker

## License

MIT License - feel free to use for personal or commercial projects.

## Support

For questions or issues, please contact the developer.


