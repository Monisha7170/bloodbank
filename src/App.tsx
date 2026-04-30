import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Search, 
  AlertTriangle, 
  User, 
  PlusCircle, 
  MapPin, 
  Bell, 
  Settings,
  ChevronRight,
  Droplets,
  Phone,
  CheckCircle2,
  Home,
  ShieldCheck,
  Navigation2,
  LogOut,
  Edit2,
  ArrowLeft,
  XCircle
} from 'lucide-react';
import { Donor, BloodGroup, EmergencyRequest } from './types';
import { MOCK_DONORS, BLOOD_GROUPS } from './constants';

type AppView = 
  | 'splash' 
  | 'login' 
  | 'userRegister' 
  | 'dashboard' 
  | 'donorRegister' 
  | 'donorList' 
  | 'emergencyRequest' 
  | 'alert' 
  | 'locationAccess' 
  | 'profile';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('splash');
  const [registeredUsers, setRegisteredUsers] = useState<any[]>([
    { name: 'Monisha', phone: '1234567890', email: 'monisha@example.com', pass: '123456', isAvailable: true, lastDonationDate: '2024-01-15' },
    { name: 'Bhavana', phone: '9876543210', email: 'bhavana@example.com', pass: 'bhavana123', isAvailable: true, lastDonationDate: '2023-11-20' }
  ]);
  const [user, setUser] = useState<any>(null);
  const [donors, setDonors] = useState<Donor[]>(MOCK_DONORS);
  const [activeRequest, setActiveRequest] = useState<EmergencyRequest | null>(null);
  const [revealedPhones, setRevealedPhones] = useState<Record<string, boolean>>({});
  const [location, setLocation] = useState<string>('');
  const [notifications, setNotifications] = useState<EmergencyRequest[]>([
    {
      id: 'mock-1',
      bloodGroup: 'O+',
      location: 'City Hospital, Koramanagala',
      requestedAt: new Date().toISOString(),
      requesterName: 'Aditi Rao',
      hospital: 'St. John\'s Medical Center',
      distance: 2.4
    },
    {
      id: 'mock-2',
      bloodGroup: 'A-',
      location: 'Private Residence, Indiranagar',
      requestedAt: new Date().toISOString(),
      requesterName: 'Vijay Kumar',
      distance: 8.1
    },
    {
      id: 'mock-3',
      bloodGroup: 'B+',
      location: 'Apollo Speciality, Jayanagar',
      requestedAt: new Date().toISOString(),
      requesterName: 'Suresh Raina',
      hospital: 'Apollo Hospitals',
      distance: 14.2
    }
  ]);
  const [showToast, setShowToast] = useState<EmergencyRequest | null>(null);

  // 1. Splash Screen Timer
  useEffect(() => {
    if (currentView === 'splash') {
      const timer = setTimeout(() => setCurrentView('login'), 2500);
      return () => clearTimeout(timer);
    }
  }, [currentView]);

  const handleLogin = (phone: string, pass: string) => {
    const existingUser = registeredUsers.find(u => u.phone === phone);
    
    if (!existingUser || existingUser.pass !== pass) {
      return false;
    }

    setUser(existingUser);
    setCurrentView('dashboard');
    return true;
  };

  const handleUserRegister = (name: string, phone: string, pass: string, bloodGroup: BloodGroup) => {
    const exists = registeredUsers.some(u => u.phone === phone);
    if (exists) {
      return { success: false, message: 'Account already exists with this phone number' };
    }

    const newUser = { 
      name, 
      phone, 
      email: name.toLowerCase().replace(/\s/g, '') + '@example.com', 
      pass,
      bloodGroup,
      isAvailable: true,
      lastDonationDate: null
    };

    setRegisteredUsers(prev => [...prev, newUser]);
    
    // Add to donor list automatically
    const newDonor: Donor = {
      id: `u-${Date.now()}`,
      name,
      bloodGroup,
      location: {
        lat: 12.9716,
        lng: 77.5946,
        address: 'Bangalore, Central'
      },
      phone,
      isAvailable: true,
      lastDonationDate: '1970-01-01' // "Never" represented by a very old date
    };
    setDonors(prev => [newDonor, ...prev]);

    setCurrentView('login');
    return { success: true };
  };

  const handleDonorRegister = (data: any) => {
    const newDonor: Donor = {
      id: Math.random().toString(36).substring(7),
      ...data,
      location: { lat: 12.9716, lng: 77.5946, address: 'Bangalore' }
    };
    setDonors([newDonor, ...donors]);
    if (user) setUser({ ...user, bloodGroup: data.bloodGroup });
    setCurrentView('dashboard');
  };

  const handleBroadcast = (bg: BloodGroup, loc: string) => {
    const request: EmergencyRequest = {
      id: Math.random().toString(36).substring(7),
      bloodGroup: bg,
      location: loc,
      requestedAt: new Date().toISOString(),
      requesterName: user?.name || 'Guest'
    };
    setActiveRequest(request);
    
    // Simulate "Other members get notification"
    // In this prototype, we'll auto-add it to our own notifications list after a short delay
    // to simulate the "network" aspect.
    setTimeout(() => {
      setNotifications(prev => [request, ...prev]);
      setShowToast(request);
      setTimeout(() => setShowToast(null), 5000);
    }, 2000);

    setCurrentView('alert');
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-background shadow-2xl relative overflow-hidden font-sans">
      {/* Android Status Bar */}
      <div className="h-7 bg-white/80 backdrop-blur-sm flex items-center justify-between px-5 text-[10px] font-bold text-zinc-500 z-50">
        <span>9:41 AM</span>
        <div className="flex gap-1.5 items-center">
          <Navigation2 className="w-2.5 h-2.5" />
          <div className="w-3.5 h-3.5 border-1.5 border-zinc-300 rounded-xs"></div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {currentView === 'splash' && <SplashScreenView key="splash" />}
        
        {currentView === 'login' && (
          <LoginView 
            key="login" 
            onLogin={handleLogin} 
            onGoRegister={() => setCurrentView('userRegister')} 
          />
        )}

        {currentView === 'userRegister' && (
          <UserRegisterView 
            key="userReg" 
            onRegister={handleUserRegister} 
            onGoLogin={() => setCurrentView('login')} 
          />
        )}

        {currentView === 'locationAccess' && (
          <LocationAccessView 
            key="location" 
            onGrant={(loc) => { setLocation(loc); setCurrentView('emergencyRequest'); }} 
          />
        )}

        {/* Protected Navigation Layout */}
        {!['splash', 'login', 'userRegister', 'locationAccess'].includes(currentView) && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex flex-col h-full overflow-hidden"
          >
            <Header 
              title={currentView.charAt(0).toUpperCase() + currentView.slice(1).replace(/([A-Z])/g, ' $1')}
              onBack={() => setCurrentView('dashboard')} 
              showBack={currentView !== 'dashboard'}
              onProfile={() => setCurrentView('profile')}
              onNavigate={setCurrentView}
              notificationCount={notifications.length}
            />

            <AnimatePresence>
              {showToast && (
                <motion.div 
                  initial={{ y: -100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -100, opacity: 0 }}
                  className="absolute top-20 left-4 right-4 z-[110] bg-red-600 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-4 cursor-pointer"
                  onClick={() => { setCurrentView('alert'); setShowToast(null); }}
                >
                  <div className="bg-white/20 p-2 rounded-xl">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Emergency Alert</p>
                    <p className="font-bold text-sm tracking-tight">{showToast.bloodGroup} needed at {showToast.location}</p>
                  </div>
                  <XCircle className="w-5 h-5 opacity-40" onClick={(e) => { e.stopPropagation(); setShowToast(null); }} />
                </motion.div>
              )}
            </AnimatePresence>
            
            <main className="flex-1 overflow-y-auto no-scrollbar">
              <AnimatePresence mode="wait">
                {currentView === 'dashboard' && <DashboardView key="dash" user={user} onNavigate={setCurrentView} notifications={notifications} />}
                {currentView === 'donorRegister' && <DonorRegistrationView key="donorReg" onRegister={handleDonorRegister} />}
                {currentView === 'donorList' && (
                  <DonorListView 
                    key="donorList" 
                    donors={donors} 
                    revealedPhones={revealedPhones} 
                    onReveal={(id) => setRevealedPhones(prev => ({...prev, [id]: true}))} 
                  />
                )}
                {currentView === 'emergencyRequest' && (
                  <EmergencyRequestView 
                    key="emergency" 
                    location={location} 
                    onGetLocation={() => setCurrentView('locationAccess')} 
                    onBroadcast={handleBroadcast} 
                  />
                )}
                {currentView === 'alert' && (
                  <AlertView 
                    key="alert" 
                    request={activeRequest} 
                    notifications={notifications} 
                    onAcceptRequest={(req: EmergencyRequest) => {
                      const newDonor: Donor = {
                        id: `r-${Date.now()}`,
                        name: req.requesterName,
                        bloodGroup: req.bloodGroup,
                        location: {
                          lat: 12.9716,
                          lng: 77.5946,
                          address: req.location || 'Bangalore'
                        },
                        phone: '9988776655', // Mock phone for requester
                        isAvailable: true,
                        lastDonationDate: null
                      };
                      setDonors(prev => [newDonor, ...prev]);
                    }}
                  />
                )}
                {currentView === 'profile' && (
                  <ProfileView 
                    key="profile" 
                    user={user} 
                    onUpdateUser={(updatedUser: any) => {
                      setUser((u: any) => u ? { ...u, ...updatedUser } : null);
                      setDonors((prev: Donor[]) => prev.map(d => 
                        d.phone === user.phone ? { ...d, ...updatedUser } : d
                      ));
                    }}
                    onLogout={() => { setUser(null); setCurrentView('login'); }}
                    onToggle={() => {
                      const newAvailable = !user.isAvailable;
                      setUser((u: any) => u ? {...u, isAvailable: newAvailable} : null);
                      // Sync with donors list
                      setDonors((prev: Donor[]) => prev.map(d => 
                        d.phone === user.phone ? { ...d, isAvailable: newAvailable } : d
                      ));
                    }}
                  />
                )}
              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------- SCREENS ----------------

function SplashScreenView() {
  return (
    <motion.div 
      exit={{ opacity: 0, scale: 1.1 }}
      className="absolute inset-0 z-[100] bg-white flex flex-col items-center justify-center p-8 text-center"
    >
      <motion.div 
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: [1, 1.1, 1], opacity: 1 }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="bg-primary p-6 rounded-[2.5rem] shadow-2xl shadow-primary/30 mb-6"
      >
        <Heart className="w-16 h-16 text-white fill-white" />
      </motion.div>
      <h1 className="text-3xl font-display font-black text-zinc-900 tracking-tighter">
        Rakta-Seva <span className="text-primary font-black uppercase text-sm tracking-[0.2em] block mt-1">Connect</span>
      </h1>
      <div className="mt-12 flex gap-1">
        {[0, 1, 2].map(i => (
          <motion.div 
            key={i}
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ repeat: Infinity, delay: i * 0.2, duration: 1 }}
            className="w-2 h-2 bg-primary rounded-full"
          />
        ))}
      </div>
    </motion.div>
  );
}

