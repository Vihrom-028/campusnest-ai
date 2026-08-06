'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { MOCK_STUDENTS } from '@/lib/mockData';

const AuthContext = createContext({
  user: null,
  studentProfile: null,
  loading: true,
  signUp: async () => {},
  signIn: async () => {},
  signOut: async () => {},
  updateProfile: async () => {},
  isDemoUser: false,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemoUser, setIsDemoUser] = useState(false);

  useEffect(() => {
    // Check initial auth state
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
          fetchStudentProfile(session.user.id);
        } else {
          checkLocalDemoSession();
        }
      });

      const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          fetchStudentProfile(session.user.id);
        } else {
          setUser(null);
          setStudentProfile(null);
          checkLocalDemoSession();
        }
      });

      return () => {
        authListener.subscription.unsubscribe();
      };
    } else {
      checkLocalDemoSession();
    }
  }, []);

  const checkLocalDemoSession = () => {
    try {
      const savedUser = localStorage.getItem('campusnest_demo_user');
      const savedProfile = localStorage.getItem('campusnest_demo_profile');
      if (savedUser && savedProfile) {
        setUser(JSON.parse(savedUser));
        setStudentProfile(JSON.parse(savedProfile));
        setIsDemoUser(true);
      } else {
        setUser(null);
        setStudentProfile(null);
        setIsDemoUser(false);
      }
    } catch (err) {
      console.error('Local session check error:', err);
      setUser(null);
      setStudentProfile(null);
      setIsDemoUser(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentProfile = async (userId) => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .eq('id', userId)
          .single();

        if (data && !error) {
          setStudentProfile(data);
        } else {
          // If no row exists yet in students, fallback to mock profile
          setStudentProfile({
            id: userId,
            name: user?.email?.split('@')[0] || 'Student',
            college: 'YCCE',
            branch: 'Computer Technology',
            year: '3rd Year',
            budget: 5500,
            lifestyle_preferences: {},
            interests: ['Coding', 'Gaming'],
            languages: ['English', 'Hindi'],
          });
        }
      }
    } catch (err) {
      console.error('Error fetching student profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async ({ email, password, name, college, branch, year }) => {
    setLoading(true);
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name, college, branch, year },
        },
      });

      if (error) {
        setLoading(false);
        throw error;
      }

      if (data.user) {
        // Attempt creating profile in students table if session exists
        if (data.session) {
          const { error: profileError } = await supabase.from('students').upsert([
            {
              id: data.user.id,
              name,
              college: college || 'YCCE',
              branch: branch || 'Computer Technology',
              year: year || '3rd Year',
              budget: 5500,
              lifestyle_preferences: {},
              interests: ['Technology', 'College Events'],
              languages: ['English', 'Hindi'],
            },
          ]);
          if (profileError) console.error('Error creating student row:', profileError);
          setUser(data.user);
          await fetchStudentProfile(data.user.id);
        }
      }

      setLoading(false);
      return {
        user: data.user,
        session: data.session,
        requiresEmailConfirmation: !data.session,
      };
    } else {
      // Local self-service signup fallback
      const mockUser = { id: `user_${Date.now()}`, email };
      const mockProfile = {
        id: mockUser.id,
        name: name || email.split('@')[0],
        college: college || 'YCCE',
        branch: branch || 'Computer Technology',
        year: year || '3rd Year',
        budget: 5500,
        lifestyle_preferences: {},
        interests: ['Coding', 'Gaming'],
        languages: ['English', 'Hindi'],
      };

      setUser(mockUser);
      setStudentProfile(mockProfile);
      setIsDemoUser(false);
      localStorage.setItem('campusnest_demo_user', JSON.stringify(mockUser));
      localStorage.setItem('campusnest_demo_profile', JSON.stringify(mockProfile));
      setLoading(false);
      return { user: mockUser, session: true, requiresEmailConfirmation: false };
    }
  };

  const signIn = async ({ email, password }) => {
    setLoading(true);
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setLoading(false);
        // User-friendly mapped errors
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Incorrect email or password. Please verify your credentials or sign up.');
        } else if (error.message.includes('Email not confirmed')) {
          throw new Error('Please confirm your email address via the link sent to your inbox before logging in.');
        }
        throw error;
      }

      setUser(data.user);
      await fetchStudentProfile(data.user.id);
      setLoading(false);
      return data;
    } else {
      // Local self-service sign in fallback
      const savedUser = localStorage.getItem('campusnest_demo_user');
      const savedProfile = localStorage.getItem('campusnest_demo_profile');
      let localUser = null;
      let localProfile = null;

      if (savedUser && savedProfile && JSON.parse(savedUser).email === email) {
        localUser = JSON.parse(savedUser);
        localProfile = JSON.parse(savedProfile);
      } else {
        const cleanName = email.split('@')[0].replace('.', ' ');
        const formattedName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
        localUser = { id: `user_${Date.now()}`, email };
        localProfile = {
          id: localUser.id,
          name: formattedName,
          college: 'YCCE',
          branch: 'Computer Technology',
          year: '3rd Year',
          budget: 5500,
          lifestyle_preferences: {},
          interests: ['Coding', 'Gaming'],
          languages: ['English', 'Hindi'],
        };
      }

      setUser(localUser);
      setStudentProfile(localProfile);
      setIsDemoUser(false);
      localStorage.setItem('campusnest_demo_user', JSON.stringify(localUser));
      localStorage.setItem('campusnest_demo_profile', JSON.stringify(localProfile));
      setLoading(false);
      return { user: localUser };
    }
  };

  const signOut = async () => {
    setLoading(true);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('campusnest_demo_user');
    localStorage.removeItem('campusnest_demo_profile');
    localStorage.removeItem('roomiefit_saved_answers');
    setUser(null);
    setStudentProfile(null);
    setIsDemoUser(false);
    setLoading(false);
  };

  const resetPassword = async (email) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      return data;
    } else {
      return { success: true };
    }
  };

  const updateProfile = async (updatedData) => {
    const newProfile = { ...studentProfile, ...updatedData };
    setStudentProfile(newProfile);

    if (isSupabaseConfigured && supabase && user) {
      await supabase
        .from('students')
        .update(updatedData)
        .eq('id', user.id);
    } else {
      localStorage.setItem('campusnest_demo_profile', JSON.stringify(newProfile));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        loading,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updateProfile,
        isDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
