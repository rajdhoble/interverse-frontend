"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

type Internship = {
  _id: string;
  title: string;
  company: string;
  isActive: boolean;
};

type Application = {
  _id: string;
  student: { _id: string; name: string; email: string };
  internship: { _id: string; title: string; company: string };
  status: string;
  resumeLink: string;
  createdAt: string;
};

export default function AdminDashboard() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [addingInternship, setAddingInternship] = useState(false);
  const [updatingAppStatus, setUpdatingAppStatus] = useState<string | null>(null);
  const [togglingInternship, setTogglingInternship] = useState<string | null>(null);
  const [newInternship, setNewInternship] = useState({
    title: '', company: '', location: '', description: '', requirements: ''
  });

  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
    if (!authLoading && user?.role !== 'admin') router.push('/dashboard');

    if (user?.role === 'admin') {
      fetchData();
    }
  }, [user, authLoading, router]);

  const fetchData = async () => {
    try {
      const intsRes = await api.get('/internships/all');
      const appsRes = await api.get('/applications');
      setInternships(intsRes.data);
      setApplications(appsRes.data);
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAppStatus = async (appId: string, status: string) => {
    setUpdatingAppStatus(appId);
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      fetchData(); // Refresh data
    } catch (err) {
      console.error('Failed to update status', err);
    } finally {
      setUpdatingAppStatus(null);
    }
  };

  const handleAddInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingInternship(true);
    try {
      const payload = {
        ...newInternship,
        requirements: newInternship.requirements.split(',').map(r => r.trim())
      };
      await api.post('/internships', payload);
      setShowAddForm(false);
      setNewInternship({ title: '', company: '', location: '', description: '', requirements: '' });
      fetchData();
    } catch (err) {
      console.error('Failed to add internship', err);
    } finally {
      setAddingInternship(false);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    setTogglingInternship(id);
    try {
      await api.put(`/internships/${id}`, { isActive: !currentStatus });
      fetchData();
    } catch (err) {
      console.error('Failed to update internship status', err);
    } finally {
      setTogglingInternship(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
      <h1 data-tour="admin-dashboard-title" className="text-3xl font-extrabold text-gray-900 tracking-tight mb-8">Admin Dashboard</h1>

      {/* Internships Section */}
      <div data-tour="manage-internships" className="bg-white shadow rounded-lg mb-10 border border-gray-200">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center border-b border-gray-200">
          <h2 className="text-xl leading-6 font-semibold text-gray-900">Manage Internships</h2>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            data-tour="post-internship"
            className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition"
          >
            {showAddForm ? 'Cancel' : 'Post Internship'}
          </button>
        </div>

        {showAddForm && (
          <div className="p-6 bg-gray-50 border-b border-gray-200">
            <form onSubmit={handleAddInternship} className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="Job Title" className="p-2 border rounded" value={newInternship.title} onChange={e => setNewInternship({...newInternship, title: e.target.value})} />
                <input required placeholder="Company Name" className="p-2 border rounded" value={newInternship.company} onChange={e => setNewInternship({...newInternship, company: e.target.value})} />
              </div>
              <input required placeholder="Location" className="p-2 w-full border rounded" value={newInternship.location} onChange={e => setNewInternship({...newInternship, location: e.target.value})} />
              <textarea required placeholder="Description" rows={3} className="p-2 w-full border rounded" value={newInternship.description} onChange={e => setNewInternship({...newInternship, description: e.target.value})} />
              <input required placeholder="Requirements (comma separated)" className="p-2 w-full border rounded" value={newInternship.requirements} onChange={e => setNewInternship({...newInternship, requirements: e.target.value})} />
              <button type="submit" disabled={addingInternship} className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed">
                {addingInternship && <svg className="w-4 h-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                {addingInternship ? 'Submitting...' : 'Submit'}
              </button>
            </form>
          </div>
        )}

        <ul className="divide-y divide-gray-200">
          {internships.map(internship => (
            <li key={internship._id} className="p-4 flex justify-between items-center hover:bg-gray-50">
              <div>
                <p className="text-lg font-medium text-gray-900">{internship.title} at {internship.company}</p>
                <p className="text-sm text-gray-500">Status: {internship.isActive ? 'Active' : 'Inactive'}</p>
              </div>
              <button
                disabled={togglingInternship === internship._id}
                onClick={() => handleToggleActive(internship._id, internship.isActive)}
                className={`px-3 py-1 rounded text-sm flex items-center gap-2 transition-opacity ${
                  internship.isActive ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                } ${togglingInternship === internship._id ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-80'}`}
              >
                {togglingInternship === internship._id && (
                  <svg className="w-3 h-3 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                )}
                {internship.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Applications Section */}
      <div data-tour="review-applications" className="bg-white shadow rounded-lg border border-gray-200">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h2 className="text-xl leading-6 font-semibold text-gray-900">Review Applications</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applicant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Internship</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resume</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {applications.map(app => (
                <tr key={app._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{app.student?.name}</div>
                    <div className="text-sm text-gray-500">{app.student?.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{app.internship?.title}</div>
                    <div className="text-sm text-gray-500">{app.internship?.company}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <a href={app.resumeLink} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900 text-sm font-medium flex items-center">
                      View Resume
                      <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </a>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      app.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      app.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {app.status === 'Pending' && (
                      <div className="flex space-x-2">
                        <button 
                          disabled={updatingAppStatus === app._id}
                          onClick={() => handleUpdateAppStatus(app._id, 'Approved')} 
                          className="text-white bg-green-500 hover:bg-green-600 px-3 py-1 rounded shadow-sm text-sm flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {updatingAppStatus === app._id && <svg className="w-3 h-3 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                          Approve
                        </button>
                        <button 
                          disabled={updatingAppStatus === app._id}
                          onClick={() => handleUpdateAppStatus(app._id, 'Rejected')} 
                          className="text-white bg-red-500 hover:bg-red-600 px-3 py-1 rounded shadow-sm text-sm flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {updatingAppStatus === app._id && <svg className="w-3 h-3 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {applications.length === 0 && (
            <div className="text-center py-10 text-gray-500 text-sm">No applications found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
