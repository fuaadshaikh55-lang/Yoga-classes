import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import { Search, Filter } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterMode, setFilterMode] = useState('all');
  const { user } = useAuth();
  const [enrollingId, setEnrollingId] = useState(null);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await axios.get('/classes');
        setClasses(response.data);
        setFilteredClasses(response.data);
      } catch (error) {
        console.error('Error fetching classes:', error);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    let filtered = classes;
    
    if (searchTerm) {
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterLevel !== 'all') {
      filtered = filtered.filter(c => c.level.toLowerCase() === filterLevel.toLowerCase());
    }
    
    if (filterMode !== 'all') {
      filtered = filtered.filter(c => c.mode.toLowerCase() === filterMode.toLowerCase());
    }
    
    setFilteredClasses(filtered);
  }, [searchTerm, filterLevel, filterMode, classes]);

  return (
    <div className="min-h-screen bg-background" data-testid="classes-page">
      <Navigation />
      
      <section className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-heading text-foreground mb-4" data-testid="classes-title">Our Classes</h1>
            <p className="text-lg text-foreground-muted max-w-2xl mx-auto">
              Find the perfect class for your journey. From beginners to advanced practitioners.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="bg-white p-6 rounded-2xl shadow-soft mb-12" data-testid="filters-section">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-foreground-muted" />
                  <Input
                    type="text"
                    placeholder="Search classes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 h-12"
                    data-testid="search-input"
                  />
                </div>
              </div>
              
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="h-12 px-4 rounded-lg border border-border bg-background"
                data-testid="level-filter"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              
              <select
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value)}
                className="h-12 px-4 rounded-lg border border-border bg-background"
                data-testid="mode-filter"
              >
                <option value="all">All Modes</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>

          {/* Classes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" data-testid="classes-grid">
            {filteredClasses.map((classItem) => (
              <div key={classItem.id} className="bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-hover transition-smooth" data-testid={`class-card-${classItem.id}`}>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={classItem.image_url || 'https://images.unsplash.com/photo-1758274525911-402f99afec14?crop=entropy&cs=srgb&fm=jpg&q=85'}
                    alt={classItem.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-3 py-1 bg-primary/10 text-primary rounded-full">{classItem.level}</span>
                    <span className="text-xs px-3 py-1 bg-accent/10 text-accent rounded-full">{classItem.mode}</span>
                  </div>
                  <h3 className="text-xl font-heading text-foreground mb-2">{classItem.name}</h3>
                  <p className="text-sm text-foreground-muted mb-3">{classItem.type}</p>
                  <p className="text-sm text-foreground-muted mb-4 line-clamp-3">{classItem.description}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-foreground-muted">Duration:</span>
                      <span className="text-foreground font-medium">{classItem.duration} min</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground-muted">Instructor:</span>
                      <span className="text-foreground font-medium">{classItem.instructor_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground-muted">Capacity:</span>
                      <span className="text-foreground font-medium">{classItem.capacity} students</span>
                    </div>
                  </div>
                  {/* Student-only Enroll Button */}
                  {user && user.role === 'student' && (
                    <div className="p-6 border-t">
                      <Button
                        onClick={async () => {
                          if (classItem.current_enrollment >= classItem.capacity) {
                            toast.error('Class is full');
                            return;
                          }
                          try {
                            setEnrollingId(classItem.id);
                            await axios.post('/student/enroll', { class_id: classItem.id });
                            toast.success('Enrolled successfully');
                            // Update local list to reflect enrollment
                            setClasses(prev => prev.map(c => c.id === classItem.id ? { ...c, current_enrollment: (c.current_enrollment || 0) + 1 } : c));
                          } catch (err) {
                            console.error('Enroll error:', err);
                            toast.error(err.response?.data?.detail || 'Failed to enroll');
                          } finally {
                            setEnrollingId(null);
                          }
                        }}
                        disabled={enrollingId === classItem.id || (classItem.current_enrollment >= classItem.capacity)}
                      >
                        {enrollingId === classItem.id ? 'Enrolling...' : (classItem.current_enrollment >= classItem.capacity ? 'Full' : 'Enroll')}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredClasses.length === 0 && (
            <div className="text-center py-12" data-testid="no-results">
              <p className="text-foreground-muted text-lg">No classes found matching your criteria.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Classes;