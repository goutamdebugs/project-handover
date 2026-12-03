import type { TreeNode } from "primereact/treenode";
import type { IPermissionItem } from "../types/permission.type";

export const buildPermissionTree = (flatList: IPermissionItem[]): TreeNode[] => {
  const root: TreeNode[] = [];

  for (const item of flatList) {
    const parts = item.permissionName.split(".");
    let currentLevel = root;
    let currentPath = "";

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isLeaf = i === parts.length - 1;
      
      currentPath = currentPath ? `${currentPath}.${part}` : part;

      let existingNode = currentLevel.find((n) => n.key === currentPath);

      if (!existingNode) {
        existingNode = {
          key: currentPath,
          label: part,
          // Passing the part in data.name for TreeTable compatibility
          data: {
            name: part,
            ...(isLeaf ? item : {})
          },
          icon: isLeaf ? "pi pi-key text-ink-400" : "pi pi-folder text-ink-300",
          leaf: isLeaf,
          children: isLeaf ? undefined : [],
        };
        currentLevel.push(existingNode);
      }

      if (!isLeaf && existingNode.children) {
        currentLevel = existingNode.children;
      }
    }
  }

  return root;
};

export const getInitialSelection = (flatList: IPermissionItem[]): any => {
  const selectedKeys: any = {};
  for (const item of flatList) {
    if (item.isGranted) {
      selectedKeys[item.permissionName] = { checked: true, partialChecked: false };
    }
  }
  return selectedKeys;
};

export const selectionToPayload = (
  selectionKeys: any,
  flatList: IPermissionItem[]
): IPermissionItem[] => {
  // Map through all flat items to ensure both true and false states are sent
  return flatList.map((item) => {
    const node = selectionKeys[item.permissionName];
    
    // If the node exists, is strictly checked, and is not a partially checked folder, it's granted
    const isGranted = node ? (node.checked === true && !node.partialChecked) : false;

    return {
      permissionName: item.permissionName,
      isGranted: isGranted,
    };
  });
};