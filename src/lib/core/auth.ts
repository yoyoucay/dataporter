import { UserProps } from "@/interface/base";
import { ListMenu } from "../../interface/context";

/**
 * Filters the menu based on user roles, privileges, and departments.
 *
 * @param {Array} userdata - Array containing user data and roles.
 * @param {Array} menu - Array of menu items to be filtered.
 * @returns {Array} The filtered menu items based on user permissions.
 */
export const filterMenuByUserAccess = (userdata: any, menu: any) => {
    if (!userdata[3]) {
        return menu.filter((item: any) => item.iPrivilegeID === 2);
    } 
    const removedObjectIDs: Set<any> = new Set();
    const filteredMenu = menu.map((item: any) => {
        const roleAuth = item?.iRoleID?.split(",") || [];
        const userRoles = userdata[3].map((item: any) => item.iRoleID.toString());
        const userDepts = userdata[2].map((item: any) => item.iDeptID.toString());
        const userPrivileges = userdata[5].map((item: any) => item.iPrivilegeID.toString());
        const privilegeAuth = item?.iPrivilegeID?.split(",") || [];
        const deptAuth = item?.iDeptID?.split(",") || [];
        let canAccess = true;

        if (roleAuth.length && !roleAuth.some((role: any) => userRoles.includes(role))) {
            canAccess = false;
        }
        if (deptAuth.length && !deptAuth.some((dept: any) => userDepts.includes(dept))) {
            canAccess = false;
        }

        if (privilegeAuth.length && !privilegeAuth.some((priv: any) => userPrivileges.includes(priv))) {
            canAccess = false;
        }

        if (!canAccess) {
            removedObjectIDs.add(item.objectID);
        }

        if (item?.child?.length > 0) {
            item.child = item.child
                .map((childItem: any) => {
                    const childRoleAuth = childItem?.iRoleID?.split(",") || [];
                    const childPrivAuth = childItem?.iPrivilegeID?.split(",") || [];
                    const childDeptAuth = childItem?.iDeptID?.split(",") || [];
                    let childAccess = true;

                    if (childRoleAuth.length && !childRoleAuth.some((role: any) => userRoles.includes(role))) {
                        childAccess = false;
                    }

                    if (childDeptAuth.length && !childDeptAuth.some((dept: any) => userDepts.includes(dept))) {
                        childAccess = false;
                    }

                    if (childPrivAuth.length && !childPrivAuth.some((priv: any) => userPrivileges.includes(priv))) {
                        childAccess = false;
                    }

                    if (!childAccess) {
                        removedObjectIDs.add(childItem.objectID);
                    }

                    return childItem;
                })
                .filter((childItem: any) => !removedObjectIDs.has(childItem.objectID));
        }

        return item;
    }).filter((item: any) => !removedObjectIDs.has(item.objectID));

    return filteredMenu;
};

/**
 * Checks if the user has access to a specific page based on their roles, privileges, and departments.
 *
 * @param {UserProps} user - Array containing user data and roles.
 * @param {string} page - The page URL to check access for.
 * @param {ListMenu} listMenu - List of menu items containing access permissions.
 * @returns {boolean} True if the user has access to the page; otherwise, false.
 */
export const hasPageAccess = (user:UserProps, page: string, listMenu: ListMenu[]) => {
    const pageAccess: any[] = []; 
    listMenu.forEach((item: any) => {
        pageAccess.push({
            page: item.url,
            iPlantID:item.iPlantID,
            iDeptID:item.iDeptID,
            iRoleID: item.iRoleID,
            iPrivilegeID: item.iPrivilegeID,
        });
        if (Array.isArray(item.child) && item.child.length > 0) {
            item.children.forEach((item: any) => {
                pageAccess.push({
                    page: item.url,
                    iPlantID:item.iPlantID,
                    iDeptID:item.iDeptID,
                    iRoleID: item.iRoleID,
                    iPrivilegeID: item.iPrivilegeID,
                });
            });
        }
    }); 
    const filter = pageAccess?.find((item: any) => item.page === page);  
    if(filter && user?.access){ 
        const {iPlantID:userPlants,iDeptID:userDepts,iRoleID:userRoles,iPrivilegeID:userPrivileges} = user?.access;
        const privilegeReq = filter?.iPrivilegeID?.split(",");
        const roleReq = filter?.iRoleID?.split(",");
        const deptReq = filter?.iDeptID?.split(",");
        const plantReq = filter?.iPlantID?.split(",");  
        if (privilegeReq?.some((priv: any) => userPrivileges?.includes(Number(priv))) ||
            plantReq?.some((plant: any) => userPlants?.includes(Number(plant))) ||
            roleReq?.some((role: any) => userRoles?.includes(Number(role))) ||
            deptReq?.some((dept: any) => userDepts?.includes(Number(dept)))) {
            return true;
        }
        else return false;
    }
    return true;
};
