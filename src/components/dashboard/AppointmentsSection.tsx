import React, { useState, useEffect } from 'react';
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Search, Calendar as CalendarIcon, Clock, User, Video, Phone, MapPin } from 'lucide-react';
import { Calendar as CalendarComponent } from "../ui/calendar";
import { isSameDay, parseISO } from 'date-fns';
import { getAuthorizationHeaderValue } from '@/lib/auth';
import { useNavigate } from 'react-router-dom';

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
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [appointmentSelectedDate, setAppointmentSelectedDate] = useState<Date | undefined>(new Date());
  const [appointmentDisplayedMonth, setAppointmentDisplayedMonth] = useState<Date>(new Date());


  useEffect(() => {
    let mounted = true;
    async function loadSlots() {
      setSlotsLoading(true);
      setSlotsError(null);
      try {
        const authValue = getAuthorizationHeaderValue();
        const headers: Record<string, string> = {};
        if (authValue) headers['Authorization'] = authValue;
        const res = await fetch('/counselling/api/counselling/calen-data/', {
          method: 'GET',
          headers,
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
        console.error('Failed to fetch counselling slots', e);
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
    // Navigate to video call page with appointment ID
    navigate(`/video-call/${appointmentId}`);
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

  // Try to derive a Date from various possible slot fields
  const getSlotDate = (s: any): Date | null => {
    const raw = s?.date || s?.appointment_date || s?.day || s?.date_time || s?.datetime || s?.counselling_date || s?.slot_time || s?.start;
    if (!raw) return null;
    try {
      if (typeof raw === 'string') {
        const d = new Date(raw);
        if (!isNaN(d.getTime())) return d;
        const d2 = parseISO(raw);
        if (!isNaN(d2.getTime())) return d2;
      } else if (typeof raw === 'number') {
        const d = new Date(raw);
        if (!isNaN(d.getTime())) return d;
      }
    } catch {}
    return null;
  };


  // Appointments filtered by selected date and search term
  const filteredAppointments = appointments
    .filter(apt => isSameDay(new Date(apt.appointment_date), appointmentSelectedDate || new Date()))
    .filter(apt =>
      apt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (apt.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    );

  const slotsForSelectedDate = React.useMemo(() => {
    if (!selectedDate) return slots;
    return slots.filter((s: any) => {
      const d = getSlotDate(s);
      return d ? isSameDay(d, selectedDate) : false;
    });
  }, [slots, selectedDate]);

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

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Today's Appointments</TabsTrigger>
          <TabsTrigger value="slots">Available Slots</TabsTrigger>
          <TabsTrigger value="requests">Pending Requests</TabsTrigger>
        </TabsList>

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
                <div className="grid gap-6 md:grid-cols-3">
                  <div className="md:col-span-1">
                    <CalendarComponent
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      showOutsideDays
                    />
                  </div>
                  <div className="md:col-span-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">
                        {selectedDate ? `Slots for ${selectedDate.toLocaleDateString()}` : 'All Slots'}
                      </h4>
                      <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date())}>Today</Button>
                    </div>

                    {(!slots || slots.length === 0) ? (
                      <p className="text-gray-500">No slots available.</p>
                    ) : (
                      (slotsForSelectedDate && slotsForSelectedDate.length > 0) ? (
                        <div className="grid gap-3">
                          {slotsForSelectedDate.map((s: any, idx: number) => (
                            <div key={s?.id ?? idx} className="p-4 border rounded-md">
                              <div className="flex justify-between items-center">
                                <div>
                                  <div className="font-medium">
                                    {s?.title || s?.name || 'Slot'}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    {(() => {
                                      const d = getSlotDate(s);
                                      return d ? d.toLocaleDateString() : (s?.counselling_date || s?.date || s?.appointment_date || s?.day || '');
                                    })()}
                                    {(s?.slot_time || s?.start_time || s?.start) ? (
                                      <>
                                        {' '}• {(() => {
                                          const startStr = s?.slot_time || s?.start_time || s?.start;
                                          const startDate = startStr ? new Date(startStr) : null;
                                          const startFmt = startDate && !isNaN(startDate.getTime())
                                            ? startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                            : (s?.start_time || s?.start || '');
                                          const endStr = s?.end_time || s?.end;
                                          const endDate = endStr ? new Date(endStr) : null;
                                          const endFmt = endDate && !isNaN(endDate.getTime())
                                            ? endDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                            : (s?.end_time || s?.end || '');
                                          return `${startFmt}${endFmt ? ` - ${endFmt}` : ''}`;
                                        })()}
                                      </>
                                    ) : null}
                                  </div>
                                </div>
                                <Badge className="ml-4">
                                  {typeof s?.is_booked === 'boolean' ? (s.is_booked ? 'booked' : 'available') : (s?.status || 'status')}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500">No slots for this date.</p>
                      )
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Appointments</CardTitle>
              <CardDescription>Select a date to view appointments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-1">
                  <CalendarComponent
                    mode="single"
                    selected={appointmentSelectedDate}
                    onSelect={setAppointmentSelectedDate}
                    month={appointmentDisplayedMonth}
                    onMonthChange={setAppointmentDisplayedMonth}
                    showOutsideDays
                  />
                </div>
                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">
                      {appointmentSelectedDate ? `Appointments for ${appointmentSelectedDate.toLocaleDateString()}` : 'All Appointments'}
                    </h4>
                    <Button variant="outline" size="sm" onClick={() => setAppointmentSelectedDate(new Date())}>Today</Button>
                  </div>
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
                                  <CalendarIcon className="h-4 w-4" />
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
                    {filteredAppointments.length === 0 && (
                      <Card>
                        <CardContent className="p-6 text-center text-gray-500">
                          No appointments scheduled for this date
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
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
                            <CalendarIcon className="h-3 w-3" />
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