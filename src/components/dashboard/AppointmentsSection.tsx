import React, { useState, useEffect } from 'react';
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Search, Calendar as CalendarIcon, Clock, User, Video, Phone, MapPin, Loader2 } from 'lucide-react';
import { Calendar as CalendarComponent } from "../ui/calendar";
import { isSameDay, parseISO } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { counsellingAPI, Appointment as AppointmentType } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Appointment extends AppointmentType {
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
  const navigate = useNavigate();
  const { toast } = useToast();

  // Pending requests (from slots-data API)
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [pendingError, setPendingError] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [decliningId, setDecliningId] = useState<string | null>(null);

  // Available appointments
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);

  // Slots from counselling API
  const [slots, setSlots] = useState<any[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [appointmentSelectedDate, setAppointmentSelectedDate] = useState<Date | undefined>(new Date());
  const [appointmentDisplayedMonth, setAppointmentDisplayedMonth] = useState<Date>(new Date());

  // Load pending requests from slots-data API
  useEffect(() => {
    let mounted = true;

    async function loadPendingRequests() {
      setPendingLoading(true);
      setPendingError(null);
      try {
        const data = await counsellingAPI.getSlotsData();
        if (mounted) {
          console.log('Slots data loaded:', data);
          // Filter for pending requests
          const pending = data.filter((item: any) => {
            const s = (item?.status || '').toString().toLowerCase();
            return s === 'pending';
          });
          setPendingRequests(pending);
        }
      } catch (error) {
        console.error('Failed to fetch pending requests:', error);
        if (mounted) {
          setPendingError(error instanceof Error ? error.message : 'Failed to load pending requests');
        }
      } finally {
        if (mounted) setPendingLoading(false);
      }
    }

    loadPendingRequests();
    return () => { mounted = false; };
  }, []);

  // Load calendar/slots data
  useEffect(() => {
    let mounted = true;

    async function loadSlots() {
      setSlotsLoading(true);
      setSlotsError(null);
      try {
        const data = await counsellingAPI.getCalendarData();
        if (mounted) {
          console.log('Calendar data loaded:', data);
          setSlots(data);
        }
      } catch (error) {
        console.error('Failed to fetch calendar slots:', error);
        if (mounted) {
          setSlotsError(error instanceof Error ? error.message : 'Failed to load calendar data');
        }
      } finally {
        if (mounted) setSlotsLoading(false);
      }
    }

    loadSlots();
    return () => { mounted = false; };
  }, []);

  // Handle accept request
  const handleAcceptRequest = async (requestId: string, requestData: any) => {
    setAcceptingId(requestId);
    try {
      const result = await counsellingAPI.acceptSlot(requestId, {
        title: requestData.title || 'Appointment',
        student_name: requestData.student_name,
        student_email: requestData.student_email,
        appointment_date: requestData.date || requestData.appointment_date,
        duration_minutes: requestData.duration || 60,
        notes: requestData.notes,
        description: requestData.description,
      });

      // Add to appointments
      setAppointments(prev => [...prev, {
        id: result.id || requestId,
        title: result.title || 'Appointment',
        student_name: result.student_name || requestData.student_name,
        student_email: result.student_email || requestData.student_email,
        appointment_date: result.appointment_date || requestData.date || new Date().toISOString(),
        duration_minutes: result.duration_minutes || 60,
        status: 'confirmed',
        notes: result.notes,
        description: result.description,
      }]);

      // Remove from pending
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));

      toast({
        title: "Success",
        description: `Appointment with ${requestData.student_name} has been confirmed`,
      });
    } catch (error) {
      console.error('Failed to accept request:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to accept appointment",
        variant: "destructive",
      });
    } finally {
      setAcceptingId(null);
    }
  };

  // Handle decline request
  const handleDeclineRequest = async (requestId: string) => {
    setDecliningId(requestId);
    try {
      await counsellingAPI.rejectSlot(requestId);

      // Remove from pending
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));

      toast({
        title: "Success",
        description: "Appointment request has been declined",
      });
    } catch (error) {
      console.error('Failed to decline request:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to decline appointment",
        variant: "destructive",
      });
    } finally {
      setDecliningId(null);
    }
  };

  const handleJoinMeeting = (appointmentId: string) => {
    console.log('Joining meeting for appointment:', appointmentId);
    navigate(`/video-call/${appointmentId}`);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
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
              {pendingLoading && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="ml-2">Loading requests...</span>
                </div>
              )}
              {pendingError && (
                <div className="text-red-600 bg-red-50 p-4 rounded">
                  Error: {pendingError}
                </div>
              )}
              {!pendingLoading && !pendingError && (
                <div className="space-y-4">
                  {pendingRequests.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No pending requests</p>
                  ) : (
                    pendingRequests.map((request: any) => (
                      <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                        <div className="flex-1">
                          <h3 className="font-semibold mb-2">
                            {request.title || request.student_name || 'Appointment Request'}
                          </h3>
                          <div className="space-y-1 text-sm text-gray-600">
                            {request.student_name && (
                              <div className="flex items-center gap-2">
                                <User className="h-3 w-3" />
                                {request.student_name}
                              </div>
                            )}
                            {request.student_email && (
                              <div className="text-sm text-gray-600">
                                Email: {request.student_email}
                              </div>
                            )}
                            {(request.date || request.appointment_date) && (
                              <div className="flex items-center gap-2">
                                <CalendarIcon className="h-3 w-3" />
                                {formatDate(request.date || request.appointment_date)}
                                {request.time && ` at ${request.time}`}
                              </div>
                            )}
                            {request.duration && (
                              <div className="flex items-center gap-2">
                                <Clock className="h-3 w-3" />
                                {request.duration} minutes
                              </div>
                            )}
                            {request.description && (
                              <p className="text-sm text-gray-500 mt-2">{request.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeclineRequest(request.id)}
                            disabled={decliningId === request.id || acceptingId === request.id}
                          >
                            {decliningId === request.id ? (
                              <>
                                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                Declining...
                              </>
                            ) : (
                              'Decline'
                            )}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleAcceptRequest(request.id, request)}
                            disabled={acceptingId === request.id || decliningId === request.id}
                          >
                            {acceptingId === request.id ? (
                              <>
                                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                Accepting...
                              </>
                            ) : (
                              'Accept'
                            )}
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AppointmentsSection;