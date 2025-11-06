import { Bell, Search, Stethoscope, Upload, Phone, Pill, FolderOpen, AlertCircle, Megaphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import BottomNav from "@/components/BottomNav";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";

const quickActions = [
  { icon: Stethoscope, label: "Check Symptoms", path: "/symptom-checker", color: "text-sky-500" },
  { icon: Upload, label: "Upload Report", path: "/report-analyzer", color: "text-green-500" },
  { icon: Phone, label: "Consult Doctor", path: "/consult-doctor", color: "text-blue-500" },
  { icon: Pill, label: "Find Medicines", path: "/pharmacy", color: "text-purple-500" },
  { icon: FolderOpen, label: "My Records", path: "/health-records", color: "text-orange-500" },
];

interface Announcement {
  id: string;
  title: string;
  description: string;
  priority: string;
  created_at: string;
}

const Home = () => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary to-primary/90 text-primary-foreground px-6 pt-8 pb-6 rounded-b-[2rem]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-lg font-bold">AI-MED</p>
            <p className="text-xs opacity-90">Accessible Intelligent Medicine</p>
          </div>
          <button className="w-12 h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center hover:bg-primary-foreground/30 transition-smooth">
            <Bell className="w-6 h-6" />
          </button>
        </div>
        
        <div className="mb-4">
          <LanguageSwitcher />
        </div>

        <div className="bg-primary-foreground/20 rounded-2xl p-4 mb-4">
          <p className="text-sm opacity-90 mb-1">Hello,</p>
          <h1 className="text-xl font-bold mb-2">Welcome Back 👋</h1>
          <p className="text-xs opacity-80">Stay healthy, stay connected</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search doctors, medicines..."
            className="h-12 pl-12 rounded-2xl bg-card text-foreground border-0"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-6 mt-6">
        <h2 className="text-lg font-bold mb-4">Quick Access</h2>
        <div className="grid grid-cols-3 gap-3 mb-6">
          {quickActions.map((action, idx) => (
            <Card
              key={idx}
              className="p-4 flex flex-col items-center gap-2 cursor-pointer hover:shadow-card-hover transition-smooth"
              onClick={() => navigate(action.path)}
            >
              <div className={`w-12 h-12 bg-secondary rounded-full flex items-center justify-center`}>
                <action.icon className={`w-6 h-6 ${action.color}`} />
              </div>
              <span className="text-xs text-center font-medium leading-tight">{action.label}</span>
            </Card>
          ))}
        </div>

        {/* Health Tip */}
        <Card className="p-4 mb-6 bg-green-light border-l-4 border-l-accent">
          <p className="text-sm font-semibold text-accent mb-1">💡 Health Tip of the Day</p>
          <p className="text-sm text-muted-foreground">
            Drink at least 8 glasses of water daily to stay hydrated and healthy!
          </p>
        </Card>
      </div>

      {/* Top Announcements */}
      <div className="px-6 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Important Announcements</h2>
          <Megaphone className="w-6 h-6 text-accent" />
        </div>

        {announcements.length === 0 ? (
          <Card className="p-6 text-center">
            <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">No announcements at this time</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <Card key={announcement.id} className="p-4 shadow-card hover:shadow-card-hover transition-smooth">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${getPriorityColor(announcement.priority)}`} />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-semibold">{announcement.title}</h3>
                      <Badge variant="outline" className="text-xs">
                        {announcement.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{announcement.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(announcement.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default Home;
