import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { defaultPortfolioData, PortfolioData } from './types';
import Portfolio from './components/Portfolio';
import { generateStaticHTML, downloadFile } from './utils';
import { set } from 'idb-keyval';

const Dashboard = lazy(() => import('./components/Dashboard'));

function isLocalDevServer(): boolean {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.DEV) return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

export default function App() {
  const [data, setData] = useState<PortfolioData>(defaultPortfolioData);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isStaticHost, setIsStaticHost] = useState(() => !isLocalDevServer());
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    if (data?.name) {
      document.title = `${data.name}, engineer and game developer`;
    }
  }, [data?.name]);

  useEffect(() => {
    let cancelled = false;

    const loadLocalData = async () => {
      if (!isLocalDevServer()) {
        setIsStaticHost(true);
        return;
      }

      try {
        const response = await fetch('/api/data');
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          if (!cancelled) setIsStaticHost(false);
          if (response.ok) {
            const json = await response.json();
            if (!cancelled && json && !json.error) {
              setData(json);
            }
          }
        } else if (!cancelled) {
          setIsStaticHost(true);
        }
      } catch {
        if (!cancelled) setIsStaticHost(true);
      }
    };

    loadLocalData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isStaticHost) return;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        const [{ onAuthStateChanged }, { auth }] = await Promise.all([
          import('firebase/auth'),
          import('./firebase'),
        ]);
        unsubscribe = onAuthStateChanged(auth, (u) => {
          setUserEmail(u?.email ?? null);
        });
      } catch {
        // Firebase optional in local dev
      }
    })();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isStaticHost]);

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleUpdateData = (newData: PortfolioData | ((prev: PortfolioData) => PortfolioData)) => {
    const updatedData = typeof newData === 'function' ? newData(data) : newData;
    setData(updatedData);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedData),
        });
      } catch (error) {
        console.error('Error saving data to local API', error);
      }
      set('portfolio-data', updatedData);
    }, 800);
  };

  const handleFirebaseAuth = async () => {
    try {
      const [{ signInWithPopup, signOut }, { auth, provider }] = await Promise.all([
        import('firebase/auth'),
        import('./firebase'),
      ]);
      if (userEmail) {
        await signOut(auth);
      } else {
        await signInWithPopup(auth, provider);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleExportHTML = () => {
    const htmlString = generateStaticHTML(data);
    downloadFile(`${data.name.replace(/\s+/g, '_').toLowerCase()}_portfolio.html`, htmlString, 'text/html');
  };

  const handleExportJSON = () => {
    downloadFile('data.json', JSON.stringify(data, null, 2), 'application/json');
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (importedData && typeof importedData === 'object') {
          handleUpdateData(importedData as PortfolioData);
          alert('Imported successfully.');
        }
      } catch {
        alert('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <>
      {isEditMode && !isStaticHost ? (
        <Suspense fallback={<p className="p-8">Loading editor…</p>}>
          <div className="editor pb-16">
            <Dashboard data={data} setData={handleUpdateData} />
          </div>
        </Suspense>
      ) : (
        <Portfolio data={data} />
      )}

      {/* Only shown when running locally, never on the published site. */}
      {!isStaticHost && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 flex gap-4 px-4 py-2 bg-white text-[#1b1f4b] text-[13px] font-medium shadow-lg print:hidden [&>button]:cursor-pointer [&>button:hover]:underline">
          <button type="button" onClick={() => setIsEditMode((on) => !on)}>
            {isEditMode ? 'View site' : 'Edit'}
          </button>
          <button type="button" onClick={() => fileInputRef.current?.click()}>
            Import
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImportJSON} accept=".json" className="hidden" />
          <button type="button" onClick={handleExportJSON}>JSON</button>
          <button type="button" onClick={handleExportHTML}>HTML</button>
          <button type="button" onClick={() => window.print()}>Print</button>
          <button type="button" onClick={handleFirebaseAuth}>{userEmail ? 'Sign out' : 'Firebase'}</button>
        </div>
      )}
    </>
  );
}
