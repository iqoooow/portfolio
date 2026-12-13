import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
    LogOut,
    LayoutDashboard,
    Database,
    User,
    MessageSquare,
    Code,
    Layout as LayoutIcon,
    Quote,
    Activity,
    Menu,
    X,
    BookOpen,
} from 'lucide-react';
import { useNavigate, Routes, Route, Link, useLocation } from 'react-router-dom';
import SEO from '../../components/SEO';
import ThemeToggle from '../../components/ui/ThemeToggle';
import ProjectsManager from './ProjectsManager';
import ProfileManager from './ProfileManager';
import MessagesManager from './MessagesManager';
import SkillsManager from './SkillsManager';
import ServicesManager from './ServicesManager';
import TestimonialsManager from './TestimonialsManager';
import BlogsManager from './BlogsManager';

const SidebarLink = ({ to, icon, label, currentPath }) => {
    const isActive = currentPath === to || (to !== '/admin' && currentPath.startsWith(to));
    const IconComponent = icon;
    return (
        <Link
            to={to}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded text-sm font-medium transition-colors border ${
                isActive
                    ? 'bg-[var(--bg)] text-[var(--gold)] border-[var(--gold)]'
                    : 'border-transparent text-[var(--mute)] hover:text-[var(--text)] hover:bg-[color-mix(in_srgb,var(--bg)_60%,transparent)]'
            }`}
        >
            <IconComponent size={17} className={isActive ? 'text-[var(--gold)]' : 'text-[var(--mute)]'} />
            {label}
        </Link>
    );
};

const DashboardOverview = () => {
    const [stats, setStats] = useState({ messages: 0, projects: 0, skills: 0 });

    useEffect(() => {
        const getStats = async () => {
            const [msg, prj, skl] = await Promise.all([
                supabase.from('messages').select('*', { count: 'exact', head: true }),
                supabase.from('projects').select('*', { count: 'exact', head: true }),
                supabase.from('skills').select('*', { count: 'exact', head: true }),
            ]);
            setStats({
                messages: msg.count || 0,
                projects: prj.count || 0,
                skills: skl.count || 0,
            });
        };
        getStats();
    }, []);

    const cards = [
        { title: 'New Messages', count: stats.messages, icon: MessageSquare, to: '/admin/messages' },
        { title: 'Active Projects', count: stats.projects, icon: Database, to: '/admin/projects' },
        { title: 'Skills Listed', count: stats.skills, icon: Code, to: '/admin/skills' },
    ];

    return (
        <div>
            <header className="mb-8 flex flex-wrap justify-between items-end gap-4">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.028em] text-[var(--text)] mb-1">
                        Dashboard
                    </h1>
                    <p className="text-sm text-[var(--mute)]">System status and overview</p>
                </div>
                <div className="flex items-center gap-2 px-3.5 py-1.5 bg-[var(--panel)] border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] text-[var(--gold)] rounded text-xs font-mono">
                    <Activity size={14} /> All Systems Operational
                </div>
            </header>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {cards.map((c) => (
                    <Link key={c.to} to={c.to} className="surface-panel p-6 group block">
                        <div className="flex justify-between items-start mb-5">
                            <div className="w-10 h-10 rounded border border-[color-mix(in_srgb,var(--light)_40%,transparent)] bg-[var(--bg)] flex-center text-[var(--gold)]">
                                <c.icon size={20} />
                            </div>
                            <div className="text-3xl font-semibold text-[var(--text)]">{c.count}</div>
                        </div>
                        <h3 className="text-sm text-[var(--mute)] font-medium mb-1">{c.title}</h3>
                        <p className="text-xs font-mono text-[var(--light)] group-hover:text-[var(--gold)] transition-colors">
                            Manage &rarr;
                        </p>
                    </Link>
                ))}
            </div>

            <div className="mt-8 surface-panel p-6">
                <h3 className="text-base font-semibold text-[var(--text)] mb-4">Quick Actions</h3>
                <div className="flex flex-wrap gap-3">
                    <Link to="/admin/profile" className="btn btn-outline">
                        Update Profile
                    </Link>
                    <Link to="/admin/services" className="btn btn-outline">
                        Manage Services
                    </Link>
                    <Link to="/" className="btn btn-outline">
                        View Live Site
                    </Link>
                </div>
            </div>
        </div>
    );
};

const Dashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [openAtPath, setOpenAtPath] = useState(null);
    const isMobileMenuOpen = openAtPath === location.pathname;

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/admin/login');
    };

    return (
        <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex">
            <SEO title="Admin Dashboard" robots="noindex, nofollow" />

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-[var(--panel)] border-b border-[color-mix(in_srgb,var(--mute)_25%,transparent)] z-30 flex items-center justify-between px-4">
                <div className="text-lg font-semibold text-[var(--gold)] tracking-tight">
                    iqooow Admin
                </div>
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <button
                        type="button"
                        onClick={() => setOpenAtPath(isMobileMenuOpen ? null : location.pathname)}
                        className="h-9 w-9 inline-flex items-center justify-center rounded border border-[color-mix(in_srgb,var(--mute)_35%,transparent)] text-[var(--text)]"
                        aria-label="Toggle admin navigation"
                    >
                        {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>

            {isMobileMenuOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/60 z-30 backdrop-blur-sm"
                    onClick={() => setOpenAtPath(null)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`w-68 w-72 bg-[var(--panel)] border-r border-[color-mix(in_srgb,var(--mute)_22%,transparent)] p-5 flex flex-col fixed h-full z-40 transition-transform duration-300 ${
                    isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
                }`}
            >
                <div className="flex items-center justify-between mb-8">
                    <Link to="/admin" className="text-xl font-semibold text-[var(--gold)] tracking-tight">
                        iqooow Admin
                    </Link>
                    <div className="hidden md:block">
                        <ThemeToggle />
                    </div>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto">
                    <SidebarLink to="/admin" icon={LayoutDashboard} label="Overview" currentPath={location.pathname} />
                    <div className="pt-4 pb-1.5 px-3 font-mono text-[11px] text-[var(--mute)] uppercase tracking-wider">
                        Content
                    </div>
                    <SidebarLink to="/admin/profile" icon={User} label="Profile" currentPath={location.pathname} />
                    <SidebarLink to="/admin/skills" icon={Code} label="Skills" currentPath={location.pathname} />
                    <SidebarLink to="/admin/services" icon={LayoutIcon} label="Services" currentPath={location.pathname} />
                    <SidebarLink to="/admin/projects" icon={Database} label="Projects" currentPath={location.pathname} />
                    <div className="pt-4 pb-1.5 px-3 font-mono text-[11px] text-[var(--mute)] uppercase tracking-wider">
                        Communication
                    </div>
                    <SidebarLink to="/admin/messages" icon={MessageSquare} label="Messages" currentPath={location.pathname} />
                    <SidebarLink to="/admin/testimonials" icon={Quote} label="Testimonials" currentPath={location.pathname} />
                    <SidebarLink to="/admin/blogs" icon={BookOpen} label="Blog" currentPath={location.pathname} />
                </nav>

                <div className="pt-4 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded transition-colors"
                    >
                        <LogOut size={17} /> Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-72 p-4 sm:p-8 pt-24 md:pt-8 min-h-screen w-full overflow-x-hidden">
                <div className="max-w-5xl mx-auto">
                    <Routes>
                        <Route path="/" element={<DashboardOverview />} />
                        <Route path="/profile" element={<ProfileManager />} />
                        <Route path="/skills" element={<SkillsManager />} />
                        <Route path="/services" element={<ServicesManager />} />
                        <Route path="/projects" element={<ProjectsManager />} />
                        <Route path="/messages" element={<MessagesManager />} />
                        <Route path="/testimonials" element={<TestimonialsManager />} />
                        <Route path="/blogs" element={<BlogsManager />} />
                    </Routes>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
