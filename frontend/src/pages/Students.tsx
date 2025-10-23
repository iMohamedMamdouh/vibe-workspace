import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Edit, Trash2, Play } from 'lucide-react';
import { Student, CreateStudent } from '../types';
import { studentsAPI, sessionsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Students: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState<CreateStudent>({
    name: '',
    phone: '',
    college: '',
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const data = await studentsAPI.getAll();
      setAllStudents(data);
      setStudents(data);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  // Debounced search function
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (searchValue: string) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (searchValue.trim()) {
            const filtered = allStudents.filter(student =>
              student.name.toLowerCase().includes(searchValue.toLowerCase()) ||
              student.phone.includes(searchValue) ||
              student.college.toLowerCase().includes(searchValue.toLowerCase())
            );
            setStudents(filtered);
          } else {
            setStudents(allStudents);
          }
        }, 300);
      };
    })(),
    [allStudents]
  );

  // Handle search input change
  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

  // Real-time search is now handled by debouncedSearch useEffect

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        await studentsAPI.update(editingStudent.id, formData);
        toast.success('Student updated successfully');
      } else {
        await studentsAPI.create(formData);
        toast.success('Student created successfully');
      }
      setShowModal(false);
      setEditingStudent(null);
      setFormData({ name: '', phone: '', college: '' });
      await fetchStudents();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      phone: student.phone,
      college: student.college,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await studentsAPI.delete(id);
        toast.success('Student deleted successfully');
        await fetchStudents();
      } catch (error) {
        toast.error('Failed to delete student');
      }
    }
  };

  const handleStartSession = async (studentId: number) => {
    try {
      await sessionsAPI.start({ studentId });
      toast.success('Session started successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to start session');
    }
  };

  const openModal = () => {
    setEditingStudent(null);
    setFormData({ name: '', phone: '', college: '' });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brown-700"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-brown-800">Students</h1>
          <p className="text-brown-600 mt-2">Manage student registrations and information</p>
        </div>
        <button onClick={openModal} className="btn-primary flex items-center">
          <Plus className="w-5 h-5 mr-2" />
          Add Student
        </button>
      </div>

      {/* Search */}
      <div className="card">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-brown-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, phone, or college... (real-time)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')} 
              className="btn-secondary"
            >
              Clear
            </button>
          )}
        </div>
        {searchTerm && (
          <div className="mt-2 text-sm text-brown-600">
            Showing {students.length} of {allStudents.length} students
          </div>
        )}
      </div>

      {/* Students List */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-beige-200">
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Phone</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">College</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Join Date</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Sessions</th>
                {user?.role === 'Admin' && (
                  <th className="text-left py-3 px-4 font-semibold text-brown-800">Total Spent</th>
                )}
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b border-beige-100 hover:bg-beige-50">
                  <td className="py-3 px-4 font-medium text-brown-800">{student.name}</td>
                  <td className="py-3 px-4 text-brown-600">{student.phone}</td>
                  <td className="py-3 px-4 text-brown-600">{student.college}</td>
                  <td className="py-3 px-4 text-brown-600">
                    {new Date(student.joinDate).toLocaleString('en-GB', {
                      day: '2-digit',
                      month: '2-digit', 
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    }).replace(',', ' –')}
                  </td>
                  <td className="py-3 px-4 text-brown-600">{student.totalSessions}</td>
                  {user?.role === 'Admin' && (
                    <td className="py-3 px-4 text-brown-600">{student.totalSpent.toFixed(2)} LE</td>
                  )}
                  <td className="py-3 px-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleStartSession(student.id)}
                        className="p-2 text-sage-600 hover:bg-sage-100 rounded-lg transition-colors"
                        title="Start Session"
                      >
                        <Play className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(student)}
                        className="p-2 text-brown-600 hover:bg-brown-100 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {students.length === 0 && (
            <div className="text-center py-8 text-brown-500">
              No students found
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-brown-800 mb-4">
              {editingStudent ? 'Edit Student' : 'Add New Student'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="Enter student name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field"
                  placeholder="Enter phone number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  College
                </label>
                <input
                  type="text"
                  required
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  className="input-field"
                  placeholder="Enter college name"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 btn-primary">
                  {editingStudent ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
