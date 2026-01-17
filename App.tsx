import React, { useState, useEffect } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { ThemeProvider, useTheme } from './context/theme-context';
import { AppProvider, useApp } from './context/AppContext';
import { Login } from './components/screens/Login';
import { AdminDashboard } from './components/screens/AdminDashboard';
import { ElectricianDashboard } from './components/screens/ElectricianDashboard';
import { TaskDetail } from './components/screens/TaskDetail';
import { CreateObra } from './components/screens/CreateObra';
import { ObraDetail } from './components/screens/ObraDetail';
import { Register } from './components/screens/Register';
import { VerificationScreen } from './components/screens/VerificationScreen';
import { ScreenName } from './types';
import { Moon, Sun, LogOut } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { currentUser, logout } = useApp();

  const [currentScreen, setCurrentScreen] = useState<ScreenName>('Login');
  const [screenParams, setScreenParams] = useState<any>(null);
  const [history, setHistory] = useState<ScreenName[]>([]);

  const navigate = (screen: ScreenName, params?: any) => {
    // If going to a root screen, clear history to prevent backing into login loop or weird states
    if (screen === 'Login' || screen === 'AdminDashboard' || screen === 'ElectricianDashboard') {
      setHistory([]);
    } else {
      // Push current screen to history before moving
      setHistory(prev => [...prev, currentScreen]);
    }
    setCurrentScreen(screen);
    setScreenParams(params);
  };

  const goBack = () => {
    if (history.length > 0) {
      const previousScreen = history[history.length - 1];
      setHistory(prev => prev.slice(0, -1)); // Pop
      setCurrentScreen(previousScreen);
      // Note: We might lose params here if we don't store them in history too. 
      // For this app's simple structure, standard back usually implies refreshing data or list view, so maybe acceptable.
      // If complex, we'd need { screen: string, params: any }[] history.
      // Given constraints and "KEEP SIMPLE", we'll just go back to screen. 
      // Most "Details" screens go back to "Lists".
    }
  };

  useEffect(() => {
    const backListener = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      if (history.length > 0) {
        goBack();
      } else {
        // Root screens: Confirm Exit
        if (currentScreen === 'AdminDashboard' || currentScreen === 'ElectricianDashboard' || currentScreen === 'Login') {
          const confirm = window.confirm("Deseja realmente sair do aplicativo?");
          if (confirm) {
            CapacitorApp.exitApp();
          }
        } else {
          // Should not happen often if history is managed right, but safe fallback
          if (window.confirm("Deseja realmente sair do aplicativo?")) {
            CapacitorApp.exitApp();
          }
        }
      }
    });

    return () => {
      backListener.then(h => h.remove());
    };
  }, [history, currentScreen]);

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
      case 'ObraDetail': return <ObraDetail {...props} />;
      default: return <Login {...props} />;
    }
  };

  return (
    <div className={`min-h-screen w-full flex justify-center items-start bg-[#f0f0f0] dark:bg-[#121212] transition-colors duration-300 font-sans`}>
      {/* Mobile Container Simulator */}
      <div className="w-full max-w-md min-h-screen bg-white dark:bg-[#191919] shadow-2xl relative flex flex-col transition-colors duration-300">

        {/* Top Bar */}
        <header
          className="border-b border-notion-border dark:border-notion-borderDark flex items-center justify-between px-4 bg-white/80 dark:bg-[#191919]/80 backdrop-blur sticky top-0 z-50"
          style={{
            paddingTop: 'env(safe-area-inset-top)',
            height: 'calc(3.5rem + env(safe-area-inset-top))'
          }}
        >
          <div className="text-sm font-semibold text-notion-text dark:text-notion-textDark">
            {currentUser ? (currentUser.role === 'ADMIN' || currentUser.role === 'MASTER' ? (currentUser.role === 'MASTER' ? 'Master' : 'Admin') : 'Técnico') : ''}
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