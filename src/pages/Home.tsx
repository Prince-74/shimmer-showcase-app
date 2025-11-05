import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import DoctorCard from "@/components/DoctorCard";
import BottomNav from "@/components/BottomNav";
import { useNavigate } from "react-router-dom";
import doctorFemale from "@/assets/doctor-female.jpg";
import doctorMale from "@/assets/doctor-male.jpg";

const doctors = [
  {
    id: "1",
    name: "Dr. Yasmine",
    specialty: "Cardiologist",
    image: doctorFemale,
    rating: 4.8,
    location: "New York Medical Center",
    distance: "2.5km",
  },
  {
    id: "2",
    name: "Dr. Michael",
    specialty: "Neurologist",
    image: doctorMale,
    rating: 4.9,
    location: "City Health Clinic",
    distance: "1.8km",
  },
  {
    id: "3",
    name: "Dr. Sarah",
    specialty: "Pediatrician",
    image: doctorFemale,
    rating: 4.7,
    location: "Children's Hospital",
    distance: "3.2km",
  },
];

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary to-primary/90 text-primary-foreground px-6 pt-8 pb-6 rounded-b-[2rem]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm opacity-90">Hello,</p>
            <h1 className="text-2xl font-bold">Welcome Back 👋</h1>
          </div>
          <button className="w-12 h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center hover:bg-primary-foreground/30 transition-smooth">
            <Bell className="w-6 h-6" />
          </button>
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

      {/* Categories */}
      <div className="px-6 mt-6">
        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
          {["All", "Cardiologist", "Dentist", "Pediatrician", "Neurologist"].map((category) => (
            <Button
              key={category}
              variant={category === "All" ? "default" : "outline"}
              size="sm"
              className="whitespace-nowrap"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Top Doctors */}
      <div className="px-6 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Top Doctors</h2>
          <button className="text-sm text-primary font-medium">See all</button>
        </div>

        <div className="space-y-4">
          {doctors.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              {...doctor}
              onClick={() => navigate(`/doctor/${doctor.id}`)}
            />
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Home;
