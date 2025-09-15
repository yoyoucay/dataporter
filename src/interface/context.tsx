import { State } from "./state";

interface Header {
    "Content-Type" : "application/text"|"multipart/form-data" | "application/zip" | "application/octet-stream";
    "Access-Control-Allow-Origin" : "*";
    "Accept-Encoding" : "gzip";
    "content-encoding" : "gzip";
    "dtsession" :string|undefined; 
    "App-Id" : string;
    "App-Forward" :string;
    "Feature-Id" : string;
    "Object-Id" :string;
    "Privilege-Id" : string;
}

interface Menu {
    label:string;
    icon:string;
    url:string;
    id:string;
    type:"sidebar" |"header" | "sidemenu" | string;
    iPlantID?:string;
    iDeptID?:string;
    iRoleID?:string;
    iPrivilegeID?:string;
    disabled?:boolean;
    otherAccess?:string;
}
export interface ListMenu extends Menu {
    children?:Menu[],
}
export type MenuProps = [ListMenu[], React.Dispatch<React.SetStateAction<ListMenu[]>>]
interface GlobalContext {
    loading : State,
    user:State,
    header:Header
    menu:MenuProps,
    isMobile:State,
}
export type GlobalContextProps = GlobalContext;
export type HeaderProps = Header;