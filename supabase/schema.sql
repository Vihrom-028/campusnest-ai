-- CampusNest AI & RoomieFit AI PostgreSQL Database Schema for Supabase

-- 1. Create students table
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    college TEXT NOT NULL,
    branch TEXT,
    year TEXT,
    budget INTEGER DEFAULT 5000,
    lifestyle_preferences JSONB DEFAULT '{}'::jsonb,
    interests TEXT[] DEFAULT '{}',
    languages TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create roomiefit_responses table
CREATE TABLE IF NOT EXISTS public.roomiefit_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    answers JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create compatibility_reports table
CREATE TABLE IF NOT EXISTS public.compatibility_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    matched_student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
    compatibility_score INTEGER NOT NULL CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
    strengths TEXT[] NOT NULL DEFAULT '{}',
    possible_issues TEXT[] NOT NULL DEFAULT '{}',
    suggestions TEXT[] NOT NULL DEFAULT '{}',
    overall_recommendation TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create listings table
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    college_tags TEXT[] DEFAULT '{}',
    address TEXT NOT NULL,
    price INTEGER NOT NULL,
    amenities TEXT[] DEFAULT '{}',
    distance_km NUMERIC(4,1) DEFAULT 1.0,
    rating NUMERIC(3,2) DEFAULT 4.5,
    images TEXT[] DEFAULT '{}',
    availability TEXT DEFAULT 'Available',
    is_demo_data BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create bookmarks table
CREATE TABLE IF NOT EXISTS public.bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_student_listing UNIQUE (student_id, listing_id)
);

-- 6. Create booking_requests table
CREATE TABLE IF NOT EXISTS public.booking_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    move_in_date DATE DEFAULT CURRENT_DATE,
    message TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roomiefit_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compatibility_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Listings: Public read for everyone
CREATE POLICY "Allow public read on listings" 
ON public.listings FOR SELECT USING (true);

-- Students: Authenticated users can read all student profiles for roommate discovery
CREATE POLICY "Allow authenticated read on students" 
ON public.students FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow student write own profile" 
ON public.students FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow student update own profile" 
ON public.students FOR UPDATE USING (auth.uid() = id);

-- RoomieFit Responses: Student access only
CREATE POLICY "Student roomiefit read" 
ON public.roomiefit_responses FOR SELECT TO authenticated USING (auth.uid() = student_id);

CREATE POLICY "Student roomiefit insert" 
ON public.roomiefit_responses FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Student roomiefit update" 
ON public.roomiefit_responses FOR UPDATE TO authenticated USING (auth.uid() = student_id);

-- Compatibility Reports: Read own reports
CREATE POLICY "Student compatibility report read" 
ON public.compatibility_reports FOR SELECT TO authenticated 
USING (auth.uid() = student_id OR auth.uid() = matched_student_id);

CREATE POLICY "Student compatibility report insert" 
ON public.compatibility_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);

-- Bookmarks: Student access only
CREATE POLICY "Student bookmarks all" 
ON public.bookmarks FOR ALL TO authenticated USING (auth.uid() = student_id);

-- Booking Requests: Student access only
CREATE POLICY "Student booking requests read" 
ON public.booking_requests FOR SELECT TO authenticated USING (auth.uid() = student_id);

CREATE POLICY "Student booking requests insert" 
ON public.booking_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);
