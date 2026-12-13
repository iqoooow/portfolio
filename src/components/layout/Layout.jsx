import Navbar from './Navbar';
import Footer from './Footer';
import BackgroundCanvas from '../ui/BackgroundCanvas';

const Layout = ({ children }) => {
    return (
        <div className="relative flex flex-col min-h-screen overflow-x-hidden text-[var(--text)]">
            <BackgroundCanvas />
            <Navbar />
            <main className="relative flex-grow pt-16">
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
