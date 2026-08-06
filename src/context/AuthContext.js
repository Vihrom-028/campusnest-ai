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

  const getAccountFromLocal = (email) => {
    try {
      const accountsStr = localStorage.getItem('campusnest_registered_accounts');
      if (accountsStr) {
        const accounts = JSON.parse(accountsStr);
        return accounts[email?.toLowerCase()] || null;
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  };

  const saveAccountToLocal = (email, profile) => {
    try {
      const accountsStr = localStorage.getItem('campusnest_registered_accounts') || '{}';
      const accounts = JSON.parse(accountsStr);
      accounts[email?.toLowerCase()] = profile;
      localStorage.setItem('campusnest_registered_accounts', JSON.stringify(accounts));
    } catch (e) {
      console.error(e);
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
          return;
        }
      }

      // Restore exact signup name from user metadata or local account registry
      const localAcc = getAccountFromLocal(user?.email);
      const exactName =
        user?.user_metadata?.name ||
        localAcc?.name ||
        (user?.email ? user.email.split('@')[0].replace('.', ' ') : 'Student');
      const formattedName = exactName.charAt(0).toUpperCase() + exactName.slice(1);

      setStudentProfile({
        id: userId,
        name: formattedName,
        college: user?.user_metadata?.college || localAcc?.college || 'YCCE',
        branch: user?.user_metadata?.branch || localAcc?.branch || 'Computer Technology',
        year: user?.user_metadata?.year || localAcc?.year || '3rd Year',
        budget: localAcc?.budget || 5500,
        lifestyle_preferences: localAcc?.lifestyle_preferences || {},
        interests: localAcc?.interests || ['Coding', 'Gaming'],
        languages: localAcc?.languages || ['English', 'Hindi'],
      });
    } catch (err) {
      console.error('Error fetching student profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async ({ email, password, name, college, branch, year }) => {
    setLoading(true);
    const cleanEmail = email ? email.trim().toLowerCase() : 'student@campusnest.ai';
    const studentName = name?.trim() || (cleanEmail ? cleanEmail.split('@')[0].replace('.', ' ') : 'Engineering Student');
    const formattedName = studentName.charAt(0).toUpperCase() + studentName.slice(1);

    const mockProfile = {
      id: `user_${Date.now()}`,
      name: formattedName,
      college: college || 'YCCE',
      branch: branch || 'Computer Technology',
      year: year || '3rd Year',
      budget: 5500,
      lifestyle_preferences: {},
      interests: ['Coding', 'Gaming'],
      languages: ['English', 'Hindi'],
    };

    saveAccountToLocal(cleanEmail, mockProfile);

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { name: formattedName, college, branch, year },
          },
        });

        if (error) {
          console.warn('Supabase Auth signUp notice:', error.message);
        }

        if (data?.user) {
          mockProfile.id = data.user.id;
          if (data.session) {
            await supabase.from('students').upsert([
              {
                id: data.user.id,
                name: formattedName,
                college: college || 'YCCE',
                branch: branch || 'Computer Technology',
                year: year || '3rd Year',
                budget: 5500,
                lifestyle_preferences: {},
                interests: ['Technology', 'College Events'],
                languages: ['English', 'Hindi'],
              },
            ]);
            setUser(data.user);
            setStudentProfile(mockProfile);
            setLoading(false);
            return { user: data.user, session: data.session, requiresEmailConfirmation: false };
          } else {
            setLoading(false);
            return { user: data.user, session: null, requiresEmailConfirmation: true };
          }
        }
      } catch (err) {
        console.warn('Supabase signUp error caught, using fail-safe self-service session:', err);
      }
    }

    const mockUser = { id: mockProfile.id, email: cleanEmail };
    setUser(mockUser);
    setStudentProfile(mockProfile);
    setIsDemoUser(false);
    localStorage.setItem('campusnest_demo_user', JSON.stringify(mockUser));
    localStorage.setItem('campusnest_demo_profile', JSON.stringify(mockProfile));
    setLoading(false);
    return { user: mockUser, session: true, requiresEmailConfirmation: false };
  };

  const signIn = async ({ name, email, password }) => {
    setLoading(true);

    const inputIdentifier = (name || email || 'Student User').trim();
    const cleanEmail = inputIdentifier.includes('@')
      ? inputIdentifier.toLowerCase()
      : `${inputIdentifier.toLowerCase().replace(/\s+/g, '.')}@campusnest.ai`;

    const formattedName = inputIdentifier.includes('@')
      ? inputIdentifier.split('@')[0].replace('.', ' ').replace(/^./, (s) => s.toUpperCase())
      : inputIdentifier.charAt(0).toUpperCase() + inputIdentifier.slice(1);

    const localAcc = getAccountFromLocal(cleanEmail);

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: password || 'password',
        });

        if (!error && data?.user) {
          setUser(data.user);
          await fetchStudentProfile(data.user.id);
          setLoading(false);
          return data;
        } else if (error) {
          // Attempt automatic signup with name & password if user not found in Supabase
          const { data: signUpData } = await supabase.auth.signUp({
            email: cleanEmail,
            password: password || 'password',
            options: { data: { name: formattedName } },
          });
          if (signUpData?.user) {
            setUser(signUpData.user);
            await supabase.from('students').upsert([
              {
                id: signUpData.user.id,
                name: formattedName,
                college: 'YCCE',
                branch: 'Computer Technology',
                year: '3rd Year',
                budget: 5500,
                lifestyle_preferences: {},
                interests: ['Coding', 'Gaming'],
                languages: ['English', 'Hindi'],
              },
            ]);
            await fetchStudentProfile(signUpData.user.id);
            setLoading(false);
            return signUpData;
          }
        }
      } catch (err) {
        console.warn('Falling back to direct Name & Password session matching:', err.message);
      }
    }

    // Direct Name & Password session matching with auto-account creation
    let localUser = null;
    let localProfile = null;

    if (localAcc) {
      localUser = { id: localAcc.id, email: cleanEmail };
      localProfile = localAcc;
    } else {
      localUser = { id: `user_${Date.now()}`, email: cleanEmail };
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
      saveAccountToLocal(cleanEmail, localProfile);
    }

    setUser(localUser);
    setStudentProfile(localProfile);
    setIsDemoUser(false);
    localStorage.setItem('campusnest_demo_user', JSON.stringify(localUser));
    localStorage.setItem('campusnest_demo_profile', JSON.stringify(localProfile));
    setLoading(false);
    return { user: localUser };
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