function LoginView({ onLogin, onGoRegister }: any) {
  const [phone, setPhone] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const validate = () => {
    if (!phone || !pass) {
      setError('Please fill all required fields');
      return;
    }
    const success = onLogin(phone, pass);
    if (!success) {
      setError('Invalid credentials. Note: Bhavana (9876543210 / bhavana123)');
    }
  };

  return (
    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="p-8 flex flex-col h-full bg-white">
      <div className="mt-16 mb-12">
        <Heart className="w-12 h-12 text-primary mb-4" />
        <h2 className="text-4xl font-display font-black text-zinc-900 tracking-tighter leading-tight">Welcome Back</h2>
        <p className="text-zinc-500 font-medium">Log in to your account</p>
      </div>

      <div className="space-y-4 mb-8">
        <Input label="Email / Phone" placeholder="e.g. +91 9876543210" value={phone} onChange={(e: any) => setPhone(e.target.value)} />
        <Input label="Password" type="password" placeholder="••••••••" value={pass} onChange={(e: any) => setPass(e.target.value)} />
        {error && (
          <p className="text-xs font-bold text-red-500 uppercase tracking-wider bg-red-50 p-2 rounded-lg border border-red-100">{error}</p>
        )}
      </div>

      <button onClick={validate} className="w-full py-5 bg-primary text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all">
        Login
      </button>

      <button onClick={onGoRegister} className="mt-6 w-full text-center text-zinc-400 font-bold text-xs uppercase tracking-widest">
        Don't have an account? <span className="text-primary">Register</span>
      </button>
    </motion.div>
  );
}

