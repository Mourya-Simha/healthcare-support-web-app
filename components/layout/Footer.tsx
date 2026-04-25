export const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/[0.06] bg-black/40 backdrop-blur-md mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="font-black text-lg tracking-tight text-white mb-1">
            Aura<span className="text-electric-blue">Health</span>
          </div>
          <p className="text-xs text-gray-600">
            Healthcare Operations Support Platform
          </p>
        </div>

        <div className="flex gap-6 text-xs text-gray-500">
          <a href="#" className="hover:text-electric-blue transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-electric-blue transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-electric-blue transition-colors">Security</a>
          <a href="#" className="hover:text-electric-blue transition-colors">Contact</a>
        </div>

        <p className="text-xs text-gray-700">
          &copy; {year} AuraHealth Inc. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
