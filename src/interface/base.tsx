import { HeaderProps } from "./context";

interface APIHeader {
    appId: string | number;
    featureId: string | number;
    objectId: string | number;
}
interface Payload {
    items: Record<string, any>[];
    totalItems: number
}
interface FetchLabelConfig {
    filter?: string|string[]|any;
    rows?: number;
    paginationOff?: boolean;
    value: string;
    label: string;
    sort?: boolean;
    headers: HeaderProps;
}
interface User {
    profile: Record<string,any>,
    mainHierarchy:Record<string,any>,
    hierarchy:Record<string,any>,
    access:Record<string,any>,
    dropdownDefault:Record<string,any>,
}
export type APIHeaderProps = APIHeader;
export type FetchLabelConfigProps = FetchLabelConfig|undefined;
export type PayloadProps = Payload;
export type UserProps = User;