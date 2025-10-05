import React, { useState, useEffect } from 'react';
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Search, Calendar, Clock, User, Video, Phone, MapPin } from 'lucide-react';

interface Appointment {
  id: string;
  title: string;
  student_name: string;
  student_email: string;
  appointment_date: string;
  duration_minutes: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  description?: string;
}

const AppointmentsSection = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Remote slots from counselling API
  const [slots, setSlots] = useState<any[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadSlots() {
      setSlotsLoading(true);
      setSlotsError(null);
      try {
        const token = localStorage.getItem('accessToken');
        const res = await fetch('/counselling/api/counselling/calen-data/', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`${res.status} ${text}`);
        }
        const data = await res.json().catch(() => ([]));
        if (!mounted) return;
        // Many APIs wrap as { data: [...] }
        setSlots((data && data.data) ? data.data : (Array.isArray(data) ? data : [data]));
      } catch (e: any) {
        if (mounted) setSlotsError(e?.message || 'Failed to load slots');
      } finally {
        if (mounted) setSlotsLoading(false);
      }
    }
    loadSlots();
    return () => { mounted = false; };
  }, []);

  const [appointments] = useState<Appointment[]>([
    {
      id: '1',
      title: 'Academic Counseling',
      student_name: 'John Smith',
      student_email: 'john.smith@email.com',
      appointment_date: '2024-01-15T10:00:00Z',
      duration_minutes: 60,
      status: 'confirmed',
      description: 'Discussion about course selection for next semester'
    },
    {
      id: '2',
      title: 'Career Guidance',
      student_name: 'Sarah Johnson',
      student_email: 'sarah.johnson@email.com',
      appointment_date: '2024-01-15T14:30:00Z',
      duration_minutes: 45,
      status: 'pending',
      description: 'Career path planning and internship opportunities'
    }
  ]);

  const handleAcceptRequest = (appointmentId: string) => {
    console.log('Accepting appointment request:', appointmentId);
  };

  const handleDeclineRequest = (appointmentId: string) => {
    console.log('Declining appointment request:', appointmentId);
  };

  const handleJoinMeeting = (appointmentId: string) => {
    console.log('Joining meeting for appointment:', appointmentId);
    // This would typically open a meeting platform like Zoom, Google Meet, etc.
    window.open('https://meet.google.com/new', '_blank');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const todaysAppointments = appointments.filter(apt => {
    const today = new Date().toDateString();
    const aptDate = new Date(apt.appointment_date).toDateString();
    return today === aptDate;
  });

  const filteredAppointments = appointments.filter(apt =>
    apt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    apt.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    apt.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Appointments</h2>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search appointments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs defaultValue="today" className="space-y-4">
        <TabsList>
          <TabsTrigger value="today">Today's Schedule</TabsTrigger>
          <TabsTrigger value="all">All Appointments</TabsTrigger>
          <TabsTrigger value="slots">Available Slots</TabsTrigger>
          <TabsTrigger value="requests">Pending Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Today's Schedule ({todaysAppointments.length})
              </CardTitle>
              <CardDescription>
                Your appointments for {new Date().toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todaysAppointments.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No appointments scheduled for today</p>
                ) : (
                  todaysAppointments.map((apt) => (
                    <div key={apt.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-center text-sm text-gray-500">
                          <Clock className="h-4 w-4 mb-1" />
                          {formatTime(apt.appointment_date)}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{apt.title}</h3>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <User className="h-3 w-3" />
                            {apt.student_name} • {apt.duration_minutes} min
                          </div>
                          {apt.description && (
                            <p className="text-sm text-gray-500 mt-1">{apt.description}</p>
                          )}
                        </div>
                        <Badge className={getStatusColor(apt.status)}>{apt.status}</Badge>
                      </div>
                      {apt.status === 'confirmed' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleJoinMeeting(apt.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Video className="h-4 w-4 mr-2" />
                            Join Meeting
                          </Button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="slots" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Slots</CardTitle>
              <CardDescription>Slots fetched from the counselling API</CardDescription>
            </CardHeader>
            <CardContent>
              {slotsLoading && <p>Loading slots...</p>}
              {slotsError && <p className="text-red-600">{slotsError}</p>}
              {!slotsLoading && !slotsError && (
                <div className="grid gap-3">
                  {(!slots || slots.length === 0) ? (
                    <p className="text-gray-500">No slots available.</p>
                  ) : (
                    slots.map((s: any, idx: number) => (
                      <div key={s?.id ?? idx} className="p-4 border rounded-md">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium">
                              {s?.title || s?.name || 'Slot'}
                            </div>
                            <div className="text-sm text-gray-600">
                              {/* try common fields */}
                              {s?.date || s?.appointment_date || s?.day || ''}
                              {s?.start_time || s?.start ? (
                                <>
                                  {' '}• {s?.start_time || s?.start}
                                  {s?.end_time || s?.end ? ` - ${s?.end_time || s?.end}` : ''}
                                </>
                              ) : null}
                            </div>
                          </div>
                          <Badge className="ml-4">
                            {typeof s?.is_booked === 'boolean' ? (s.is_booked ? 'booked' : 'available') : (s?.status || 'status')}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-4">
            {filteredAppointments.map((apt) => (
              <Card key={apt.id}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{apt.title}</h3>
                        <Badge className={getStatusColor(apt.status)}>{apt.status}</Badge>
                      </div>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          {apt.student_name} ({apt.student_email})
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {formatDate(apt.appointment_date)} at {formatTime(apt.appointment_date)}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {apt.duration_minutes} minutes
                        </div>
                        {apt.description && (
                          <div className="flex items-start gap-2 mt-3">
                            <MapPin className="h-4 w-4 mt-0.5" />
                            <p className="text-sm">{apt.description}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    {apt.status === 'confirmed' && (
                      <Button
                        size="sm"
                        onClick={() => handleJoinMeeting(apt.id)}
                        className="bg-green-600 hover:bg-green-700 ml-4"
                      >
                        <Video className="h-4 w-4 mr-2" />
                        Join Meeting
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Appointment Requests</CardTitle>
              <CardDescription>
                Review and respond to student appointment requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {appointments.filter(apt => apt.status === 'pending').length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No pending requests</p>
                ) : (
                  appointments.filter(apt => apt.status === 'pending').map((apt) => (
                    <div key={apt.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2">{apt.title}</h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <User className="h-3 w-3" />
                            {apt.student_name}
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3" />
                            {formatDate(apt.appointment_date)} at {formatTime(apt.appointment_date)}
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-3 w-3" />
                            {apt.duration_minutes} minutes
                          </div>
                          {apt.description && (
                            <p className="text-sm text-gray-500 mt-2">{apt.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeclineRequest(apt.id)}
                        >
                          Decline
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleAcceptRequest(apt.id)}
                        >
                          Accept
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AppointmentsSection;