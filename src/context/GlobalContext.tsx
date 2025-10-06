'use client';
import { createContext, useEffect, useState } from 'react';
import { decrypt } from '../lib/core/crypto';
import { GlobalContextProps, HeaderProps, ListMenu } from '../interface/context';
import { State } from '@/interface/state';
import { usePathname, useRouter, Cookies, Metadata } from '@/lib/utils/main';
import { publicPage } from '@/config/global/menu/public';
import LoadingModal from '@/components/ui/loading/LoadingModal';
import { hasPageAccess } from '@/lib/core/auth';
export const metadata: Metadata = {
  title: "Data Porter | Yageo TMSS Indonesia",
  description: "",
};

const defaultState: State = [null, () => { }]; // Default user state
const defaultMenu: ListMenu[] = [{
  "label": "Home",
  "icon": "bi-house-door-fill",
  "url": "/",
  "id": "1",
  "iPrivilegeID": "2",
  type: 'sidebar'
}]
export const GlobalContext = createContext<GlobalContextProps>({
  user: [defaultState[0], defaultState[1]],
  loading: [true, () => { }],
  header: {
    "Content-Type": "application/octet-stream",
    "Access-Control-Allow-Origin": "*",
    "Accept-Encoding": "gzip",
    "content-encoding": "gzip",
    "dtsession": "",
    "App-Id": "",
    "App-Forward": "",
    "Feature-Id": "",
    "Object-Id": "",
    "Privilege-Id": ""
  },
  menu: [defaultMenu, defaultState[1]],
  isMobile: [false, () => { }],
});
export const GlobalContextProvider = ({ children }: any) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pageState, setPageState] = useState(0);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [header, setHeader] = useState<HeaderProps>({
    "Content-Type": "application/octet-stream",
    "content-encoding": "gzip",
    "Access-Control-Allow-Origin": "*",
    "Accept-Encoding": "gzip",
    "dtsession": Cookies && process.env.NEXT_PUBLIC_ENV ? (Cookies.get('dtsession') ? Cookies.get('dtsession') : "") : "",
    "App-Id": process.env.NEXT_PUBLIC_APPID || "1",
    "App-Forward": process.env.NEXT_PUBLIC_APPID || "1",
    "Feature-Id": "",
    "Object-Id": "",
    "Privilege-Id": ""
  })
  const [menu, setMenu] = useState<ListMenu[]>(defaultMenu)
  const currentPage = usePathname();
  useEffect(() => {
    const initializeUser = async () => {
      if (typeof window !== 'undefined' && user == null && loading) {
       
        const cookieValue: string | undefined = Cookies ? (Cookies.get('dtsession') ? Cookies.get('dtsession') : "") : "";
        const url = process.env.NEXT_PUBLIC_LOGIN_PAGE || '';
        if (!cookieValue && process.env.NEXT_PUBLIC_ENV === 'PRD' && !publicPage.includes(currentPage)) {
          window.location.href = url; // Redirect to login page if cookie is not set
          return;
        }
        if (cookieValue) {
          try {
            const storedData = localStorage.getItem('user');
            if (!storedData) return handleLogout();
            const userdata = JSON.parse(decrypt(storedData));
            console.log({userdata});
            const mainHierarchy = userdata.mainHierarchy;
            const access = userdata.access;
            const hierarchy = userdata.hierarchy;
            const dropdownDefault = userdata.dropdownDefault;
            setHeader((prev: HeaderProps) => ({ ...prev, "Privilege-Id": access.iPrivilegeID.join(",") }))
            const profile = userdata.profile;
            setUser({ profile, mainHierarchy, access, hierarchy, dropdownDefault });

          } catch (error) {
            console.error('Error parsing userdata:', error);
            handleLogout();
          } finally {
            setLoading(false);
            setPageState(1);
          }
        }
      }
      if (typeof window !== 'undefined' && publicPage.includes(currentPage)) {
        setLoading(false);
        setPageState(1);
      }
    };
    initializeUser();
  }, []);
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  const handleLogout = () => {
    Cookies.remove('dtsession');
    const url = process.env.NEXT_PUBLIC_LOGIN_PAGE || '';
    if (process.env.NEXT_PUBLIC_ENV === 'PRD' && !publicPage.includes(currentPage)) {
      window.location.href = url;
    }
  };
  const contextValue: GlobalContextProps = {
    user: [user, setUser],
    loading: [loading, setLoading],
    header: header,
    menu: [menu, setMenu],
    isMobile: [isMobile, setIsMobile]
  };
  const router = useRouter();
  useEffect(() => {
    if (!hasPageAccess(user, currentPage, menu))
      router.push('unauthorized');
  }, [])
  return (
    <GlobalContext.Provider value={contextValue}>
      {pageState == 1 ? <div className='w-full' >
        {children}
      </div> : ""}
      {loading === true || pageState == 0 ? <LoadingModal open={true} /> : <LoadingModal open={false} /> }
    </GlobalContext.Provider>
  )
};
