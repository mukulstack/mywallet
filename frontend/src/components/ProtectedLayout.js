import Navbar from './Navbar';

function ProtectedLayout({ children }) {
  return (
    <div className="min-h-screen font-sans bg-gray-50 text-gray-900">
      <Navbar />
      <main className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export default ProtectedLayout;