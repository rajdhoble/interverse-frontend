"use client";

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

type Internship = {
  _id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  requirements: string[];
};

export default function InternshipDetails({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [internship, setInternship] = useState<Internship | null>(null);
  const [loading, setLoading] = useState(true);
  const [resumeLink, setResumeLink] = useState('');
  const [notes, setNotes] = useState('');
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchInternship = async () => {
      try {
        const res = await api.get(`/internships/${resolvedParams.id}`);
        setInternship(res.data);
      } catch (err) {
        console.error('Error fetching internship', err);
        setMessage({ type: 'error', text: 'Failed to load internship details' });
      } finally {
        setLoading(false);
      }
    };
    fetchInternship();
  }, [resolvedParams.id]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }
    
    setApplying(true);
    setMessage({ type: '', text: '' });
    
    try {
      await api.post('/applications', {
        internshipId: internship?._id,
        resumeLink,
        notes
      });
      setMessage({ type: 'success', text: 'Application submitted successfully!' });
      setResumeLink('');
      setNotes('');
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.msg || 'Failed to submit application' });
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!internship) {
    return <div className="text-center py-20 text-2xl text-gray-500">Internship not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
      <Link href="/" className="text-indigo-600 hover:text-indigo-800 mb-6 inline-block font-medium">
        &larr; Back to Listings
      </Link>
      
      <div data-tour="internship-details" className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 mb-8">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-10 text-white">
          <div className="uppercase tracking-wider text-sm font-semibold text-indigo-100 mb-2">
            {internship.company}
          </div>
          <h1 className="text-4xl font-extrabold mb-4">{internship.title}</h1>
          <div className="flex items-center text-indigo-100">
            <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-lg">{internship.location}</span>
          </div>
        </div>
        
        <div className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About the Role</h2>
          <p className="text-gray-700 whitespace-pre-line mb-8 leading-relaxed">
            {internship.description}
          </p>
          
          <h2 data-tour="requirements" className="text-2xl font-bold text-gray-900 mb-4">Requirements</h2>
          <ul className="list-disc pl-5 space-y-2 text-gray-700 mb-8">
            {internship.requirements.map((req, index) => (
              <li key={index}>{req}</li>
            ))}
          </ul>
        </div>
      </div>

      {user?.role === 'admin' ? (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md">
          <p className="text-yellow-700">You are logged in as an Admin. Previews are read-only.</p>
        </div>
      ) : (
        <div data-tour="apply-form" className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Apply Now</h2>
          {message.text && (
            <div className={`p-4 rounded-md mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              {message.text}
            </div>
          )}
          
          <form onSubmit={handleApply} className="space-y-6">
            <div>
              <label htmlFor="resumeLink" className="block text-sm font-medium text-gray-700 mb-1">
                Resume Link (Portfolio/Drive/Dropbox)
              </label>
              <input
                type="url"
                id="resumeLink"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition shadow-sm"
                placeholder="https://..."
                value={resumeLink}
                onChange={(e) => setResumeLink(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Why Should We Hire You? (Optional)
              </label>
              <textarea
                id="notes"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition shadow-sm"
                placeholder="Tell us about yourself..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              ></textarea>
            </div>
            
            <button
              type="submit"
              disabled={applying || !user}
              className={`w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-md text-base font-medium text-white ${
                applying ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
              } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition`}
            >
              {applying && <svg className="w-5 h-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
              {applying ? 'Submitting...' : (user ? 'Submit Application' : 'Log in to Apply')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
