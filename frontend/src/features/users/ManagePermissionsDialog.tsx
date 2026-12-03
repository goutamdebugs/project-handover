import React, { useEffect, useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";
// Import TreeTable and Column instead of Tree
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";
import type { TreeNode } from "primereact/treenode";
import { Toast } from "primereact/toast"; 

import Button from "../../components/ui/Button";
import {
  getUserPermissionMatrixService,
  updateUserPermissionsService,
  clearUserPermissionsService
} from "../../api/services/permission.service";
import { buildPermissionTree, getInitialSelection, selectionToPayload } from "../../utils/permissionUtils";
import type { IPermissionItem, IUserPermissionMatrix } from "../../types/permission.type";

interface IManagePermissionsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number | null;
  userName: string;
}

const ManagePermissionsDialog: React.FC<IManagePermissionsDialogProps> = ({ isOpen, onClose, userId, userName }) => {
  const dispatch = useDispatch();
  const toast = useRef<Toast>(null);

  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [flatData, setFlatData] = useState<IPermissionItem[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<any>({});
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserPermissions(userId);
    } else {
      setTreeData([]);
      setFlatData([]);
      setSelectedKeys({});
    }
  }, [isOpen, userId]);

  const fetchUserPermissions = async (id: number) => {
    setIsLoading(true);
    try {
      const res = await getUserPermissionMatrixService(dispatch, id);
      if (res.Success && res.Result) {
        const formattedFlatList: IPermissionItem[] = res.Result.map((item: IUserPermissionMatrix) => ({
          permissionName: item.PermissionName,
          isGranted: item.IsGranted
        }));
        setFlatData(formattedFlatList);
        setTreeData(buildPermissionTree(formattedFlatList));
        setSelectedKeys(getInitialSelection(formattedFlatList));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!userId) return;
    setIsSaving(true);
    const payload = selectionToPayload(selectedKeys, flatData);
    try {
      const res = await updateUserPermissionsService(dispatch, userId, payload);
      if (res.Success) {
        toast.current?.show({ severity: 'success', summary: 'Success', detail: 'Permissions updated!' });
        setTimeout(() => onClose(), 1000);
      } else {
        toast.current?.show({ severity: 'error', summary: 'Error', detail: res.Error || 'Failed to update' });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!userId) return;
    setIsSaving(true);
    try {
      const res = await clearUserPermissionsService(dispatch, userId);
      if (res.Success) {
        toast.current?.show({ severity: 'success', summary: 'Success', detail: 'Restored to role defaults.' });
        await fetchUserPermissions(userId);
      } else {
        toast.current?.show({ severity: 'error', summary: 'Error', detail: res.Error || 'Failed to reset' });
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      visible={isOpen}
      onHide={onClose}
      header={`Manage Permissions: ${userName}`}
      style={{ width: "60rem", maxWidth: "95vw" }}
      modal
      className="handover-dialog"
    >
      <Toast ref={toast} position="top-right" />
      
      <div className="pt-2 flex flex-col h-[500px]">
        
        {/* Permission TreeTable Section */}
        <div className="flex flex-col border border-white/[0.06] rounded-md bg-ink-900 h-full overflow-hidden">
          <div className="p-3 flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="text-center text-ink-400 py-10">Loading permissions...</div>
            ) : (
              <TreeTable
                value={treeData}
                selectionMode="checkbox"
                selectionKeys={selectedKeys}
                onSelectionChange={(e) => setSelectedKeys(e.value)}
                className="p-treetable-sm w-full bg-transparent"
              >
                <Column field="name" header="Permission Level (Overrides)" expander></Column>
              </TreeTable>
            )}
          </div>
        </div>

        {/* Action Buttons Section */}
        <div className="mt-4 pt-4 border-t border-white/[0.06] flex justify-between">
          <Button variant="ghost" onClick={handleReset} disabled={isSaving || isLoading}>
            Reset Defaults
          </Button>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={isSaving} disabled={isSaving || isLoading}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default ManagePermissionsDialog;