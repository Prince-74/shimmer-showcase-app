import { ArrowLeft, Search, Video, Phone, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import DoctorCard from "@/components/DoctorCard";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import doctorFemale from "@/assets/doctor-female.jpg";
import doctorMale from "@/assets/doctor-male.jpg";

interface Doctor {
  id: string;
  user_id: string;
  name: string;
  specialty: string;
  rating: number;
  location: string;
  languages: string[];
  available_for_video: boolean;
  available_for_voice: boolean;
  consultation_fee: number;
}

const ConsultDoctor = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const { data: doctorProfiles, error } = await supabase
        .from('doctor_profiles')
        .select('*');

      if (error) throw error;

      // Map to doctor data with placeholder images
      const mappedDoctors = doctorProfiles?.map((profile, index) => ({
        id: profile.user_id,
        user_id: profile.user_id,
        name: `Dr. ${profile.specialty} Specialist ${index + 1}`,
        specialty: profile.specialty,
        rating: Number(profile.rating) || 4.5,
        location: profile.location || "AI-MED Healthcare",
        languages: profile.languages || ["English"],
        available_for_video: profile.available_for_video,
        available_for_voice: profile.available_for_voice,
        consultation_fee: Number(profile.consultation_fee) || 500,
      })) || [];

      setDoctors(mappedDoctors);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const filteredDoctors = doctors.filter(doctor =>
    doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary to-primary/90 text-primary-foreground px-6 pt-8 pb-6 rounded-b-[2rem]">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigate(-1)}
            className="w-12 h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center hover:bg-primary-foreground/30 transition-smooth"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Consult Doctor</h1>
          <div className="w-12" />
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search by name, specialty, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 pl-12 rounded-2xl bg-card text-foreground border-0"
          />
        </div>
      </div>

      {/* Doctors List */}
      <div className="px-6 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Available Doctors</h2>
          <span className="text-sm text-muted-foreground">{filteredDoctors.length} doctors</span>
        </div>

        {filteredDoctors.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">No doctors found matching your search.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredDoctors.map((doctor, index) => (
              <Card key={doctor.id} className="p-4 shadow-card hover:shadow-card-hover transition-smooth">
                <div className="flex gap-4">
                  <img
                    src={index % 2 === 0 ? doctorFemale : doctorMale}
                    alt={doctor.name}
                    className="w-20 h-20 rounded-2xl object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{doctor.name}</h3>
                    <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="w-4 h-4 fill-accent text-accent" />
                      <span className="text-sm font-medium">{doctor.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">{doctor.location}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      {doctor.available_for_video && (
                        <div className="flex items-center gap-1 text-xs text-primary">
                          <Video className="w-3 h-3" />
                          <span>Video</span>
                        </div>
                      )}
                      {doctor.available_for_voice && (
                        <div className="flex items-center gap-1 text-xs text-primary">
                          <Phone className="w-3 h-3" />
                          <span>Voice</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col justify-between items-end">
                    <span className="text-sm font-semibold text-accent">₹{doctor.consultation_fee}</span>
                    <Button
                      size="sm"
                      onClick={() => navigate(`/doctor/${doctor.id}`)}
                      className="mt-2"
                    >
                      Book
                    </Button>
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

export default ConsultDoctor;
