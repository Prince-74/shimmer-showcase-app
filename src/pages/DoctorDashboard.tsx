import { useEffect, useState } from "react";
import { Calendar, Clock, User, Phone, Video, Bell, LogOut } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface Appointment {
  id: string;
  patient_id: string;
  appointment_date: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  consultation_type: 'video' | 'voice';
  ai_triage_summary: string | null;
  patient_name: string;
}

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctorName, setDoctorName] = useState("");
  const [stats, setStats] = useState({
    upcoming: 0,
    past: 0,
    today: 0,
  });

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const fetchDoctorData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch doctor profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      if (profile) {
        setDoctorName(profile.full_name || "Doctor");
      }

      // Fetch appointments
      const { data: appointmentsData, error } = await supabase
        .from('appointments')
        .select(`
          *,
          patient:profiles!appointments_patient_id_fkey(full_name)
        `)
        .eq('doctor_id', user.id)
        .order('appointment_date', { ascending: true });

      if (error) throw error;

      const mappedAppointments: Appointment[] = appointmentsData?.map(apt => ({
        id: apt.id,
        patient_id: apt.patient_id,
        appointment_date: apt.appointment_date,
        reason: apt.reason || '',
        status: apt.status as 'scheduled' | 'completed' | 'cancelled',
        consultation_type: apt.consultation_type as 'video' | 'voice',
        ai_triage_summary: apt.ai_triage_summary,
        patient_name: (apt.patient as any)?.full_name || 'Unknown Patient'
      })) || [];

      setAppointments(mappedAppointments);

      // Calculate stats
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const upcoming = mappedAppointments.filter(
        apt => new Date(apt.appointment_date) >= now && apt.status === 'scheduled'
      ).length;

      const past = mappedAppointments.filter(
        apt => apt.status === 'completed'
      ).length;

      const todayCount = mappedAppointments.filter(
        apt => {
          const aptDate = new Date(apt.appointment_date);
          return aptDate >= today && aptDate < tomorrow && apt.status === 'scheduled';
        }
      ).length;

      setStats({ upcoming, past, today: todayCount });
    } catch (error) {
      console.error('Error fetching doctor data:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: "Signed out successfully",
        description: "See you again soon!",
      });
      navigate('/signin');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const upcomingAppointments = appointments.filter(
    apt => new Date(apt.appointment_date) >= new Date() && apt.status === 'scheduled'
  );

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary to-primary/90 text-primary-foreground px-6 pt-8 pb-6 rounded-b-[2rem]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-lg font-bold">AI-MED Doctor Portal</p>
            <p className="text-xs opacity-90">Welcome back, {doctorName}</p>
          </div>
          <div className="flex gap-2">
            <button className="w-12 h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center hover:bg-primary-foreground/30 transition-smooth">
              <Bell className="w-6 h-6" />
            </button>
            <button 
              onClick={handleSignOut}
              className="w-12 h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center hover:bg-primary-foreground/30 transition-smooth"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="px-6 mt-6">
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">{stats.today}</p>
            <p className="text-xs text-muted-foreground mt-1">Today</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-accent">{stats.upcoming}</p>
            <p className="text-xs text-muted-foreground mt-1">Upcoming</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.past}</p>
            <p className="text-xs text-muted-foreground mt-1">Completed</p>
          </Card>
        </div>

        {/* Upcoming Appointments */}
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4">Upcoming Appointments</h2>
          {upcomingAppointments.length === 0 ? (
            <Card className="p-8 text-center">
              <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No upcoming appointments</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {upcomingAppointments.map((appointment) => (
                <Card key={appointment.id} className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{appointment.patient_name}</h3>
                        <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                      </div>
                    </div>
                    <Badge variant={appointment.consultation_type === 'video' ? 'default' : 'secondary'}>
                      {appointment.consultation_type === 'video' ? (
                        <><Video className="w-3 h-3 mr-1" /> Video</>
                      ) : (
                        <><Phone className="w-3 h-3 mr-1" /> Voice</>
                      )}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(appointment.appointment_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{new Date(appointment.appointment_date).toLocaleTimeString()}</span>
                    </div>
                  </div>

                  {appointment.ai_triage_summary && (
                    <div className="bg-sky-blue-light p-3 rounded-xl mb-3">
                      <p className="text-xs font-semibold text-primary mb-1">AI Triage Summary:</p>
                      <p className="text-xs">{appointment.ai_triage_summary}</p>
                    </div>
                  )}

                  <Button className="w-full" size="sm">
                    Start Consultation
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
