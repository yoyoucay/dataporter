import { HeaderProps } from "../../../../modules/interface/context";
import { getHeader } from "../../../../modules/lib/api/base";
import { SeedConfig } from "../../../../modules/lib/api/seed";

// Function to generate the seed configuration based on the plant parameter
export const seedConfig = (plant: number = 1, headers: HeaderProps): SeedConfig[] => ([
    {
        key: "users",
        header: getHeader(headers, "9", "41", "8"),
        map: {
            value: "iUserID",
            label: "sFullName",
        },
        filter: `select=${encodeURIComponent(` distinct a.*,  IIF(a.sPlant IS NULL,CONVERT(VARCHAR,a.iPlantID),CONVERT(VARCHAR,a.iPlantID)   + ', '+a.sPlant) as sPlantAll,  IIF(a.sPlantNameAcc IS NULL,a.sPlantName,a.sPlantName+', '+a.sPlantNameAcc) as sPlantNameAll,  IIF(a.sDept IS NULL,CONVERT(VARCHAR,a.iDeptID),CONVERT(VARCHAR,a.iDeptID)+', '+a.sDept) as sDeptAll,  IIF(a.sDeptNameAcc IS NULL,a.sDeptName,a.sDeptName+', '+a.sDeptNameAcc) as sDeptNameAll, IIF(a.sRoleID IS NULL,CONVERT(VARCHAR,a.iRoleID),CONVERT(VARCHAR,a.iRoleID)+', '+a.sRoleID) as sRoleAll, IIF(a.sRoleNameAcc IS NULL,a.sRoleName,a.sRoleName+', '+a.sRoleNameAcc) as sRoleNameAll  `)}&iStatus=1&iPlantID=${plant}&advance=1`
    },
    {
        key: "departments",
        header: getHeader(headers, "9", "41", "2"),
        map: {
            value: "iDeptID",
            label: "sDeptName",
        },
        filter: `select=*&iStatus=1&iPlantID=${plant}&order=sDeptName ASC`
    },
    {
        key: "sap",
        header: getHeader(headers, "5", "39", "6"),
        map: {
            value: "sPlantCode",
            label: "sPlantCode",
        },
        filter: `select=*&iStatus=1&iActive=1&iPlantID=${plant}&order=sPlantCode ASC`
    }
]);