function UserRegisterView({ onRegister, onGoLogin }: any) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleReg = () => {
    if (!name || !phone || !pass || !bloodGroup) {
      setError('Please fill all required fields');
      return;
    }
    if (pass !== confirm) {
      setError('Passwords do not match');
      return;
    }
    
    setError('');
    const result = onRegister(name, phone, pass, bloodGroup);
    if (result?.success) {
      setSuccess(true);
    } else if (result?.message) {
      setError(result.message);
    }
  };

  if (success) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-white">
        <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </motion.div>
        <h3 className="text-2xl font-bold text-zinc-900">Registration Success!</h3>
        <p className="text-zinc-500 text-sm mt-2">Redirecting to login...</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="p-8 flex flex-col h-full bg-white overflow-y-auto">
      <div className="mt-8 mb-8">
        <h2 className="text-3xl font-display font-black text-zinc-900 tracking-tighter leading-tight">Create Account</h2>
        <p className="text-zinc-500 font-medium">Be a part of our life-saving bridge</p>
      </div>

      <div className="space-y-4 mb-6">
        <Input label="Name" placeholder="Full Name" value={name} onChange={(e: any) => setName(e.target.value)} />
        <Input label="Phone Number" placeholder="e.g. 1234567890" value={phone} onChange={(e: any) => setPhone(e.target.value)} />
        
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-4">Blood Group</label>
          <div className="grid grid-cols-4 gap-2">
            {BLOOD_GROUPS.map((group) => (
              <button
                key={group}
                onClick={() => setBloodGroup(group as BloodGroup)}
                className={`py-3 rounded-xl text-xs font-bold transition-all border ${
                  bloodGroup === group 
                    ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                    : 'bg-zinc-50 text-zinc-500 border-zinc-100'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        <Input label="Password" type="password" placeholder="••••••••" value={pass} onChange={(e: any) => setPass(e.target.value)} />
        <Input label="Confirm Password" type="password" placeholder="••••••••" value={confirm} onChange={(e: any) => setConfirm(e.target.value)} />
        
        {error && (
          <p className="text-xs font-bold text-red-500 bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>
        )}
      </div>

      <button onClick={handleReg} className="w-full py-5 bg-primary text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all">
        Register
      </button>

      <button onClick={onGoLogin} className="mt-6 mb-8 w-full text-center text-zinc-400 font-bold text-xs uppercase tracking-widest">
        Already a member? <span className="text-primary">Login</span>
      </button>
    </motion.div>
  );
}

function DashboardView({ user, onNavigate, notifications }: any) {
  const nearbyUrgent = notifications.filter((n: any) => n.distance && n.distance < 10).length;

  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display font-black text-zinc-900 tracking-tighter italic uppercase">Hello, {user?.name.split(' ')[0]}!</h2>
          <p className="text-zinc-500 text-sm font-medium">Monitoring your local network...</p>
        </div>
        <button onClick={() => onNavigate('profile')} className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 border border-zinc-100 shadow-sm relative group overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <User className="w-6 h-6 relative z-10" />
        </button>
      </div>

      <div className="grid gap-4">
        <DashboardCard 
          title="Find Donors" 
          desc="View verified donors near you" 
          icon={<Search className="w-6 h-6" />} 
          color="bg-zinc-900" 
          onClick={() => onNavigate('donorList')} 
        />
        <DashboardCard 
          title="Request Blood" 
          desc="Initiate emergency broadcast" 
          icon={<AlertTriangle className="w-6 h-6" />} 
          color="bg-red-600" 
          onClick={() => onNavigate('emergencyRequest')} 
        />
        <DashboardCard 
          title="Active Alerts" 
          desc={nearbyUrgent > 0 ? "URGENT MATCHES NEARBY ( <10KM )" : "View incoming emergency requests"} 
          icon={<Bell className="w-6 h-6" />} 
          color={nearbyUrgent > 0 ? "bg-red-500 shadow-red-500/20" : "bg-primary shadow-primary/20"} 
          onClick={() => onNavigate('alert')} 
          badge={notifications.length > 0 ? notifications.length : null}
          urgent={nearbyUrgent > 0}
        />
      </div>
    </motion.div>
  );
}

function DonorRegistrationView({ onRegister }: any) {
  const [formData, setFormData] = useState({ name: '', bloodGroup: 'B+' as BloodGroup, phone: '', lastDonationDate: '', isAvailable: true });
  const [success, setSuccess] = useState(false);

  const handle = () => {
    setSuccess(true);
    setTimeout(() => onRegister(formData), 2000);
  };

  if (success) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <motion.div animate={{ scale: [1, 1.2, 1] }} className="w-20 h-20 bg-primary text-white rounded-full flex items-center justify-center mb-4">
          <Heart className="w-10 h-10 fill-white" />
        </motion.div>
        <h3 className="text-xl font-bold">Information Saved</h3>
        <p className="text-sm text-zinc-500">Your profile is now active in the network.</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ x: 30 }} animate={{ x: 0 }} className="p-6 space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Donor Information</h2>
      <div className="space-y-4">
        <Input label="Name" placeholder="Donor Name" value={formData.name} onChange={(e: any) => setFormData({...formData, name: e.target.value})} />
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Blood Group</label>
            <select 
              className="w-full bg-zinc-50 border border-zinc-100 p-4 rounded-2xl outline-none"
              value={formData.bloodGroup}
              onChange={(e: any) => setFormData({...formData, bloodGroup: e.target.value as BloodGroup})}
            >
              {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <Input label="Phone" placeholder="Mobile" value={formData.phone} onChange={(e: any) => setFormData({...formData, phone: e.target.value})} />
        </div>
        <Input label="Last Donation Date" type="date" value={formData.lastDonationDate} onChange={(e: any) => setFormData({...formData, lastDonationDate: e.target.value})} />
        
        <div className="flex items-center justify-between p-5 bg-zinc-50 rounded-[2rem] border border-zinc-100">
          <div>
            <span className="font-bold block text-sm">Visibility Status</span>
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Mark yourself available</span>
          </div>
          <button 
            onClick={() => setFormData({...formData, isAvailable: !formData.isAvailable})}
            className={`w-12 h-6 rounded-full relative transition-colors ${formData.isAvailable ? 'bg-primary' : 'bg-zinc-300'}`}
          >
            <motion.div animate={{ x: formData.isAvailable ? 24 : 0 }} className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm" />
          </button>
        </div>
      </div>
      <button onClick={handle} className="w-full py-5 bg-primary text-white rounded-[2rem] font-bold uppercase tracking-widest shadow-lg shadow-primary/20">Register as Donor</button>
    </motion.div>
  );
}

function DonorListView({ donors, revealedPhones, onReveal }: any) {
  const [msg, setMsg] = useState('');

  const handle = (id: string) => {
    onReveal(id);
    setMsg('Contact donor now');
    setTimeout(() => setMsg(''), 3000);
  };

  const filtered = donors.filter((d: Donor) => {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    return d.isAvailable && new Date(d.lastDonationDate) < ninetyDaysAgo;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Active Donors</h2>
        <span className="text-[10px] font-black bg-green-100 text-green-600 px-3 py-1 rounded-full">{filtered.length} READY</span>
      </div>

      <AnimatePresence>
        {msg && <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="bg-zinc-900 text-white p-3 rounded-2xl text-center text-xs font-bold shadow-xl">{msg}</motion.div>}
      </AnimatePresence>

      <div className="space-y-4">
        {filtered.map((d: Donor) => (
          <div key={d.id} className="bg-white p-5 rounded-[2.5rem] border border-zinc-100 shadow-sm relative overflow-hidden group">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary/5 rounded-[1.8rem] flex items-center justify-center font-black text-xl text-primary border border-primary/10">{d.bloodGroup}</div>
              <div className="flex-1">
                <h4 className="font-bold text-zinc-900 text-lg leading-tight">{d.name}</h4>
                <p className="text-xs text-zinc-400 font-medium">Verified Blood Donor</p>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-zinc-50 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Status</span>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                  <span className="text-[10px] font-bold text-zinc-900 uppercase">Available</span>
                </div>
              </div>
              
              {!revealedPhones[d.id] ? (
                <button onClick={() => handle(d.id)} className="px-5 py-2.5 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/10 active:scale-95 transition-all">Accept Request</button>
              ) : (
                <a href={`tel:${d.phone}`} className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-green-500/20"><Phone className="w-3 h-3" /> {d.phone}</a>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function EmergencyRequestView({ location, onGetLocation, onBroadcast }: any) {
  const [bg, setBg] = useState<BloodGroup>('B+');
  const [showPop, setShowPop] = useState(false);

  return (
    <motion.div className="p-6 space-y-8">
      <div className="text-center space-y-2 py-4">
        <h2 className="text-4xl font-display font-black text-zinc-900 tracking-tighter">Emergency Request</h2>
        <p className="text-zinc-500 text-sm font-medium">Initiate immediate response network.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Required Blood Group</label>
          <div className="flex flex-wrap gap-2">
            {BLOOD_GROUPS.map(b => (
              <button key={b} onClick={() => setBg(b)} className={`w-12 h-12 rounded-2xl font-black text-sm transition-all ${bg === b ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/30' : 'bg-zinc-50 text-zinc-400 border border-zinc-100'}`}>
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Location</label>
          <div className="relative">
            <input readOnly placeholder="Address..." value={location} className="w-full bg-zinc-50 border border-zinc-100 p-5 pl-12 rounded-[2rem] outline-none font-medium" />
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <button onClick={onGetLocation} className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-primary/10 text-primary rounded-xl text-[8px] font-black uppercase tracking-widest">Get Location</button>
          </div>
        </div>
      </div>

      <button onClick={() => setShowPop(true)} className="w-full py-7 bg-red-600 text-white rounded-[2.5rem] font-black text-xl shadow-2xl shadow-red-600/30 active:scale-95 transition-all">
        REQUEST BLOOD
      </button>

      <AnimatePresence>
        {showPop && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end p-6">
            <motion.div initial={{ y: 100 }} animate={{ y: 0 }} className="bg-white w-full rounded-[3rem] p-8 text-center space-y-6">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-600 mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black tracking-tight">Confirm Broadcast?</h3>
              <p className="text-sm text-zinc-500">This will notify 12 nearby {bg} donors instantly. Are you in a medical emergency?</p>
              <div className="space-y-3 pt-4">
                <button onClick={() => onBroadcast(bg, location)} className="w-full py-5 bg-red-600 text-white rounded-3xl font-black uppercase tracking-widest">Confirm Request</button>
                <button onClick={() => setShowPop(false)} className="w-full text-zinc-400 font-bold uppercase text-[10px] tracking-widest">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function AlertView({ request, notifications, onAcceptRequest }: any) {
  const [acceptedIds, setAcceptedIds] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  const handleDonate = (req: EmergencyRequest) => {
    setAcceptedIds(prev => [...prev, req.id]);
    setStatusMsg(`Connecting you with ${req.requesterName}...`);
    if (onAcceptRequest) onAcceptRequest(req);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const nearbyUrgent = notifications.filter((n: any) => n.distance && n.distance < 10).length;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {statusMsg && (
          <motion.div 
            initial={{ y: -20, opacity: 0 }} 
            animate={{ y: 10, opacity: 1 }} 
            exit={{ y: -20, opacity: 0 }}
            className="fixed top-20 left-6 right-6 z-[120] bg-zinc-900 text-white p-4 rounded-2xl text-center text-xs font-black uppercase tracking-widest shadow-2xl"
          >
            {statusMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Radar Effect Section */}
      <div className="flex flex-col items-center justify-center py-6 bg-zinc-50 rounded-[2.5rem] border border-zinc-100 overflow-hidden relative">
        <motion.div 
          animate={{ scale: [1, 2], opacity: [0.3, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
          className={`absolute w-32 h-32 ${nearbyUrgent > 0 ? 'bg-red-500/20' : 'bg-primary/20'} rounded-full`}
        />
        <motion.div 
          animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeOut", delay: 0.5 }}
          className={`absolute w-32 h-32 ${nearbyUrgent > 0 ? 'bg-red-500/10' : 'bg-primary/10'} rounded-full`}
        />
        <div className="relative bg-white p-6 rounded-full shadow-lg">
          <Bell className={`w-8 h-8 ${nearbyUrgent > 0 ? 'text-red-500' : 'text-primary'} animate-bounce`} />
        </div>
        <div className="mt-8 text-center relative z-10">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Monitoring Network</p>
          <div className="flex items-center justify-center gap-2 mt-1">
            <div className={`w-1.5 h-1.5 ${nearbyUrgent > 0 ? 'bg-red-500' : 'bg-green-500'} rounded-full animate-pulse`} />
            <span className="text-xs font-bold text-zinc-700">
              {nearbyUrgent > 0 ? 'URGENT MATCHES FOUND' : 'Live Scanning'} • {notifications.length + (request ? 1 : 0)} Active
            </span>
          </div>
        </div>
      </div>

      {request && (
        <div className="bg-zinc-900 rounded-[3rem] p-8 text-white space-y-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-600 rounded-2xl animate-pulse">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black italic tracking-tighter">YOUR REQUEST</h3>
          </div>
          <div className="space-y-2">
            <p className="text-primary font-black text-3xl tracking-tighter">Broadcasting ({request.bloodGroup})</p>
            <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium">
              <MapPin className="w-4 h-4 text-primary" /> {request.location}
            </div>
          </div>
          <div className="pt-8 border-t border-white/10 flex items-center justify-between">
            <span className="text-[10px] font-mono opacity-50 uppercase tracking-widest font-black">Active BroadCast</span>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase text-green-500">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
              Live
            </div>
          </div>
        </div>
      )}

      {notifications.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
            Other Requests
            <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-black uppercase">Nearby</span>
          </h2>
          <div className="space-y-4">
            {notifications.map(n => (
              <motion.div 
                key={n.id}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className={`p-6 rounded-[2.5rem] border ${n.distance < 10 ? 'bg-red-50 border-red-100' : 'bg-white border-zinc-100'} shadow-sm space-y-4 relative overflow-hidden`}
              >
                {n.distance < 10 && (
                  <div className="absolute top-0 right-0 bg-red-500 text-white px-4 py-1 rounded-bl-2xl text-[8px] font-black uppercase tracking-widest">
                    High Priority • {n.distance}km
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${n.distance < 10 ? 'bg-red-500 text-white shadow-red-500/20' : 'bg-red-50 text-red-600'} rounded-2xl flex items-center justify-center font-black text-lg shadow-lg`}>
                    {n.bloodGroup}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-zinc-900">{n.requesterName}</h4>
                    <div className="flex items-center gap-1 text-zinc-400 text-[10px] font-bold uppercase tracking-widest">
                      <MapPin className={`w-3 h-3 ${n.distance < 10 ? 'text-red-400' : 'text-zinc-300'}`} /> {n.location}
                    </div>
                    {n.hospital && (
                      <div className="flex items-center gap-1 mt-1 bg-green-50 w-fit px-1.5 py-0.5 rounded-md border border-green-100">
                        <div className="w-1 h-1 bg-green-500 rounded-full" />
                        <span className="text-[8px] font-black uppercase tracking-tighter text-green-700">Verified: {n.hospital}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] font-mono text-zinc-300">NOW</span>
                </div>
                <button 
                  onClick={() => handleDonate(n)}
                  disabled={acceptedIds.includes(n.id)}
                  className={`w-full py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95 ${
                    acceptedIds.includes(n.id) 
                      ? 'bg-green-500 text-white shadow-green-500/10' 
                      : (n.distance < 10 ? 'bg-red-600 text-white shadow-red-600/30' : 'bg-zinc-900 text-white shadow-zinc-900/10')
                  }`}
                >
                  {acceptedIds.includes(n.id) ? 'Request Accepted ✓' : 'I can Donate'}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function LocationAccessView({ onGrant }: any) {
  const [asking, setAsking] = useState(false);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col p-8 bg-zinc-50 relative">
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
        <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-xl flex items-center justify-center text-primary relative">
          <MapPin className="w-10 h-10" />
          <div className="absolute inset-0 bg-primary/5 rounded-[2.5rem] animate-ping" />
        </div>
        <h2 className="text-3xl font-display font-black text-zinc-900">Location Access</h2>
        <p className="text-sm text-zinc-500 px-6 font-medium leading-relaxed">Please enable location access to find donor matches near you.</p>
        <button onClick={() => setAsking(true)} className="w-full py-5 bg-zinc-900 text-white rounded-[2rem] font-bold uppercase tracking-widest shadow-xl active:scale-95 transition-all">Allow Location Access</button>
      </div>

      <AnimatePresence>
        {asking && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-50 bg-black/20 flex items-center justify-center p-8">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-[2rem] p-8 w-full max-w-sm text-center shadow-2xl">
              <Navigation2 className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h4 className="text-lg font-bold mb-2">Allow "Rakta-Seva" to access your location?</h4>
              <p className="text-xs text-zinc-400 mb-8">Used to help find blood donors near you during emergencies.</p>
              <div className="space-y-2 border-t pt-4">
                <button onClick={() => onGrant('Bangalore, Central')} className="w-full py-3 text-blue-600 font-bold text-sm">While using the app</button>
                <button onClick={() => setAsking(false)} className="w-full py-3 text-zinc-400 font-bold text-sm">Deny</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ProfileView({ user, onLogout, onToggle, onUpdateUser }: any) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ 
    name: user?.name || '', 
    phone: user?.phone || '', 
    email: user?.email || '',
    bloodGroup: user?.bloodGroup || 'O+',
    lastDonationDate: user?.lastDonationDate || ''
  });

  const handleSave = () => {
    onUpdateUser(editData);
    setIsEditing(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 space-y-8">
      <div className="flex items-center gap-6">
        <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center text-primary relative border border-primary/20">
          <User className="w-12 h-12" />
          <div className="absolute -bottom-1 -right-1 bg-white p-2 rounded-xl shadow-sm border border-zinc-100 font-black text-[10px] text-red-600">
            {user?.bloodGroup || 'O+'}
          </div>
        </div>
        <div className="flex-1">
          {isEditing ? (
            <div className="space-y-2">
              <input 
                className="w-full bg-zinc-50 border border-zinc-200 p-2 rounded-lg text-sm font-bold"
                value={editData.name}
                onChange={(e) => setEditData({...editData, name: e.target.value})}
                placeholder="Name"
              />
              <input 
                className="w-full bg-zinc-50 border border-zinc-200 p-2 rounded-lg text-xs"
                value={editData.email}
                onChange={(e) => setEditData({...editData, email: e.target.value})}
                placeholder="Email"
              />
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-black text-zinc-900 tracking-tight">{user?.name}</h2>
              <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mb-2">{user?.email}</p>
            </>
          )}
          <div className="flex gap-2">
            <span className="bg-zinc-100 text-[8px] font-black px-2 py-1 rounded-md uppercase text-zinc-500">USER ID: UIX-941</span>
            <span className="bg-primary/10 text-[8px] font-black px-2 py-1 rounded-md uppercase text-primary">TYPE: DONOR</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {isEditing && (
          <div className="bg-white p-6 rounded-[2.5rem] border border-primary/20 shadow-sm space-y-6">
            <Input label="Phone Number" value={editData.phone} onChange={(e: any) => setEditData({...editData, phone: e.target.value})} />
            
            <Input label="Last Donation" type="date" value={editData.lastDonationDate} onChange={(e: any) => setEditData({...editData, lastDonationDate: e.target.value})} />

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-4">Blood Group</label>
              <div className="grid grid-cols-4 gap-2">
                {BLOOD_GROUPS.map((group) => (
                  <button
                    key={group}
                    onClick={() => setEditData({...editData, bloodGroup: group})}
                    className={`py-2 rounded-xl text-[10px] font-bold transition-all border ${
                      editData.bloodGroup === group 
                        ? 'bg-primary text-white border-primary shadow-sm' 
                        : 'bg-zinc-50 text-zinc-500 border-zinc-100'
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleSave} 
              className="w-full py-4 bg-primary text-white rounded-2xl font-bold uppercase tracking-widest text-xs shadow-lg shadow-primary/20"
            >
              Save Changes
            </button>
          </div>
        )}

        <div className="bg-white p-6 rounded-[2.5rem] border border-zinc-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-bold text-zinc-900">Donor Status</span>
              <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${user?.isAvailable ? 'text-green-500' : 'text-red-500'}`}>
                {user?.isAvailable ? 'Available to Donate' : 'Currently Unavailable'}
              </span>
            </div>
            <button onClick={onToggle} className={`w-12 h-6 rounded-full relative transition-colors ${user?.isAvailable ? 'bg-green-500' : 'bg-red-500'}`}>
              <motion.div animate={{ x: user?.isAvailable ? 24 : 0 }} className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm" />
            </button>
          </div>
          <div className="h-px bg-zinc-50" />
          <div className="flex items-center justify-between">
            <span className="font-bold text-zinc-900">Blood Group</span>
            <span className="bg-red-50 text-red-600 px-3 py-1 rounded-lg font-black text-sm">{user?.bloodGroup || 'O+'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-zinc-900">Phone</span>
            <span className="text-zinc-500 font-bold text-sm tracking-tighter">{user?.phone}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-zinc-900">Last Donation</span>
            <span className="text-zinc-500 font-bold text-sm">
              {user?.lastDonationDate ? new Date(user.lastDonationDate).toLocaleDateString() : 'No record'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="bg-zinc-50 p-5 rounded-[2rem] border border-zinc-100 flex flex-col items-center gap-2"
          >
            <Edit2 className="w-5 h-5 text-zinc-400" />
            <span className="text-[10px] font-black uppercase text-zinc-500">{isEditing ? 'Cancel' : 'Edit Info'}</span>
          </button>
          <button onClick={onLogout} className="bg-zinc-50 p-5 rounded-[2rem] border border-zinc-100 flex flex-col items-center gap-2">
            <LogOut className="w-5 h-5 text-red-500" />
            <span className="text-[10px] font-black uppercase text-red-500">Logout</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ---------------- HELPERS ----------------

function Header({ title, onBack, showBack, onProfile, onNavigate, notificationCount }: any) {
  return (
    <header className="px-5 py-4 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-zinc-100 z-[100]">
      <div className="flex items-center gap-3">
        {showBack && (
          <button onClick={onBack} className="p-2 bg-zinc-50 rounded-xl hover:bg-zinc-100 active:scale-90 transition-all">
            <ArrowLeft className="w-4 h-4 text-zinc-600" />
          </button>
        )}
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-primary fill-primary" />
          <h1 className="font-display font-black text-xl tracking-tight text-zinc-900 leading-none">Rakta</h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative">
          <button 
            onClick={() => onNavigate('alert')}
            className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 border border-zinc-100 active:scale-95 transition-all"
          >
            <Bell className="w-5 h-5" />
          </button>
          {notificationCount > 0 && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white">
              {notificationCount}
            </div>
          )}
        </div>
        <button onClick={onProfile} className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 border border-zinc-100">
          <User className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div className="space-y-1.5 flex-1">
      <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">{label}</label>
      <input {...props} className="w-full bg-zinc-50 border border-zinc-100 p-4 px-5 rounded-[1.5rem] outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium text-zinc-900 placeholder:text-zinc-300" />
    </div>
  );
}

function DashboardCard({ title, desc, icon, color, onClick, badge, urgent }: any) {
  return (
    <button onClick={onClick} className={`${color} p-6 rounded-[2.5rem] text-white flex items-center gap-5 shadow-2xl active:scale-[0.98] transition-all text-left relative overflow-hidden group`}>
      {urgent && (
        <motion.div 
          animate={{ opacity: [0, 0.2, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute inset-0 bg-white"
        />
      )}
      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="bg-white/20 p-4 rounded-2xl relative z-10">
        {icon}
      </div>
      <div className="flex-1 relative z-10">
        <div className="flex items-center gap-2">
          <h4 className="font-bold text-lg leading-tight">{title}</h4>
          {badge && (
            <span className={`${urgent ? 'bg-white text-red-600' : 'bg-white text-primary'} text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse`}>
              {badge}
            </span>
          )}
        </div>
        <p className="text-xs opacity-60 font-medium uppercase tracking-tighter">{desc}</p>
      </div>
      <ChevronRight className="w-5 h-5 opacity-40 shrink-0 relative z-10" />
    </button>
  );
}
