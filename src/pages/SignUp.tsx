import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const SignUp = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", phone: "", specialty: "" });
  const [userType, setUserType] = useState<'patient' | 'doctor'>('patient');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error("Please fill in all required fields");
      return;
    }
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: { data: { full_name: formData.name }, emailRedirectTo: `${window.location.origin}/` }
      });
      if (error) throw error;

      if (data.user) {
        await supabase.from('user_roles').insert({ user_id: data.user.id, role: userType });
        await supabase.from('profiles').update({ phone: formData.phone }).eq('id', data.user.id);
        
        if (userType === 'doctor' && formData.specialty) {
          await supabase.from('doctor_profiles').insert({
            user_id: data.user.id,
            specialty: formData.specialty,
            location: 'AI-MED Healthcare',
            languages: ['English']
          });
        }

        toast.success("Account created! Please sign in.");
        navigate('/signin');
      }
    } catch (error: any) {
      toast.error(error.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-6 py-8">
      <div className="max-w-md mx-auto">
        <button onClick={() => navigate(-1)} className="mb-8 p-2 hover:bg-secondary rounded-full transition-smooth">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <h1 className="text-3xl font-bold mb-2">Sign Up</h1>
        <p className="text-muted-foreground mb-8">Create an account to get started</p>

        <form onSubmit={handleSignUp} className="space-y-6">
          <div>
            <Label>Register as</Label>
            <RadioGroup value={userType} onValueChange={(v) => setUserType(v as any)}>
              <div className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="patient" id="reg-patient" />
                  <Label htmlFor="reg-patient">Patient</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="doctor" id="reg-doctor" />
                  <Label htmlFor="reg-doctor">Doctor</Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label>Full Name</Label>
            <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="h-12 rounded-2xl" required />
          </div>

          <div>
            <Label>Email</Label>
            <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="h-12 rounded-2xl" required />
          </div>

          <div>
            <Label>Phone</Label>
            <Input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="h-12 rounded-2xl" />
          </div>

          {userType === 'doctor' && (
            <div>
              <Label>Medical Specialty</Label>
              <Input value={formData.specialty} onChange={(e) => setFormData({...formData, specialty: e.target.value})} className="h-12 rounded-2xl" required />
            </div>
          )}

          <div>
            <Label>Password</Label>
            <div className="relative">
              <Input type={showPassword ? "text" : "password"} value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="h-12 rounded-2xl pr-12" required minLength={6} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Creating account..." : "Sign Up"}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            Already have an account? <button type="button" onClick={() => navigate("/signin")} className="text-primary font-medium">Sign in</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
