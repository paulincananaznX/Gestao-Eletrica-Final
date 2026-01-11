import React, { useState } from 'react';
import { ThemeProvider, useTheme } from './context/theme-context';
import { AppProvider, useApp } from './context/AppContext';
import { Login } from './components/screens/Login';
import { AdminDashboard } from './components/screens/AdminDashboard';
import { ElectricianDashboard } from './components/screens/ElectricianDashboard';
import { TaskDetail } from './components/screens/TaskDetail';
import { CreateObra } from './components/screens/CreateObra';
import { Register } from './components/screens/Register';
import { VerificationScreen } from './components/screens/VerificationScreen';
import { ScreenName } from './types';
import { Moon, Sun, LogOut } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { currentUser, logout } = useApp();

  const [currentScreen, setCurrentScreen] = useState<ScreenName>('Login');
  const [screenParams, setScreenParams] = useState<any>(null);

  const navigate = (screen: ScreenName, params?: any) => {
    setCurrentScreen(screen);
    setScreenParams(params);
  };

  const handleLogout = () => {
    logout();
    navigate('Login');
  };

  const renderScreen = () => {
    const props = { navigate, currentScreen, params: screenParams };

    // Auth Guard
    if (!currentUser && currentScreen !== 'Login' && currentScreen !== 'Register' && currentScreen !== 'Verification') {
      return <Login {...props} />;
    }

    switch (currentScreen) {
      case 'Login': return <Login {...props} />;
      case 'Register': return <Register {...props} />;
      case 'Verification': return <VerificationScreen {...props} />;
      case 'AdminDashboard': return <AdminDashboard {...props} />;
      case 'ElectricianDashboard': return <ElectricianDashboard {...props} />;
      case 'TaskDetail': return <TaskDetail {...props} />;
      case 'CreateObra': return <CreateObra {...props} />;
      default: return <Login {...props} />;
    }
  };

  return (
    <div className={`min-h-screen w-full flex justify-center items-start bg-[#f0f0f0] dark:bg-[#121212] transition-colors duration-300 font-sans`}>
      {/* Mobile Container Simulator */}
      <div className="w-full max-w-md min-h-screen bg-white dark:bg-[#191919] shadow-2xl relative flex flex-col transition-colors duration-300">

        {/* Top Bar */}
        <header className="h-14 border-b border-notion-border dark:border-notion-borderDark flex items-center justify-between px-4 bg-white/80 dark:bg-[#191919]/80 backdrop-blur sticky top-0 z-50">
          <div className="text-sm font-semibold text-notion-text dark:text-notion-textDark">
            {currentUser ? (currentUser.role === 'ADMIN' ? 'Admin' : 'Técnico') : ''}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-notion-text dark:text-notion-textDark transition-colors"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {currentUser && (
              <button
                onClick={handleLogout}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-notion-text dark:text-notion-textDark transition-colors"
                title="Sair"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-4 overflow-y-auto">
          {renderScreen()}
        </main>

      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </ThemeProvider>
  );
};

export default App;